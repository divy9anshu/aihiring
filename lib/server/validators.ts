type CandidateProfilePayload = {
  bio: string;
  headline: string;
  location: string;
  name: string;
  skills: string[];
  yearsExperience: number;
};

type JobPayload = {
  category: string;
  description: string;
  employmentType: string;
  location: string;
  salaryMax: number | null;
  salaryMin: number | null;
  status: string;
  title: string;
};

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function parseNumber(value: unknown, fallback = 0) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
}

function parseOptionalNumber(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = parseNumber(value, Number.NaN);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeSkills(value: unknown) {
  if (Array.isArray(value)) {
    return Array.from(
      new Set(
        value
          .map((item) => cleanText(item, 40))
          .filter(Boolean)
          .map((item) => item.replace(/\s+/g, " "))
      )
    ).slice(0, 12);
  }

  if (typeof value === "string") {
    return Array.from(
      new Set(
        value
          .split(",")
          .map((item) => cleanText(item, 40))
          .filter(Boolean)
      )
    ).slice(0, 12);
  }

  return [];
}

export function parseCandidateProfilePayload(
  payload: Record<string, unknown>
): CandidateProfilePayload {
  const name = cleanText(payload.name, 120);
  const headline = cleanText(payload.headline, 120);
  const location = cleanText(payload.location, 120);
  const bio = cleanText(payload.bio, 1200);
  const yearsExperience = Math.max(
    0,
    Math.min(40, parseNumber(payload.yearsExperience, 0))
  );
  const skills = normalizeSkills(payload.skills);

  if (!name) {
    throw new Error("Name is required.");
  }

  return {
    bio,
    headline,
    location,
    name,
    skills,
    yearsExperience,
  };
}

export function parseJobPayload(payload: Record<string, unknown>): JobPayload {
  const title = cleanText(payload.title, 140);
  const category = cleanText(payload.category, 80);
  const description = cleanText(payload.description, 5000);
  const location = cleanText(payload.location, 120);
  const employmentType =
    cleanText(payload.employmentType, 80) || "Full-time";
  const status = cleanText(payload.status, 40) || "active";
  const salaryMin = parseOptionalNumber(payload.salaryMin);
  const salaryMax = parseOptionalNumber(payload.salaryMax);

  if (!title) {
    throw new Error("Job title is required.");
  }

  if (!description) {
    throw new Error("Job description is required.");
  }

  return {
    category,
    description,
    employmentType,
    location,
    salaryMax,
    salaryMin,
    status,
    title,
  };
}
