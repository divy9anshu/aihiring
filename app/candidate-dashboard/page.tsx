"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CandidateSidebar from "@/components/CandidateSidebar";
import { apiFetch } from "@/lib/apiClient";
import { requireRole } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

type CandidateProfile = {
  bio: string;
  email: string;
  headline: string;
  location: string;
  name: string;
  profileCompletion: number;
  skills: string[];
  yearsExperience: number;
};

type DashboardData = {
  credits: {
    balance: number;
    totalPurchased: number;
    totalSpent: number;
    trialCredits: number;
  } | null;
  latestResume: {
    file_name: string;
    parsing_status: string;
    uploaded_at: string;
  } | null;
  parsingResult: {
    skills?: string[];
    suggestions?: string[];
    summary?: string;
  } | null;
  profile: CandidateProfile;
  recommendedJobs: Array<{
    company: string;
    employmentType: string;
    jobId: string;
    location: string;
    matchedSkills: string[];
    reasonSummary: string;
    score: number;
    title: string;
  }>;
  resumeHistory: Array<{
    file_name: string;
    id: string;
    parsing_status: string;
    uploaded_at: string;
  }>;
};

type ApplicationsData = {
  applications: Array<{
    applied_at: string;
    id: string;
    location: string;
    status: string;
    title: string;
  }>;
};

const emptyProfile: CandidateProfile = {
  bio: "",
  email: "",
  headline: "",
  location: "",
  name: "",
  profileCompletion: 0,
  skills: [],
  yearsExperience: 0,
};

