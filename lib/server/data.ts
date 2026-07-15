import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getUserRole, type AuthRole } from "@/lib/auth/shared";
import { upsertPublicUser } from "@/lib/server/supabase";

function throwIfError(error: { message: string } | null) {
  if (error) {
    throw new Error(error.message);
  }
}

export function computeProfileCompletion(input: {
  bio?: string | null;
  headline?: string | null;
  latestResumeId?: string | null;
  location?: string | null;
  name?: string | null;
  skills?: string[] | null;
  yearsExperience?: number | null;
}) {
  const checks = [
    Boolean(input.name),
    Boolean(input.headline),
    Boolean(input.location),
    Boolean(input.bio),
    Boolean(input.latestResumeId),
    Boolean(input.skills && input.skills.length > 0),
    Boolean((input.yearsExperience ?? 0) > 0),
  ];

  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

export async function ensureCandidateProfile(
  client: SupabaseClient,
  user: User,
  role?: AuthRole
) {
  const resolvedRole = role ?? getUserRole(user);
  if (!resolvedRole) throw new Error("Missing user role.");

  await upsertPublicUser(client, user, resolvedRole);

  const { data: existing, error } = await client
    .from("candidate_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  throwIfError(error);

  if (existing) {
    return existing;
  }

  const defaultName =
    user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.email?.split("@")[0] ??
    "Candidate";

  const { data: inserted, error: insertError } = await client
    .from("candidate_profiles")
    .insert({
      bio: "",
      headline: "",
      location: "",
      profile_completion: computeProfileCompletion({ name: defaultName }),
      skills: [],
      user_id: user.id,
      years_experience: 0,
    })
    .select("*")
    .single();

  throwIfError(insertError);
  return inserted;
}

export async function ensureRecruiterProfile(
  client: SupabaseClient,
  user: User,
  role?: AuthRole
) {
  const resolvedRole = role ?? getUserRole(user);
  if (!resolvedRole) throw new Error("Missing user role.");

  await upsertPublicUser(client, user, resolvedRole);

  const { data: existing, error } = await client
    .from("recruiter_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  throwIfError(error);

  if (existing) {
    return existing;
  }

  const { data: inserted, error: insertError } = await client
    .from("recruiter_profiles")
    .insert({
      company_name: "",
      company_size: "",
      industry: "",
      user_id: user.id,
      website: "",
    })
    .select("*")
    .single();

  throwIfError(insertError);
  return inserted;
}

export async function getLatestResumeBundle(
  client: SupabaseClient,
  userId: string
) {
  const { data: resumes, error } = await client
    .from("resumes")
    .select("*")
    .eq("user_id", userId)
    .order("uploaded_at", { ascending: false })
    .limit(5);

  throwIfError(error);

  const latestResume = resumes?.[0] ?? null;
  let parsingResult = null;

  if (latestResume) {
    const { data: latestParsing, error: parsingError } = await client
      .from("resume_parsing_results")
      .select("*")
      .eq("resume_id", latestResume.id)
      .maybeSingle();

    throwIfError(parsingError);
    parsingResult = latestParsing;
  }

  return {
    history: resumes ?? [],
    latestResume,
    parsingResult,
  };
}

export async function getCandidateMatches(
  client: SupabaseClient,
  userId: string,
  limit = 4
) {
  const { data: matches, error } = await client
    .from("match_results")
    .select("candidate_id, job_id, matched_skills, reason_summary, score")
    .eq("candidate_id", userId)
    .order("score", { ascending: false })
    .limit(limit);

  throwIfError(error);

  if (!matches || matches.length === 0) {
    return [];
  }

  const jobIds = matches.map((match) => match.job_id);
  const { data: jobs, error: jobsError } = await client
    .from("jobs")
    .select("id, recruiter_id, title, location, employment_type, salary_min, salary_max")
    .in("id", jobIds);

  throwIfError(jobsError);

  const recruiterIds = Array.from(new Set((jobs ?? []).map((job) => job.recruiter_id)));

  const { data: recruiterProfiles, error: recruitersError } = recruiterIds.length
    ? await client
        .from("recruiter_profiles")
        .select("company_name, user_id")
        .in("user_id", recruiterIds)
    : { data: [], error: null };

  throwIfError(recruitersError);

  const jobsById = new Map((jobs ?? []).map((job) => [job.id, job]));
  const recruitersById = new Map(
    (recruiterProfiles ?? []).map((recruiter) => [recruiter.user_id, recruiter])
  );

  return matches.map((match) => {
    const job = jobsById.get(match.job_id);
    const recruiter = job ? recruitersById.get(job.recruiter_id) : null;

    return {
      company: recruiter?.company_name || "Hiring team",
      employmentType: job?.employment_type ?? "Full-time",
      jobId: match.job_id,
      location: job?.location ?? "Not specified",
      matchedSkills: match.matched_skills ?? [],
      reasonSummary: match.reason_summary,
      salaryMax: job?.salary_max ?? null,
      salaryMin: job?.salary_min ?? null,
      score: match.score,
      title: job?.title ?? "Open role",
    };
  });
}

export async function getRecruiterJobs(
  client: SupabaseClient,
  recruiterId: string
) {
  const { data: jobs, error } = await client
    .from("jobs")
    .select("*")
    .eq("recruiter_id", recruiterId)
    .order("created_at", { ascending: false });

  throwIfError(error);

  if (!jobs || jobs.length === 0) {
    return [];
  }

  const jobIds = jobs.map((job) => job.id);

  const { data: applications, error: applicationsError } = await client
    .from("applications")
    .select("job_id, status")
    .in("job_id", jobIds);

  throwIfError(applicationsError);

  const { data: matches, error: matchesError } = await client
    .from("match_results")
    .select("job_id, score")
    .in("job_id", jobIds);

  throwIfError(matchesError);

  const applicationCountByJob = new Map<string, number>();
  const topMatchByJob = new Map<string, number>();

  for (const application of applications ?? []) {
    applicationCountByJob.set(
      application.job_id,
      (applicationCountByJob.get(application.job_id) ?? 0) + 1
    );
  }

  for (const match of matches ?? []) {
    topMatchByJob.set(
      match.job_id,
      Math.max(match.score ?? 0, topMatchByJob.get(match.job_id) ?? 0)
    );
  }

  return jobs.map((job) => ({
    ...job,
    applicantCount: applicationCountByJob.get(job.id) ?? 0,
    topMatchScore: topMatchByJob.get(job.id) ?? 0,
  }));
}

export async function getRecruiterDashboardData(
  client: SupabaseClient,
  recruiterId: string
) {
  const jobs = await getRecruiterJobs(client, recruiterId);
  const jobIds = jobs.map((job) => job.id);

  const { data: applications, error: applicationsError } = jobIds.length
    ? await client
        .from("applications")
        .select("candidate_id, job_id, status, applied_at")
        .in("job_id", jobIds)
    : { data: [], error: null };

  throwIfError(applicationsError);

  const { data: matches, error: matchesError } = jobIds.length
    ? await client
        .from("match_results")
        .select("candidate_id, job_id, matched_skills, reason_summary, score")
        .in("job_id", jobIds)
        .order("score", { ascending: false })
        .limit(12)
    : { data: [], error: null };

  throwIfError(matchesError);

  const candidateIds = Array.from(
    new Set((matches ?? []).map((match) => match.candidate_id))
  );

  const { data: candidateProfiles, error: profilesError } = candidateIds.length
    ? await client
        .from("candidate_profiles")
        .select("bio, headline, location, skills, user_id, years_experience")
        .in("user_id", candidateIds)
    : { data: [], error: null };

  throwIfError(profilesError);

  const { data: users, error: usersError } = candidateIds.length
    ? await client.from("users").select("email, full_name, id").in("id", candidateIds)
    : { data: [], error: null };

  throwIfError(usersError);

  const profilesById = new Map(
    (candidateProfiles ?? []).map((profile) => [profile.user_id, profile])
  );
  const usersById = new Map((users ?? []).map((item) => [item.id, item]));
  const jobsById = new Map(jobs.map((job) => [job.id, job]));

  const shortlist = (matches ?? [])
    .map((match) => {
      const profile = profilesById.get(match.candidate_id);
      const user = usersById.get(match.candidate_id);
      const job = jobsById.get(match.job_id);

      return {
        candidateId: match.candidate_id,
        email: user?.email ?? "",
        headline: profile?.headline ?? "Candidate profile",
        location: profile?.location ?? "Location not set",
        matchedSkills: match.matched_skills ?? [],
        name: user?.full_name ?? user?.email ?? "Candidate",
        reasonSummary: match.reason_summary,
        score: match.score,
        targetRole: job?.title ?? "Open role",
        yearsExperience: profile?.years_experience ?? 0,
      };
    })
    .slice(0, 5);

  const stats = {
    interviews: (applications ?? []).filter(
      (application) => application.status === "interview"
    ).length,
    newCandidates: new Set(
      (applications ?? []).map((application) => application.candidate_id)
    ).size,
    openRoles: jobs.filter((job) => job.status !== "closed").length,
  };

  return {
    jobs,
    shortlist,
    stats,
  };
}

export async function getCandidateApplications(
  client: SupabaseClient,
  userId: string
) {
  const { data: applications, error } = await client
    .from("applications")
    .select("applied_at, id, job_id, resume_id, status")
    .eq("candidate_id", userId)
    .order("applied_at", { ascending: false });

  throwIfError(error);

  if (!applications || applications.length === 0) {
    return [];
  }

  const jobIds = applications.map((application) => application.job_id);
  const { data: jobs, error: jobsError } = await client
    .from("jobs")
    .select("id, title, location, employment_type")
    .in("id", jobIds);

  throwIfError(jobsError);

  const jobsById = new Map((jobs ?? []).map((job) => [job.id, job]));

  return applications.map((application) => ({
    ...application,
    employmentType: jobsById.get(application.job_id)?.employment_type ?? "Full-time",
    location: jobsById.get(application.job_id)?.location ?? "Not specified",
    title: jobsById.get(application.job_id)?.title ?? "Open role",
  }));
}

export async function getPublicJobs(client: SupabaseClient) {
  const { data: jobs, error } = await client
    .from("jobs")
    .select("category, created_at, description, employment_type, id, location, recruiter_id, salary_max, salary_min, status, title")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  throwIfError(error);

  const recruiterIds = Array.from(new Set((jobs ?? []).map((job) => job.recruiter_id)));

  const { data: recruiters, error: recruitersError } = recruiterIds.length
    ? await client
        .from("recruiter_profiles")
        .select("company_name, user_id")
        .in("user_id", recruiterIds)
    : { data: [], error: null };

  throwIfError(recruitersError);

  const recruitersById = new Map(
    (recruiters ?? []).map((recruiter) => [recruiter.user_id, recruiter.company_name])
  );

  return (jobs ?? []).map((job) => ({
    ...job,
    company_name: recruitersById.get(job.recruiter_id) || "Hiring team",
  }));
}
