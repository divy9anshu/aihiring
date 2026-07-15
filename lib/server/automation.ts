import type { SupabaseClient } from "@supabase/supabase-js";

const KNOWN_SKILLS = [
  "React",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Python",
  "Java",
  "Go",
  "Rust",
  "C#",
  "AWS",
  "Azure",
  "GCP",
  "Docker",
  "Kubernetes",
  "PostgreSQL",
  "MongoDB",
  "SQL",
  "GraphQL",
  "REST",
  "Tailwind CSS",
  "Figma",
  "UI Design",
  "UX Research",
  "Product Strategy",
  "Product Management",
  "Analytics",
  "Data Analysis",
  "Machine Learning",
  "AI",
  "NLP",
  "Prompt Engineering",
  "Salesforce",
  "HubSpot",
  "SEO",
  "Content Marketing",
  "Performance Marketing",
  "Leadership",
  "Project Management",
  "Agile",
  "Scrum",
  "CI/CD",
  "Testing",
];

const STOPWORDS = new Set([
  "and",
  "the",
  "with",
  "from",
  "that",
  "this",
  "into",
  "your",
  "have",
  "will",
  "for",
  "are",
  "you",
  "our",
  "about",
  "using",
  "built",
  "build",
  "work",
  "works",
  "team",
  "teams",
  "role",
  "years",
  "year",
  "experience",
  "candidate",
  "resume",
  "job",
  "jobs",
]);