export default function CandidateDashboard() {
  const router = useRouter();
  const loginHref = "/candidate-login?redirect=/candidate-dashboard";
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [refreshingMatches, setRefreshingMatches] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [profile, setProfile] = useState<CandidateProfile>(emptyProfile);
  const [credits, setCredits] = useState<DashboardData["credits"]>(null);
  const [skillsInput, setSkillsInput] = useState("");
  const [latestResume, setLatestResume] = useState<DashboardData["latestResume"]>(null);
  const [resumeHistory, setResumeHistory] = useState<DashboardData["resumeHistory"]>([]);
  const [parsingResult, setParsingResult] = useState<DashboardData["parsingResult"]>(null);
  const [recommendedJobs, setRecommendedJobs] = useState<
    DashboardData["recommendedJobs"]
  >([]);
  const [applications, setApplications] = useState<ApplicationsData["applications"]>(
    []
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const loadDashboard = async () => {
    const [dashboardResponse, applicationsResponse] = await Promise.all([
      apiFetch<DashboardData>("/api/candidate/profile"),
      apiFetch<ApplicationsData>("/api/candidate/applications"),
    ]);

    setProfile(dashboardResponse.profile);
    setCredits(dashboardResponse.credits);
    setSkillsInput((dashboardResponse.profile.skills ?? []).join(", "));
    setLatestResume(dashboardResponse.latestResume);
    setResumeHistory(dashboardResponse.resumeHistory ?? []);
    setParsingResult(dashboardResponse.parsingResult);
    setRecommendedJobs(dashboardResponse.recommendedJobs ?? []);
    setApplications(applicationsResponse.applications ?? []);
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        await requireRole("candidate");
      } catch {
        void supabase.auth.signOut().catch((error) => {
          console.warn("Candidate sign-out before redirect failed:", error);
        });
        router.replace(loginHref);
        return;
      }

      if (!active) return;

      try {
        await loadDashboard();
      } catch (error) {
        console.error("Failed to load dashboard:", error);
        setStatusMessage(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard data. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    initialize();

    return () => {
      active = false;
    };
  }, [loginHref, router]);

  const handleProfileChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: name === "yearsExperience" ? Number(value) : value,
    }));
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/candidate-login");
  };

  const handleProfileSave = async () => {
    setSavingProfile(true);
    setStatusMessage("");

    try {
      const response = await apiFetch<DashboardData & { message?: string }>(
        "/api/candidate/profile",
        {
          body: JSON.stringify({
            ...profile,
            skills: skillsInput,
          }),
          method: "PATCH",
        }
      );

      setProfile(response.profile);
      setCredits(response.credits ?? null);
      setSkillsInput((response.profile.skills ?? []).join(", "));
      setLatestResume(response.latestResume);
      setCredits(response.credits ?? null);
      setParsingResult(response.parsingResult);
      setRecommendedJobs(response.recommendedJobs ?? []);
      setResumeHistory(response.resumeHistory ?? []);
      setStatusMessage(response.message ?? "Profile updated.");
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Unable to save profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResumeScan = async () => {
    if (!selectedFile) {
      setStatusMessage(
        latestResume
          ? "Choose a new file if you want to replace and rescan your current resume."
          : "Choose a resume file first."
      );
      return;
    }

    setUploadingResume(true);
    setStatusMessage("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await apiFetch<DashboardData & { message?: string }>(
        "/api/candidate/resume",
        {
          body: formData,
          method: "POST",
        }
      );

      setLatestResume(response.latestResume);
      setParsingResult(response.parsingResult);
      setRecommendedJobs(response.recommendedJobs ?? []);
      setResumeHistory(response.resumeHistory ?? []);
      setSelectedFile(null);
      await loadDashboard();
      setStatusMessage(response.message ?? "Resume uploaded and scanned.");
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Resume upload failed."
      );
    } finally {
      setUploadingResume(false);
    }
  };

  const handleRefreshMatches = async () => {
    setRefreshingMatches(true);
    setStatusMessage("");

    try {
      await apiFetch<{ message: string }>("/api/automation/recompute", {
        body: JSON.stringify({ scope: "all" }),
        method: "POST",
      });
      await loadDashboard();
      setStatusMessage("Automation refreshed your latest job matches.");
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Unable to refresh matches."
      );
    } finally {
      setRefreshingMatches(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 pt-32 text-center">
        <p className="font-semibold text-gray-700">
          Loading your candidate workspace...
        </p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <CandidateSidebar completion={profile.profileCompletion} />

      <main className="px-4 pb-10 pt-24 sm:px-6 lg:ml-64 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm sm:p-8 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                Candidate workspace
              </p>
              <h1 className="mt-3 text-3xl font-bold text-gray-950 sm:text-4xl">
                Welcome back, {profile.name || "candidate"}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
                Update your profile, upload a resume, and keep the automated
                matching pipeline working with fresh candidate data.
              </p>
              <p className="mt-3 text-sm text-gray-500">
                Signed in as {profile.email}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Credit balance
                </p>
                <p className="mt-2 text-lg font-bold text-emerald-900">
                  {credits?.balance ?? 0}
                </p>
              </div>
              <button
                onClick={handleRefreshMatches}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
              >
                {refreshingMatches ? "Refreshing..." : "Refresh AI matches"}
              </button>
              <button
                onClick={handleSignOut}
                className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Sign out
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {statusMessage}
            </div>
          )}

          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <div className="space-y-6">
              <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-950">
                      Profile details
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      These fields are saved to the backend and used for job
                      matching automation.
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {profile.profileCompletion}% complete
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold text-gray-800">Name</span>
                    <input
                      name="name"
                      value={profile.name}
                      onChange={handleProfileChange}
                      className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-800">
                      Professional headline
                    </span>
                    <input
                      name="headline"
                      value={profile.headline}
                      onChange={handleProfileChange}
                      className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-800">
                      Location
                    </span>
                    <input
                      name="location"
                      value={profile.location}
                      onChange={handleProfileChange}
                      className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-800">
                      Years of experience
                    </span>
                    <input
                      min={0}
                      name="yearsExperience"
                      type="number"
                      value={profile.yearsExperience}
                      onChange={handleProfileChange}
                      className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                    />
                  </label>
                </div>

                <label className="mt-4 block">
                  <span className="text-sm font-semibold text-gray-800">
                    Skills
                  </span>
                  <input
                    value={skillsInput}
                    onChange={(event) => setSkillsInput(event.target.value)}
                    placeholder="React, TypeScript, AWS"
                    className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                  />
                </label>

                <label className="mt-4 block">
                  <span className="text-sm font-semibold text-gray-800">Bio</span>
                  <textarea
                    name="bio"
                    rows={5}
                    value={profile.bio}
                    onChange={handleProfileChange}
                    className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                    placeholder="Describe your recent experience, impact, and focus areas."
                  />
                </label>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    onClick={handleProfileSave}
                    className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                  >
                    {savingProfile ? "Saving..." : "Save profile"}
                  </button>
                  <p className="text-sm text-gray-500">
                    Changes here also improve the automated recruiter shortlist.
                  </p>
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-950">
                      Resume automation
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Upload a PDF, DOCX, or TXT file to trigger parsing and
                      refresh your AI match scores.
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    {latestResume?.parsing_status ?? "No resume yet"}
                  </span>
                </div>

                <div className="mb-5 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl bg-emerald-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                      Scan cost
                    </p>
                    <p className="mt-2 text-sm font-semibold text-emerald-900">
                      15 credits per upload
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      Trial credits
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {credits?.trialCredits ?? 100}
                    </p>
                  </div>
                  <button
                    onClick={() => router.push("/pricing")}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-4 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
                  >
                    Need more credits? Open pricing
                  </button>
                </div>

                <div className="grid gap-4 rounded-3xl border border-dashed border-gray-300 bg-gray-50 p-5 sm:p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        Current resume
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {latestResume?.file_name ?? "No file uploaded yet"}
                      </p>
                      {selectedFile && (
                        <p className="mt-2 text-sm text-emerald-700">
                          Selected: {selectedFile.name}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100">
                        Choose file
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.docx,.txt"
                          onChange={(event) =>
                            setSelectedFile(event.target.files?.[0] ?? null)
                          }
                        />
                      </label>

                      <button
                        onClick={handleResumeScan}
                        className="rounded-xl bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-black"
                      >
                        {uploadingResume ? "Uploading..." : "Upload and scan"}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-2xl bg-white p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                        Last uploaded
                      </p>
                      <p className="mt-2 text-sm text-gray-700">
                        {latestResume?.uploaded_at
                          ? new Date(latestResume.uploaded_at).toLocaleString()
                          : "Not available"}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                        Resume versions
                      </p>
                      <p className="mt-2 text-sm text-gray-700">
                        {resumeHistory.length} stored version
                        {resumeHistory.length === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                        Scan summary
                      </p>
                      <p className="mt-2 text-sm text-gray-700">
                        {parsingResult?.summary ?? "Upload a resume to generate AI insights."}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <aside className="space-y-6">
              <section className="rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-950">
                  AI insights
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Your parsed resume is used to extract candidate strengths and
                  feed the matching automation.
                </p>

                <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
                  {parsingResult?.summary ??
                    "No scan summary yet. Upload a resume to generate one."}
                </div>

                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                  Top skills detected
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(parsingResult?.skills ?? profile.skills ?? []).slice(0, 8).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                    >
                      {skill}
                    </span>
                  ))}
                  {(parsingResult?.skills ?? profile.skills ?? []).length === 0 && (
                    <span className="text-sm text-gray-500">
                      Skills will appear after a profile save or resume scan.
                    </span>
                  )}
                </div>

                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                  Improvement suggestions
                </p>
                <div className="mt-3 space-y-3">
                  {(parsingResult?.suggestions ?? []).map((suggestion) => (
                    <div key={suggestion} className="rounded-2xl bg-gray-50 p-3 text-sm text-gray-600">
                      {suggestion}
                    </div>
                  ))}
                  {(parsingResult?.suggestions ?? []).length === 0 && (
                    <div className="rounded-2xl bg-gray-50 p-3 text-sm text-gray-600">
                      Add more detail and upload your resume to receive AI guidance.
                    </div>
                  )}
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                    Wallet activity
                  </p>
                  <p className="mt-2 text-sm text-emerald-900">
                    {credits?.totalSpent ?? 0} credits used so far, {credits?.balance ?? 0} remaining.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-gray-950">
                    Recommended jobs
                  </h2>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                    {recommendedJobs.length} match{recommendedJobs.length === 1 ? "" : "es"}
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {recommendedJobs.length === 0 ? (
                    <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                      Save your profile or upload a resume to populate AI job matches.
                    </div>
                  ) : (
                    recommendedJobs.map((job) => (
                      <div key={job.jobId} className="rounded-2xl border border-gray-100 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold text-gray-950">{job.title}</p>
                            <p className="mt-1 text-sm text-gray-500">
                              {job.company} · {job.location}
                            </p>
                          </div>
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            {job.score}% match
                          </span>
                        </div>
                        <p className="mt-3 text-sm text-gray-600">{job.reasonSummary}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {job.matchedSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-950">
                  Application history
                </h2>
                <div className="mt-4 space-y-3">
                  {applications.length === 0 ? (
                    <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                      Applications will appear here once you start applying to jobs.
                    </div>
                  ) : (
                    applications.slice(0, 4).map((application) => (
                      <div key={application.id} className="rounded-2xl border border-gray-100 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-gray-950">
                              {application.title}
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                              {application.location}
                            </p>
                          </div>
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            {application.status}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-gray-400">
                          Applied {new Date(application.applied_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