type ResumeInsights = {
  certifications: string[];
  confidence: number;
  education: string[];
  experience: string[];
  extractedText: string;
  headline: string;
  location: string;
  projects: string[];
  skills: string[];
  suggestions: string[];
  summary: string;
  yearsExperience: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function uniqueValues(items: string[]) {
  return Array.from(new Set(items.filter(Boolean)));
}

function cleanLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function sentenceSlice(text: string, maxLength = 240) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return "";
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength).trim()}...`;
}

function keywordFromToken(token: string) {
  const cleaned = token.replace(/[^a-zA-Z+#.]/g, "").toLowerCase();
  return cleaned.length >= 3 && !STOPWORDS.has(cleaned) ? cleaned : null;
}

function formatSkill(skill: string) {
  return skill
    .split(" ")
    .map((part) =>
      part.length <= 3 ? part.toUpperCase() : `${part[0].toUpperCase()}${part.slice(1)}`
    )
    .join(" ");
}

export function extractSkillsFromText(text: string, extraSkills: string[] = []) {
  const lowerText = text.toLowerCase();
  const discovered = KNOWN_SKILLS.filter((skill) =>
    lowerText.includes(skill.toLowerCase())
  );

  const keywordCandidates = text
    .split(/[\s,./()\-:;]+/)
    .map(keywordFromToken)
    .filter(Boolean) as string[];

  const rankedKeywords = Object.entries(
    keywordCandidates.reduce<Record<string, number>>((acc, token) => {
      acc[token] = (acc[token] ?? 0) + 1;
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([token]) => formatSkill(token));

  return uniqueValues([...extraSkills, ...discovered, ...rankedKeywords]).slice(0, 12);
}

function extractSectionLines(text: string, keywords: string[], fallbackPattern?: RegExp) {
  const lines = cleanLines(text);
  const matches = lines.filter((line) =>
    keywords.some((keyword) => line.toLowerCase().includes(keyword))
  );

  if (matches.length > 0) {
    return uniqueValues(matches).slice(0, 4);
  }

  if (!fallbackPattern) {
    return [];
  }

  return uniqueValues(lines.filter((line) => fallbackPattern.test(line))).slice(0, 4);
}

function extractLocation(text: string) {
  const remoteMatch = text.match(/\b(remote|hybrid|onsite)\b/i);
  if (remoteMatch) return remoteMatch[0];

  const locationMatch = text.match(
    /(?:location[:\s-]+)?([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)*,\s?[A-Z][a-zA-Z. ]{2,})/
  );

  return locationMatch?.[1] ?? "";
}

function estimateYearsExperience(text: string) {
  const explicitYears = Array.from(
    text.matchAll(/(\d{1,2})\+?\s*(?:years?|yrs?)/gi)
  ).map((match) => Number(match[1]));

  if (explicitYears.length > 0) {
    return clamp(Math.max(...explicitYears), 0, 40);
  }

  const timelineYears = Array.from(text.matchAll(/\b(20\d{2})\b/g)).map((match) =>
    Number(match[1])
  );

  if (timelineYears.length >= 2) {
    return clamp(Math.max(...timelineYears) - Math.min(...timelineYears), 0, 40);
  }

  return 0;
}

function inferHeadline(text: string, fileName: string) {
  const lines = cleanLines(text);
  const meaningfulLine = lines.find(
    (line) =>
      line.length > 6 &&
      line.length < 100 &&
      !line.includes("@") &&
      !/\d{7,}/.test(line)
  );

  if (meaningfulLine) {
    return meaningfulLine;
  }

  return fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
}

function buildSuggestions(text: string, skills: string[]) {
  const suggestions: string[] = [];

  if (!/\d+[%+]?/.test(text)) {
    suggestions.push("Add measurable results to strengthen recruiter confidence.");
  }

  if (skills.length < 5) {
    suggestions.push("List more tools and technologies to improve role matching.");
  }

  if (!/lead|mentor|manage|owned|launched/i.test(text)) {
    suggestions.push("Highlight ownership and leadership outcomes for senior roles.");
  }

  return suggestions.slice(0, 3);
}

export function sanitizeFileName(fileName: string) {
  return fileName.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
}

export async function parseResumeFile(file: File): Promise<ResumeInsights> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const lowerName = file.name.toLowerCase();

  let extractedText = "";

  if (lowerName.endsWith(".pdf") || file.type.includes("pdf")) {
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText();
    extractedText = parsed.text ?? "";
    await parser.destroy();
  } else if (
    lowerName.endsWith(".docx") ||
    file.type.includes(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
  ) {
    const mammoth = await import("mammoth");
    const parsed = await mammoth.extractRawText({ buffer });
    extractedText = parsed.value ?? "";
  } else {
    extractedText = new TextDecoder().decode(arrayBuffer);
  }

  const normalizedText = extractedText.replace(/\u0000/g, " ").trim();

  if (!normalizedText) {
    throw new Error("We could not extract readable text from this file.");
  }

  const skills = extractSkillsFromText(normalizedText);
  const experience = extractSectionLines(normalizedText, ["experience", "engineer", "manager"], /\b20\d{2}\b/);
  const education = extractSectionLines(normalizedText, ["education", "university", "college", "bachelor", "master"]);
  const projects = extractSectionLines(normalizedText, ["project", "launched", "built", "shipped"]);
  const certifications = extractSectionLines(normalizedText, ["certification", "certified", "aws", "google", "microsoft"]);
  const yearsExperience = estimateYearsExperience(normalizedText);
  const summary = sentenceSlice(normalizedText);
  const headline = inferHeadline(normalizedText, file.name);
  const location = extractLocation(normalizedText);
  const suggestions = buildSuggestions(normalizedText, skills);
  const confidence = clamp(
    0.45 +
      Math.min(skills.length, 8) * 0.04 +
      (experience.length > 0 ? 0.1 : 0) +
      (education.length > 0 ? 0.06 : 0),
    0.45,
    0.96
  );

  return {
    certifications,
    confidence,
    education,
    experience,
    extractedText: normalizedText,
    headline,
    location,
    projects,
    skills,
    suggestions,
    summary,
    yearsExperience,
  };
}

type JobLike = {
  category?: string | null;
  description?: string | null;
  location?: string | null;
  skills?: string[] | null;
  title?: string | null;
};

type CandidateLike = {
  bio?: string | null;
  headline?: string | null;
  location?: string | null;
  skills?: string[] | null;
  user_id?: string;
  years_experience?: number | null;
};

export function buildJobSkills(job: JobLike) {
  const text = [job.title, job.category, job.description].filter(Boolean).join(" ");
  return extractSkillsFromText(text, job.skills ?? []);
}

function buildCandidateSkills(candidate: CandidateLike) {
  const text = [candidate.headline, candidate.bio].filter(Boolean).join(" ");
  return extractSkillsFromText(text, candidate.skills ?? []);
}

function buildReasonSummary(sharedSkills: string[], missingSkills: string[]) {
  if (sharedSkills.length === 0) {
    return "Basic overlap found, but the profile needs more role-specific signals.";
  }

  if (missingSkills.length === 0) {
    return `${sharedSkills.slice(0, 3).join(", ")} align strongly with this role.`;
  }

  return `${sharedSkills
    .slice(0, 3)
    .join(", ")} align well. Strengthening ${missingSkills.slice(0, 2).join(", ")} could improve the match.`;
}

function buildMatchScore(job: JobLike, candidate: CandidateLike) {
  const jobSkills = buildJobSkills(job);
  const candidateSkills = buildCandidateSkills(candidate);
  const sharedSkills = jobSkills.filter((skill) => candidateSkills.includes(skill));
  const missingSkills = jobSkills.filter((skill) => !candidateSkills.includes(skill));

  let score = 34;

  if (jobSkills.length > 0) {
    score += (sharedSkills.length / jobSkills.length) * 44;
  }

  if (candidateSkills.length > 0) {
    score += (sharedSkills.length / candidateSkills.length) * 18;
  }

  if (
    job.location &&
    candidate.location &&
    (job.location.toLowerCase().includes("remote") ||
      candidate.location.toLowerCase().includes("remote") ||
      job.location.toLowerCase() === candidate.location.toLowerCase())
  ) {
    score += 6;
  }

  if (
    candidate.years_experience &&
    /senior|lead|principal|staff|manager/i.test(job.title ?? "") &&
    candidate.years_experience >= 5
  ) {
    score += 8;
  }

  return {
    matchedSkills: sharedSkills.slice(0, 6),
    reasonSummary: buildReasonSummary(sharedSkills, missingSkills),
    score: Math.round(clamp(score, 18, 98)),
  };
}

export async function recomputeMatchesForCandidate(
  client: SupabaseClient,
  candidateId: string
) {
  const { data: candidate } = await client
    .from("candidate_profiles")
    .select("*")
    .eq("user_id", candidateId)
    .maybeSingle();

  if (!candidate) return [];

  const { data: jobs } = await client
    .from("jobs")
    .select("*")
    .eq("status", "active");

  if (!jobs || jobs.length === 0) {
    return [];
  }

  const payload = jobs.map((job) => {
    const result = buildMatchScore(job, candidate);
    return {
      candidate_id: candidateId,
      created_at: new Date().toISOString(),
      job_id: job.id,
      matched_skills: result.matchedSkills,
      model_version: "automation-rules-v1",
      reason_summary: result.reasonSummary,
      score: result.score,
      updated_at: new Date().toISOString(),
    };
  });

  await client.from("match_results").upsert(payload, {
    onConflict: "job_id,candidate_id",
  });

  return payload;
}

export async function recomputeMatchesForJob(
  client: SupabaseClient,
  jobId: string
) {
  const { data: job } = await client
    .from("jobs")
    .select("*")
    .eq("id", jobId)
    .maybeSingle();

  if (!job || job.status !== "active") {
    return [];
  }

  const { data: candidates } = await client.from("candidate_profiles").select("*");

  if (!candidates || candidates.length === 0) {
    return [];
  }

  const payload = candidates.map((candidate) => {
    const result = buildMatchScore(job, candidate);
    return {
      candidate_id: candidate.user_id,
      created_at: new Date().toISOString(),
      job_id: jobId,
      matched_skills: result.matchedSkills,
      model_version: "automation-rules-v1",
      reason_summary: result.reasonSummary,
      score: result.score,
      updated_at: new Date().toISOString(),
    };
  });

  await client.from("match_results").upsert(payload, {
    onConflict: "job_id,candidate_id",
  });

  return payload;
}

export async function recomputeMatchesForRecruiter(
  client: SupabaseClient,
  recruiterId: string
) {
  const { data: jobs } = await client
    .from("jobs")
    .select("id")
    .eq("recruiter_id", recruiterId)
    .eq("status", "active");

  const updated = [];

  for (const job of jobs ?? []) {
    const result = await recomputeMatchesForJob(client, job.id);
    updated.push(...result);
  }

  return updated;
}
