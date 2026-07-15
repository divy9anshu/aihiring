import { randomUUID } from "node:crypto";
import type { User } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { getUserRole, type AuthRole } from "@/lib/auth/shared";
import { buildJobSkills, parseResumeFile } from "@/lib/server/automation";
import { computeProfileCompletion } from "@/lib/server/data";
import { ACTION_COSTS } from "@/lib/server/pricingCompat";
import { createServerSupabaseClient } from "@/lib/server/supabase";
import {
  parseCandidateProfilePayload,
  parseJobPayload,
} from "@/lib/server/validators";

const FREE_TRIAL_CREDITS = 100;
const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const MODEL_VERSION = "resume-ml-v1";
const SUPPORTED_RESUME_EXTENSIONS = new Set([".pdf", ".docx", ".txt"]);

const AI_HIRING_PROFILE_KEY = "ai_hiring_profile";
const AI_HIRING_RESUME_KEY = "ai_hiring_resume";
const AI_HIRING_WALLET_KEY = "ai_hiring_credit_wallet";
const AI_HIRING_TRANSACTIONS_KEY = "ai_hiring_credit_transactions";
const COMPATIBILITY_SEED_RECRUITER_ID = "compat-seed-recruiter";

export const COMPATIBILITY_MODE_MESSAGE =
  "The AI Hiring Supabase schema is not installed in this project yet. Running in compatibility mode with limited storage.";

export const PORTFOLIO_PROFILE = {
  availability: "Open for new projects",
  email: "divy9anshu@gmail.com",
  headline: "Full Stack Developer & AI Builder",
  name: "Divyanshu",
  response_time: "Most inquiries get a response within 2 hours.",
  whatsapp: "+91 9334805955",
  whatsapp_url: "https://wa.me/919334805955",
  work_regions: ["UK", "USA", "Canada", "Worldwide"],
  years_experience: "3+",
} as const;

const DEFAULT_RESUME_MODEL = {
  accuracy: null,
  kaggle_source: "Kaggle Updated Resume Dataset",
  modelVersion: MODEL_VERSION,
  record_count: null,
  status: "frontend-compatibility",
} as const;

type ResumeMetadataRecord = {
  certifications?: string[];
  confidence?: number;
  education?: string[];
  experience?: string[];
  extracted_text?: string;
  file_name?: string;
  file_size?: number;
  headline?: string;
  id?: string;
  location?: string;
  parsing_status?: string;
  projects?: string[];
  skills?: string[];
  suggestions?: string[];
  summary?: string;
  uploaded_at?: string;
  years_experience?: number;
};

type CandidateProfileMetadataRecord = {
  bio?: string;
  headline?: string;
  location?: string;
  profile_completion?: number;
  role?: AuthRole;
  skills?: string[];
  years_experience?: number;
};

type RecruiterProfileMetadataRecord = {
  company_name?: string;
  company_size?: string;
  industry?: string;
  role?: AuthRole;
  website?: string;
};

type CompatibilityWallet = {
  balance: number;
  createdAt: string;
  id: string;
  totalPurchased: number;
  totalSpent: number;
  trialClaimedAt: string | null;
  trialCredits: number;
  updatedAt: string;
  userId: string;
};

type CompatibilityTransaction = {
  createdAt: string;
  delta: number;
  description: string;
  id: string;
  kind: string;
  metadata: Record<string, unknown>;
};

export type CompatibilityCreditSummary = {
  balance: number;
  recentTransactions: CompatibilityTransaction[];
  totalPurchased: number;
  totalSpent: number;
  trialClaimedAt: string | null;
  trialCredits: number;
};

export type HiringCompatAuth = {
  accessToken: string;
  client: ReturnType<typeof createServerSupabaseClient>;
  role: AuthRole;
  user: User;
};

export type CandidateProfileView = {
  bio: string;
  email: string;
  headline: string;
  location: string;
  name: string;
  profileCompletion: number;
  skills: string[];
  yearsExperience: number;
};

export type CompatibilityResumeRecord = {
  file_name: string;
  file_size?: number;
  id: string;
  parsing_status: string;
  uploaded_at: string;
};

export type CompatibilityResumeParsing = {
  certifications?: string[];
  confidence?: number;
  education?: string[];
  experience?: string[];
  extractedText?: string;
  headline?: string;
  location?: string;
  projects?: string[];
  skills?: string[];
  suggestions?: string[];
  summary?: string;
  yearsExperience?: number;
};

export type CompatibilityRecommendedJob = {
  company: string;
  employmentType: string;
  jobId: string;
  location: string;
  matchedSkills: string[];
  reasonSummary: string;
  salaryMax: number | null;
  salaryMin: number | null;
  score: number;
  title: string;
};

export type CandidateProfilePayload = {
  credits: CompatibilityCreditSummary;
  latestResume: CompatibilityResumeRecord | null;
  parsingResult: CompatibilityResumeParsing | null;
  profile: CandidateProfileView;
  recommendedJobs: CompatibilityRecommendedJob[];
  resumeHistory: CompatibilityResumeRecord[];
};

export type CandidateResumePayload = {
  credits: CompatibilityCreditSummary;
  latestResume: CompatibilityResumeRecord | null;
  message?: string;
  model: typeof DEFAULT_RESUME_MODEL;
  parsingResult: CompatibilityResumeParsing | null;
  recommendedJobs: CompatibilityRecommendedJob[];
  resumeHistory: CompatibilityResumeRecord[];
};

export type CompatibilityApplicationRecord = {
  applied_at: string;
  candidate_id: string;
  employmentType: string;
  id: string;
  job_id: string;
  location: string;
  resume_id: string | null;
  status: string;
  title: string;
  updated_at: string;
};

export type CandidateApplicationsPayload = {
  applications: CompatibilityApplicationRecord[];
};

export type RecruiterProfileView = {
  company_name: string;
  company_size: string;
  industry: string;
  role: AuthRole;
  user_id: string;
  website: string;
};

export type RecruiterProfilePayload = {
  credits: CompatibilityCreditSummary;
  profile: RecruiterProfileView;
  user: {
    email: string;
    name: string;
  };
};

export type CompatibilityJobRecord = {
  applicantCount: number;
  category: string;
  company_name: string;
  created_at: string;
  description: string;
  employment_type: string;
  google_search_url: string;
  id: string;
  linkedin_search_url: string;
  location: string;
  recruiter_id: string;
  salary_max: number | null;
  salary_min: number | null;
  skills: string[];
  status: string;
  title: string;
  topMatchScore: number;
  updated_at: string;
};

export type RecruiterJobsPayload = {
  credits: CompatibilityCreditSummary;
  jobs: CompatibilityJobRecord[];
};

export type RecruiterJobMutationPayload = {
  automationUpdatedCount: number;
  credits: CompatibilityCreditSummary;
  job: CompatibilityJobRecord;
  jobs: CompatibilityJobRecord[];
  message: string;
};

export type RecruiterDashboardPayload = {
  credits: CompatibilityCreditSummary;
  jobs: CompatibilityJobRecord[];
  recentJobs: CompatibilityJobRecord[];
  shortlist: Array<{
    candidateId: string;
    email: string;
    headline: string;
    location: string;
    matchedSkills: string[];
    name: string;
    reasonSummary: string;
    score: number;
    targetRole: string;
    yearsExperience: number;
  }>;
  stats: {
    interviews: number;
    newCandidates: number;
    openRoles: number;
  };
  user: {
    email: string;
    name: string;
  };
};

export type PublicJobsPayload = {
  jobs: CompatibilityJobRecord[];
};

export type AutomationRefreshPayload = {
  credits: CompatibilityCreditSummary;
  message: string;
  updatedCount: number;
};

export type AboutProfilePayload = {
  profile: typeof PORTFOLIO_PROFILE;
};

export type CompatibilityContactRequest = {
  budget: string;
  created_at: string;
  email: string;
  id: string;
  message: string;
  name: string;
  source_page: string;
  status: string;
  updated_at: string;
  user_id: string | null;
};

export type AboutContactPayload = {
  contact: typeof PORTFOLIO_PROFILE;
  contactRequest: CompatibilityContactRequest;
  message: string;
};

type CompatibilityStoreApplication = {
  applied_at: string;
  candidate_email?: string;
  candidate_headline?: string;
  candidate_id: string;
  candidate_location?: string;
  candidate_name?: string;
  candidate_skills?: string[];
  candidate_years_experience?: number;
  id: string;
  job_id: string;
  resume_id: string | null;
  status: string;
  updated_at: string;
};

type CompatibilityStoreJob = {
  category: string;
  company_name: string;
  created_at: string;
  description: string;
  employment_type: string;
  google_search_url: string;
  id: string;
  linkedin_search_url: string;
  location: string;
  recruiter_id: string;
  salary_max: number | null;
  salary_min: number | null;
  skills: string[];
  status: string;
  title: string;
  updated_at: string;
};

type CompatibilityStore = {
  applications: Record<string, CompatibilityStoreApplication>;
  contactRequests: Record<string, CompatibilityContactRequest>;
  jobs: Record<string, CompatibilityStoreJob>;
};

declare global {
  var __aiHiringCompatibilityStore: CompatibilityStore | undefined;
}

export class HiringCompatError extends Error {
  details?: unknown;
  status: number;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "HiringCompatError";
    this.status = status;
    this.details = details;
  }
}

function createError(status: number, message: string, details?: unknown) {
  return new HiringCompatError(status, message, details);
}

function nowIso() {
  return new Date().toISOString();
}

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") {
    return "";
  }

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

function readArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function uniqueValues<T>(items: T[]) {
  return Array.from(new Set(items.filter(Boolean))) as T[];
}

function displayName(user: Pick<User, "email" | "user_metadata">) {
  const metadata = user.user_metadata ?? {};
  return (
    cleanText(metadata.full_name, 120) ||
    cleanText(metadata.name, 120) ||
    cleanText(user.email, 160).split("@")[0] ||
    "user"
  );
}

function assertSupabaseEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  return {
    supabaseAnonKey,
    supabaseUrl,
  };
}

function extractAccessToken(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return authorization.slice("Bearer ".length).trim();
}

async function refreshUser(auth: HiringCompatAuth): Promise<HiringCompatAuth> {
  const {
    data: { user },
    error,
  } = await auth.client.auth.getUser(auth.accessToken);

  if (error || !user) {
    throw createError(
      401,
      "Your session is no longer valid. Please sign in again."
    );
  }

  return {
    ...auth,
    user,
  };
}

async function persistUserMetadata(
  auth: HiringCompatAuth,
  patch: Record<string, unknown>
) {
  const { supabaseAnonKey, supabaseUrl } = assertSupabaseEnv();
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    body: JSON.stringify({
      data: {
        ...(auth.user.user_metadata ?? {}),
        ...patch,
      },
    }),
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${auth.accessToken}`,
    },
    method: "PUT",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw createError(
      response.status || 500,
      errorText || "Unable to update your account metadata."
    );
  }

  return refreshUser(auth);
}

function getCompatibilityStore(): CompatibilityStore {
  if (!globalThis.__aiHiringCompatibilityStore) {
    globalThis.__aiHiringCompatibilityStore = {
      applications: {},
      contactRequests: {},
      jobs: {},
    };
  }

  ensureSeedJobs(globalThis.__aiHiringCompatibilityStore);

  return globalThis.__aiHiringCompatibilityStore;
}

function createCompatibilityWallet(
  userId: string,
  payload?: Partial<CompatibilityWallet>
): CompatibilityWallet {
  const timestamp = nowIso();
  return {
    balance: parseNumber(payload?.balance, FREE_TRIAL_CREDITS),
    createdAt: cleanText(payload?.createdAt, 60) || timestamp,
    id: cleanText(payload?.id, 120) || `compat-wallet-${userId}`,
    totalPurchased: parseNumber(payload?.totalPurchased, 0),
    totalSpent: parseNumber(payload?.totalSpent, 0),
    trialClaimedAt:
      typeof payload?.trialClaimedAt === "string"
        ? payload.trialClaimedAt
        : timestamp,
    trialCredits: parseNumber(payload?.trialCredits, FREE_TRIAL_CREDITS),
    updatedAt: cleanText(payload?.updatedAt, 60) || timestamp,
    userId,
  };
}

function createTrialTransaction(): CompatibilityTransaction {
  return {
    createdAt: nowIso(),
    delta: FREE_TRIAL_CREDITS,
    description: "Free demo trial activated.",
    id: `compat-credit-${randomUUID().slice(0, 12)}`,
    kind: "trial",
    metadata: {
      source: "frontend-compatibility",
    },
  };
}

function getWalletFromUser(user: User) {
  const raw = user.user_metadata?.[AI_HIRING_WALLET_KEY];

  if (!raw || typeof raw !== "object") {
    return null;
  }

  return createCompatibilityWallet(user.id, raw as Partial<CompatibilityWallet>);
}

function getTransactionsFromUser(user: User) {
  return readArray<CompatibilityTransaction>(
    user.user_metadata?.[AI_HIRING_TRANSACTIONS_KEY]
  )
    .filter((item) => item && typeof item === "object")
    .slice(-20);
}

function buildCreditSummary(
  wallet: CompatibilityWallet,
  transactions: CompatibilityTransaction[]
): CompatibilityCreditSummary {
  return {
    balance: wallet.balance,
    recentTransactions: [...transactions].reverse().slice(0, 8),
    totalPurchased: wallet.totalPurchased,
    totalSpent: wallet.totalSpent,
    trialClaimedAt: wallet.trialClaimedAt,
    trialCredits: wallet.trialCredits,
  };
}

async function ensureWallet(auth: HiringCompatAuth) {
  const existingWallet = getWalletFromUser(auth.user);
  const existingTransactions = getTransactionsFromUser(auth.user);

  if (existingWallet) {
    return {
      auth,
      created: false,
      transactions: existingTransactions,
      wallet: existingWallet,
    };
  }

  const wallet = createCompatibilityWallet(auth.user.id);
  const transactions = [createTrialTransaction()];
  const nextAuth = await persistUserMetadata(auth, {
    [AI_HIRING_TRANSACTIONS_KEY]: transactions,
    [AI_HIRING_WALLET_KEY]: wallet,
  });

  return {
    auth: nextAuth,
    created: true,
    transactions,
    wallet,
  };
}

async function spendCompatibilityCredits(
  auth: HiringCompatAuth,
  amount: number,
  description: string,
  metadata: Record<string, unknown> = {}
) {
  const ensured = await ensureWallet(auth);

  if (ensured.wallet.balance < amount) {
    throw createError(
      402,
      `You need ${amount} credits but only have ${ensured.wallet.balance} left. Buy more credits to continue.`
    );
  }

  const timestamp = nowIso();
  const nextWallet: CompatibilityWallet = {
    ...ensured.wallet,
    balance: ensured.wallet.balance - amount,
    totalSpent: ensured.wallet.totalSpent + amount,
    updatedAt: timestamp,
  };
  const nextTransactions = [
    ...ensured.transactions,
    {
      createdAt: timestamp,
      delta: -amount,
      description,
      id: `compat-credit-${randomUUID().slice(0, 12)}`,
      kind: "spend",
      metadata,
    },
  ];

  const nextAuth = await persistUserMetadata(ensured.auth, {
    [AI_HIRING_TRANSACTIONS_KEY]: nextTransactions.slice(-20),
    [AI_HIRING_WALLET_KEY]: nextWallet,
  });

  return {
    auth: nextAuth,
    credits: buildCreditSummary(nextWallet, nextTransactions),
    transactions: nextTransactions,
    wallet: nextWallet,
  };
}

async function getCompatibilityCredits(auth: HiringCompatAuth) {
  const ensured = await ensureWallet(auth);
  return {
    auth: ensured.auth,
    credits: buildCreditSummary(ensured.wallet, ensured.transactions),
  };
}

function getCandidateProfileMetadata(user: User): CandidateProfileMetadataRecord {
  const stored = user.user_metadata?.[AI_HIRING_PROFILE_KEY];
  if (!stored || typeof stored !== "object") {
    return {};
  }

  return stored as CandidateProfileMetadataRecord;
}

function getRecruiterProfileMetadata(user: User): RecruiterProfileMetadataRecord {
  const stored = user.user_metadata?.[AI_HIRING_PROFILE_KEY];
  if (!stored || typeof stored !== "object") {
    return {};
  }

  return stored as RecruiterProfileMetadataRecord;
}

function getResumeMetadata(user: User | null | undefined): ResumeMetadataRecord {
  const stored = user?.user_metadata?.[AI_HIRING_RESUME_KEY];
  if (!stored || typeof stored !== "object") {
    return {};
  }

  return stored as ResumeMetadataRecord;
}

function buildCompatibilityResumeBundle(user: User | null | undefined) {
  const stored = getResumeMetadata(user);

  if (!stored.file_name || !stored.id || !stored.uploaded_at) {
    return {
      history: [] as CompatibilityResumeRecord[],
      latestResume: null as CompatibilityResumeRecord | null,
      parsingResult: null as CompatibilityResumeParsing | null,
    };
  }

  const latestResume: CompatibilityResumeRecord = {
    file_name: stored.file_name,
    file_size: parseOptionalNumber(stored.file_size) ?? undefined,
    id: stored.id,
    parsing_status: stored.parsing_status || "completed",
    uploaded_at: stored.uploaded_at,
  };

  const parsingResult: CompatibilityResumeParsing = {
    certifications: readArray<string>(stored.certifications).slice(0, 6),
    confidence:
      typeof stored.confidence === "number" ? stored.confidence : undefined,
    education: readArray<string>(stored.education).slice(0, 6),
    experience: readArray<string>(stored.experience).slice(0, 6),
    extractedText: cleanText(stored.extracted_text, 10000) || undefined,
    headline: cleanText(stored.headline, 160) || undefined,
    location: cleanText(stored.location, 120) || undefined,
    projects: readArray<string>(stored.projects).slice(0, 6),
    skills: readArray<string>(stored.skills).slice(0, 12),
    suggestions: readArray<string>(stored.suggestions).slice(0, 6),
    summary: cleanText(stored.summary, 2000) || undefined,
    yearsExperience: parseNumber(stored.years_experience, 0),
  };

  return {
    history: [latestResume],
    latestResume,
    parsingResult,
  };
}

function buildCompatibilityCandidateProfile(user: User): CandidateProfileView {
  const stored = getCandidateProfileMetadata(user);
  const resumeBundle = buildCompatibilityResumeBundle(user);
  const latestResumeId = resumeBundle.latestResume?.id ?? null;
  const skills = readArray<string>(stored.skills).slice(0, 12);
  const yearsExperience = parseNumber(stored.years_experience, 0);

  return {
    bio: cleanText(stored.bio, 1200),
    email: cleanText(user.email, 160),
    headline: cleanText(stored.headline, 120),
    location: cleanText(stored.location, 120),
    name: displayName(user),
    profileCompletion:
      parseNumber(stored.profile_completion, 0) ||
      computeProfileCompletion({
        bio: stored.bio ?? "",
        headline: stored.headline ?? "",
        latestResumeId,
        location: stored.location ?? "",
        name: displayName(user),
        skills,
        yearsExperience,
      }),
    skills,
    yearsExperience,
  };
}

function buildCompatibilityRecruiterProfile(
  user: User,
  role: AuthRole
): RecruiterProfileView {
  const stored = getRecruiterProfileMetadata(user);

  return {
    company_name: cleanText(stored.company_name, 160),
    company_size: cleanText(stored.company_size, 80),
    industry: cleanText(stored.industry, 120),
    role,
    user_id: user.id,
    website: cleanText(stored.website, 200),
  };
}

function normalizeRole(role: unknown): AuthRole | null {
  return role === "candidate" || role === "recruiter" || role === "admin"
    ? role
    : null;
}

function buildLinkedInJobSearchUrl(title: string, location?: string | null) {
  const keywords = cleanText(title, 140) || "job";
  const locationText = cleanText(location, 120);
  const params = new URLSearchParams({
    keywords,
  });

  if (locationText) {
    params.set("location", locationText);
  }

  return `https://www.linkedin.com/jobs/search/?${params.toString()}`;
}

function buildGoogleJobSearchUrl(title: string, location?: string | null) {
  const keywords = cleanText(title, 140) || "job";
  const locationText = cleanText(location, 120);
  const query = [keywords, "recent jobs", locationText].filter(Boolean).join(" ");
  const params = new URLSearchParams({
    q: query,
    ibp: "htl;jobs",
  });
  return `https://www.google.com/search?${params.toString()}`;
}

function buildCompatibilityJob(
  rawJob: CompatibilityStoreJob,
  applicantCount = 0,
  topMatchScore = 0
): CompatibilityJobRecord {
  const title = cleanText(rawJob.title, 140);
  const location = cleanText(rawJob.location, 120);

  return {
    ...rawJob,
    applicantCount,
    company_name: cleanText(rawJob.company_name, 160) || "Hiring team",
    employment_type: cleanText(rawJob.employment_type, 80) || "Full-time",
    google_search_url:
      cleanText(rawJob.google_search_url, 1000) ||
      buildGoogleJobSearchUrl(title, location),
    linkedin_search_url:
      cleanText(rawJob.linkedin_search_url, 1000) ||
      buildLinkedInJobSearchUrl(title, location),
    topMatchScore,
  };
}

function createSeedJob(input: {
  category: string;
  companyName: string;
  description: string;
  employmentType: string;
  id: string;
  location: string;
  salaryMax: number;
  salaryMin: number;
  title: string;
}) {
  const timestamp = nowIso();
  const rawJob: CompatibilityStoreJob = {
    category: input.category,
    company_name: input.companyName,
    created_at: timestamp,
    description: input.description,
    employment_type: input.employmentType,
    google_search_url: buildGoogleJobSearchUrl(input.title, input.location),
    id: input.id,
    linkedin_search_url: buildLinkedInJobSearchUrl(input.title, input.location),
    location: input.location,
    recruiter_id: COMPATIBILITY_SEED_RECRUITER_ID,
    salary_max: input.salaryMax,
    salary_min: input.salaryMin,
    skills: buildJobSkills({
      category: input.category,
      description: input.description,
      title: input.title,
    }),
    status: "active",
    title: input.title,
    updated_at: timestamp,
  };

  return rawJob;
}

function ensureSeedJobs(store: CompatibilityStore) {
  if (Object.values(store.jobs).some((job) => job.recruiter_id === COMPATIBILITY_SEED_RECRUITER_ID)) {
    return;
  }

  const seedJobs = [
    createSeedJob({
      category: "Engineering",
      companyName: "Northstar Labs",
      description:
        "Build React and Next.js product surfaces, collaborate with backend engineers, and ship performant customer experiences with TypeScript and API integrations.",
      employmentType: "Full-time",
      id: "seed-job-frontend-engineer",
      location: "Remote",
      salaryMax: 2400000,
      salaryMin: 1800000,
      title: "Senior Frontend Engineer",
    }),
    createSeedJob({
      category: "Data",
      companyName: "Helix Analytics",
      description:
        "Own Python data workflows, create machine learning models, and turn product and resume data into matching insights for hiring teams.",
      employmentType: "Full-time",
      id: "seed-job-ml-engineer",
      location: "Bengaluru, India",
      salaryMax: 3200000,
      salaryMin: 2200000,
      title: "Machine Learning Engineer",
    }),
    createSeedJob({
      category: "Design",
      companyName: "Studio Orbit",
      description:
        "Lead product design, partner with developers, and shape accessible interfaces across complex SaaS workflows and design systems.",
      employmentType: "Remote",
      id: "seed-job-product-designer",
      location: "Remote",
      salaryMax: 2100000,
      salaryMin: 1500000,
      title: "Product Designer",
    }),
  ];

  seedJobs.forEach((job) => {
    store.jobs[job.id] = job;
  });
}

function computeSharedSkills(jobSkills: string[], candidateSkills: string[]) {
  const candidateSkillMap = new Map(
    candidateSkills.map((skill) => [skill.toLowerCase(), skill])
  );

  return uniqueValues(
    jobSkills
      .map((skill) => candidateSkillMap.get(skill.toLowerCase()) ?? null)
      .filter(Boolean) as string[]
  );
}

function buildMatchSnapshot(input: {
  candidateHeadline?: string;
  candidateLocation?: string;
  candidateSkills?: string[];
  candidateYearsExperience?: number;
  job: CompatibilityJobRecord;
}) {
  const jobSkills = (input.job.skills?.length
    ? input.job.skills
    : buildJobSkills(input.job)
  ).slice(0, 12);
  const candidateSkills = uniqueValues(
    readArray<string>(input.candidateSkills).slice(0, 12)
  );
  const sharedSkills = computeSharedSkills(jobSkills, candidateSkills).slice(0, 6);
  const missingSkills = jobSkills.filter(
    (skill) => !sharedSkills.some((shared) => shared.toLowerCase() === skill.toLowerCase())
  );

  let score = 32;

  if (jobSkills.length > 0) {
    score += (sharedSkills.length / jobSkills.length) * 42;
  }

  if (candidateSkills.length > 0) {
    score += (sharedSkills.length / candidateSkills.length) * 16;
  }

  if (
    cleanText(input.job.location, 120).toLowerCase().includes("remote") ||
    cleanText(input.candidateLocation, 120).toLowerCase().includes("remote") ||
    cleanText(input.job.location, 120).toLowerCase() ===
      cleanText(input.candidateLocation, 120).toLowerCase()
  ) {
    score += 6;
  }

  if (
    parseNumber(input.candidateYearsExperience, 0) >= 5 &&
    /senior|lead|principal|staff|manager/i.test(input.job.title)
  ) {
    score += 6;
  }

  const reasonSummary =
    sharedSkills.length === 0
      ? "Basic overlap found, but the profile needs more role-specific signals."
      : missingSkills.length === 0
        ? `${sharedSkills.slice(0, 3).join(", ")} align strongly with this role.`
        : `${sharedSkills.slice(0, 3).join(", ")} align well. Strengthening ${missingSkills
            .slice(0, 2)
            .join(", ")} could improve the match.`;

  return {
    matchedSkills: sharedSkills,
    reasonSummary,
    score: Math.max(18, Math.min(98, Math.round(score))),
  };
}

function listCompatibilityJobs(
  recruiterId?: string | null,
  options?: { onlyActive?: boolean }
) {
  const store = getCompatibilityStore();
  const applicantCounts = new Map<string, number>();
  const topMatchScores = new Map<string, number>();

  Object.values(store.applications).forEach((application) => {
    applicantCounts.set(
      application.job_id,
      (applicantCounts.get(application.job_id) ?? 0) + 1
    );

    const job = store.jobs[application.job_id];
    if (!job) {
      return;
    }

    const snapshot = buildMatchSnapshot({
      candidateLocation: application.candidate_location,
      candidateSkills: application.candidate_skills,
      candidateYearsExperience: application.candidate_years_experience,
      job: buildCompatibilityJob(job),
    });
    topMatchScores.set(
      application.job_id,
      Math.max(topMatchScores.get(application.job_id) ?? 0, snapshot.score)
    );
  });

  return Object.values(store.jobs)
    .filter((job) => !recruiterId || job.recruiter_id === recruiterId)
    .filter((job) => !options?.onlyActive || job.status === "active")
    .map((job) =>
      buildCompatibilityJob(
        job,
        applicantCounts.get(job.id) ?? 0,
        topMatchScores.get(job.id) ?? 0
      )
    )
    .sort(
      (left, right) =>
        new Date(right.created_at || 0).getTime() -
        new Date(left.created_at || 0).getTime()
    );
}

function getCompatibilityJob(jobId: string) {
  const store = getCompatibilityStore();
  const rawJob = store.jobs[jobId];

  if (!rawJob) {
    return null;
  }

  return listCompatibilityJobs(rawJob.recruiter_id).find(
    (job) => job.id === jobId
  ) ?? null;
}

function buildApplicationView(
  application: CompatibilityStoreApplication,
  job?: CompatibilityJobRecord | null
): CompatibilityApplicationRecord {
  return {
    ...application,
    employmentType: job?.employment_type ?? "Full-time",
    location: job?.location ?? "Not specified",
    title: job?.title ?? "Open role",
  };
}

function listCandidateApplicationsFromStore(candidateId: string) {
  const store = getCompatibilityStore();

  return Object.values(store.applications)
    .filter((application) => application.candidate_id === candidateId)
    .map((application) =>
      buildApplicationView(application, getCompatibilityJob(application.job_id))
    )
    .sort(
      (left, right) =>
        new Date(right.applied_at || 0).getTime() -
        new Date(left.applied_at || 0).getTime()
    );
}

function buildCompatibilityDashboard(
  recruiterId: string
): Omit<RecruiterDashboardPayload, "credits" | "user"> {
  const jobs = listCompatibilityJobs(recruiterId);
  const recentJobs = listCompatibilityJobs(undefined, { onlyActive: true });
  const jobIds = new Set(jobs.map((job) => job.id));
  const applications = Object.values(getCompatibilityStore().applications).filter(
    (application) => jobIds.has(application.job_id)
  );
  const jobsById = new Map(jobs.map((job) => [job.id, job]));
  const shortlist = applications
    .map((application) => {
      const job = jobsById.get(application.job_id);

      if (!job) {
        return null;
      }

      const snapshot = buildMatchSnapshot({
        candidateHeadline: application.candidate_headline,
        candidateLocation: application.candidate_location,
        candidateSkills: application.candidate_skills,
        candidateYearsExperience: application.candidate_years_experience,
        job,
      });

      return {
        candidateId: application.candidate_id,
        email: cleanText(application.candidate_email, 160),
        headline: cleanText(application.candidate_headline, 160) || "Candidate",
        location: cleanText(application.candidate_location, 120) || "Not specified",
        matchedSkills: snapshot.matchedSkills,
        name: cleanText(application.candidate_name, 120) || "Candidate",
        reasonSummary: snapshot.reasonSummary,
        score: snapshot.score,
        targetRole: job.title,
        yearsExperience: parseNumber(application.candidate_years_experience, 0),
      };
    })
    .filter(Boolean)
    .sort((left, right) => (right?.score ?? 0) - (left?.score ?? 0))
    .slice(0, 12) as RecruiterDashboardPayload["shortlist"];

  return {
    jobs,
    recentJobs,
    shortlist,
    stats: {
      interviews: applications.filter(
        (application) => application.status === "interview"
      ).length,
      newCandidates: new Set(
        applications.map((application) => application.candidate_id)
      ).size,
      openRoles: jobs.filter((job) => job.status !== "closed").length,
    },
  };
}

function buildCompatibilityContactRequest(
  input: Record<string, unknown>,
  user: User | null
): CompatibilityContactRequest {
  const metadata = user?.user_metadata ?? {};
  const name =
    cleanText(input.name, 120) ||
    cleanText(metadata.full_name, 120) ||
    cleanText(metadata.name, 120);
  const email =
    cleanText(input.email, 160) || cleanText(user?.email, 160);
  const message = cleanText(input.message, 4000);

  if (!name) {
    throw createError(400, "Name is required.");
  }

  if (!email.includes("@") || !email.split("@")[1]?.includes(".")) {
    throw createError(400, "A valid email is required.");
  }

  if (!message) {
    throw createError(400, "Project details are required.");
  }

  const timestamp = nowIso();
  return {
    budget: cleanText(input.budget, 80),
    created_at: timestamp,
    email,
    id: `compat-contact-${randomUUID().slice(0, 12)}`,
    message,
    name,
    source_page: cleanText(input.sourcePage, 200),
    status: "new",
    updated_at: timestamp,
    user_id: user?.id ?? null,
  };
}

function buildRecommendedJobs(user: User): CompatibilityRecommendedJob[] {
  const profile = buildCompatibilityCandidateProfile(user);
  const resumeBundle = buildCompatibilityResumeBundle(user);
  const candidateSkills = uniqueValues([
    ...profile.skills,
    ...readArray<string>(resumeBundle.parsingResult?.skills),
  ]).slice(0, 12);

  return listCompatibilityJobs(undefined, { onlyActive: true })
    .map((job) => {
      const snapshot = buildMatchSnapshot({
        candidateHeadline: profile.headline,
        candidateLocation: profile.location,
        candidateSkills,
        candidateYearsExperience: profile.yearsExperience,
        job,
      });

      return {
        company: job.company_name,
        employmentType: job.employment_type,
        jobId: job.id,
        location: job.location || "Not specified",
        matchedSkills: snapshot.matchedSkills,
        reasonSummary: snapshot.reasonSummary,
        salaryMax: job.salary_max,
        salaryMin: job.salary_min,
        score: snapshot.score,
        title: job.title,
      };
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, 6);
}

export async function requireHiringUser(
  request: NextRequest,
  expectedRole?: AuthRole
): Promise<HiringCompatAuth> {
  const accessToken = extractAccessToken(request);

  if (!accessToken) {
    throw createError(401, "Please sign in to continue.");
  }

  const client = createServerSupabaseClient(accessToken);
  const {
    data: { user },
    error,
  } = await client.auth.getUser(accessToken);

  if (error || !user) {
    throw createError(
      401,
      "Your session is no longer valid. Please sign in again."
    );
  }

  const role = normalizeRole(getUserRole(user));

  if (!role) {
    throw createError(
      403,
      "Your account role is missing. Please sign in again."
    );
  }

  if (expectedRole && role !== expectedRole) {
    throw createError(403, "You do not have access to this resource.");
  }

  return {
    accessToken,
    client,
    role,
    user,
  };
}

export async function requireOptionalHiringUser(request: NextRequest) {
  const accessToken = extractAccessToken(request);

  if (!accessToken) {
    return null;
  }

  return requireHiringUser(request);
}

export async function getCompatibilityCandidateProfile(
  request: NextRequest
): Promise<CandidateProfilePayload> {
  const auth = await requireHiringUser(request, "candidate");
  const { auth: creditedAuth, credits } = await getCompatibilityCredits(auth);
  const resumeBundle = buildCompatibilityResumeBundle(creditedAuth.user);
  const profile = buildCompatibilityCandidateProfile(creditedAuth.user);

  return {
    credits,
    latestResume: resumeBundle.latestResume,
    parsingResult: resumeBundle.parsingResult,
    profile,
    recommendedJobs: buildRecommendedJobs(creditedAuth.user),
    resumeHistory: resumeBundle.history,
  };
}

export async function updateCompatibilityCandidateProfile(
  request: NextRequest,
  body: Record<string, unknown>
): Promise<CandidateProfilePayload & { message: string }> {
  const auth = await requireHiringUser(request, "candidate");
  const payload = parseCandidateProfilePayload(body);
  const currentProfile = buildCompatibilityCandidateProfile(auth.user);
  const resumeBundle = buildCompatibilityResumeBundle(auth.user);
  const mergedSkills = uniqueValues([
    ...currentProfile.skills,
    ...payload.skills,
  ]).slice(0, 12);
  const profileCompletion = computeProfileCompletion({
    bio: payload.bio,
    headline: payload.headline,
    latestResumeId: resumeBundle.latestResume?.id ?? null,
    location: payload.location,
    name: payload.name,
    skills: mergedSkills,
    yearsExperience: payload.yearsExperience,
  });

  const nextAuth = await persistUserMetadata(auth, {
    [AI_HIRING_PROFILE_KEY]: {
      bio: payload.bio,
      headline: payload.headline,
      location: payload.location,
      profile_completion: profileCompletion,
      role: auth.role,
      skills: mergedSkills,
      years_experience: payload.yearsExperience,
    },
    full_name: payload.name,
  });
  const { auth: creditedAuth, credits } = await getCompatibilityCredits(nextAuth);
  const nextResumeBundle = buildCompatibilityResumeBundle(creditedAuth.user);

  return {
    credits,
    latestResume: nextResumeBundle.latestResume,
    message:
      "Profile updated in compatibility mode. Apply the AI Hiring Supabase schema to unlock saved resumes, jobs, and AI matching.",
    parsingResult: nextResumeBundle.parsingResult,
    profile: buildCompatibilityCandidateProfile(creditedAuth.user),
    recommendedJobs: [],
    resumeHistory: nextResumeBundle.history,
  };
}

export async function getCompatibilityCandidateResume(
  request: NextRequest
): Promise<CandidateResumePayload> {
  const auth = await requireHiringUser(request, "candidate");
  const { auth: creditedAuth, credits } = await getCompatibilityCredits(auth);
  const resumeBundle = buildCompatibilityResumeBundle(creditedAuth.user);

  return {
    credits,
    latestResume: resumeBundle.latestResume,
    model: DEFAULT_RESUME_MODEL,
    parsingResult: resumeBundle.parsingResult,
    recommendedJobs: buildRecommendedJobs(creditedAuth.user),
    resumeHistory: resumeBundle.history,
  };
}

export async function uploadCompatibilityCandidateResume(
  request: NextRequest,
  file: File
): Promise<CandidateResumePayload & { message: string }> {
  const auth = await requireHiringUser(request, "candidate");
  const fileName = cleanText(file.name || "resume.txt", 255) || "resume.txt";
  const extension = fileName.slice(fileName.lastIndexOf(".")).toLowerCase();

  if (!SUPPORTED_RESUME_EXTENSIONS.has(extension)) {
    throw createError(400, "Only PDF, DOCX, and TXT files are supported right now.");
  }

  if (!file.size) {
    throw createError(400, "Please attach a resume file.");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw createError(400, "Please upload a file smaller than 8 MB.");
  }

  const insights = await parseResumeFile(file);
  const currentProfile = buildCompatibilityCandidateProfile(auth.user);
  const timestamp = nowIso();
  const resumeId = `compat-${auth.user.id}-${Date.now()}`;
  const mergedSkills = uniqueValues([
    ...currentProfile.skills,
    ...insights.skills,
  ]).slice(0, 12);
  const headline = currentProfile.headline || cleanText(insights.headline, 120);
  const location = currentProfile.location || cleanText(insights.location, 120);
  const bio = currentProfile.bio || cleanText(insights.summary, 1200);
  const yearsExperience = Math.max(
    currentProfile.yearsExperience,
    parseNumber(insights.yearsExperience, 0)
  );
  const profileCompletion = computeProfileCompletion({
    bio,
    headline,
    latestResumeId: resumeId,
    location,
    name: displayName(auth.user),
    skills: mergedSkills,
    yearsExperience,
  });

  const nextAuth = await persistUserMetadata(auth, {
    [AI_HIRING_PROFILE_KEY]: {
      bio,
      headline,
      location,
      profile_completion: profileCompletion,
      role: auth.role,
      skills: mergedSkills,
      years_experience: yearsExperience,
    },
    [AI_HIRING_RESUME_KEY]: {
      certifications: insights.certifications,
      confidence: insights.confidence,
      education: insights.education,
      experience: insights.experience,
      extracted_text: insights.extractedText,
      file_name: fileName,
      file_size: file.size,
      headline: cleanText(insights.headline, 160),
      id: resumeId,
      location: cleanText(insights.location, 120),
      parsing_status: "completed",
      projects: insights.projects,
      skills: insights.skills,
      suggestions: insights.suggestions,
      summary: insights.summary,
      uploaded_at: timestamp,
      years_experience: insights.yearsExperience,
    },
  });
  const { auth: creditedAuth, credits } = await getCompatibilityCredits(nextAuth);
  const resumeBundle = buildCompatibilityResumeBundle(creditedAuth.user);

  return {
    credits,
    latestResume: resumeBundle.latestResume,
    message:
      "Resume analyzed in compatibility mode. Apply the AI Hiring Supabase schema to save resume history and AI job matches.",
    model: DEFAULT_RESUME_MODEL,
    parsingResult: resumeBundle.parsingResult,
    recommendedJobs: [],
    resumeHistory: resumeBundle.history,
  };
}

export async function getCompatibilityCandidateApplications(
  request: NextRequest
): Promise<CandidateApplicationsPayload> {
  const auth = await requireHiringUser(request, "candidate");
  return {
    applications: listCandidateApplicationsFromStore(auth.user.id),
  };
}

export async function createCompatibilityCandidateApplication(
  request: NextRequest,
  body: Record<string, unknown>
): Promise<
  CandidateApplicationsPayload & {
    application: CompatibilityApplicationRecord;
    message: string;
  }
> {
  const auth = await requireHiringUser(request, "candidate");
  const jobId = cleanText(body.jobId, 120);

  if (!jobId) {
    throw createError(400, "Missing job id.");
  }

  const resumeBundle = buildCompatibilityResumeBundle(auth.user);
  const latestResume = resumeBundle.latestResume;

  if (!latestResume) {
    throw createError(400, "Upload a resume before applying to jobs.");
  }

  const job = getCompatibilityJob(jobId);

  if (!job || job.status !== "active") {
    throw createError(404, "Job not found.");
  }

  const existing = listCandidateApplicationsFromStore(auth.user.id).find(
    (application) => application.job_id === jobId
  );

  if (existing) {
    return {
      application: existing,
      applications: listCandidateApplicationsFromStore(auth.user.id),
      message: "You already applied to this job.",
    };
  }

  const timestamp = nowIso();
  const candidateProfile = buildCompatibilityCandidateProfile(auth.user);
  const application: CompatibilityStoreApplication = {
    applied_at: timestamp,
    candidate_email: cleanText(auth.user.email, 160),
    candidate_headline: candidateProfile.headline,
    candidate_id: auth.user.id,
    candidate_location: candidateProfile.location,
    candidate_name: candidateProfile.name,
    candidate_skills: uniqueValues([
      ...candidateProfile.skills,
      ...readArray<string>(resumeBundle.parsingResult?.skills),
    ]).slice(0, 12),
    candidate_years_experience: candidateProfile.yearsExperience,
    id: `compat-application-${randomUUID().slice(0, 12)}`,
    job_id: jobId,
    resume_id: latestResume.id,
    status: "submitted",
    updated_at: timestamp,
  };
  getCompatibilityStore().applications[application.id] = application;
  const view = buildApplicationView(application, job);

  return {
    application: view,
    applications: listCandidateApplicationsFromStore(auth.user.id),
    message: "Application submitted in compatibility mode.",
  };
}

export async function getCompatibilityRecruiterProfile(
  request: NextRequest
): Promise<RecruiterProfilePayload> {
  const auth = await requireHiringUser(request, "recruiter");
  const { auth: creditedAuth, credits } = await getCompatibilityCredits(auth);

  return {
    credits,
    profile: buildCompatibilityRecruiterProfile(creditedAuth.user, auth.role),
    user: {
      email: cleanText(creditedAuth.user.email, 160),
      name: displayName(creditedAuth.user),
    },
  };
}

export async function getCompatibilityRecruiterJobs(
  request: NextRequest
): Promise<RecruiterJobsPayload> {
  const auth = await requireHiringUser(request, "recruiter");
  const { auth: creditedAuth, credits } = await getCompatibilityCredits(auth);

  return {
    credits,
    jobs: listCompatibilityJobs(creditedAuth.user.id),
  };
}

export async function createCompatibilityRecruiterJob(
  request: NextRequest,
  body: Record<string, unknown>
): Promise<RecruiterJobMutationPayload> {
  const auth = await requireHiringUser(request, "recruiter");
  const payload = parseJobPayload(body);
  const recruiterProfile = buildCompatibilityRecruiterProfile(auth.user, auth.role);

  let creditedAuth = auth;
  let credits = (await getCompatibilityCredits(auth)).credits;
  const spendAmount = payload.status === "active" ? ACTION_COSTS.job_publish : 0;

  if (spendAmount > 0) {
    const spent = await spendCompatibilityCredits(
      auth,
      spendAmount,
      "Publish recruiter job",
      { action: "job_publish" }
    );
    creditedAuth = spent.auth;
    credits = spent.credits;
  } else {
    creditedAuth = (await getCompatibilityCredits(auth)).auth;
  }

  const timestamp = nowIso();
  const jobId = `compat-job-${randomUUID().slice(0, 12)}`;
  const rawJob: CompatibilityStoreJob = {
    category: payload.category,
    company_name:
      recruiterProfile.company_name || displayName(creditedAuth.user) || "Hiring team",
    created_at: timestamp,
    description: payload.description,
    employment_type: payload.employmentType,
    google_search_url: buildGoogleJobSearchUrl(payload.title, payload.location),
    id: jobId,
    linkedin_search_url: buildLinkedInJobSearchUrl(
      payload.title,
      payload.location
    ),
    location: payload.location,
    recruiter_id: creditedAuth.user.id,
    salary_max: payload.salaryMax,
    salary_min: payload.salaryMin,
    skills: buildJobSkills(payload),
    status: payload.status,
    title: payload.title,
    updated_at: timestamp,
  };
  getCompatibilityStore().jobs[jobId] = rawJob;
  const job = buildCompatibilityJob(rawJob, 0);

  return {
    automationUpdatedCount: 0,
    credits,
    job,
    jobs: listCompatibilityJobs(creditedAuth.user.id),
    message:
      payload.status === "active"
        ? `Job published in compatibility mode. ${ACTION_COSTS.job_publish} credits used.`
        : "Job saved as draft in compatibility mode.",
  };
}

export async function listCompatibilityPublicJobs(): Promise<PublicJobsPayload> {
  return {
    jobs: listCompatibilityJobs(undefined, { onlyActive: true }),
  };
}

export async function buildCompatibilityRecruiterDashboardPayload(
  request: NextRequest
): Promise<RecruiterDashboardPayload> {
  const auth = await requireHiringUser(request, "recruiter");
  const { auth: creditedAuth, credits } = await getCompatibilityCredits(auth);
  const dashboard = buildCompatibilityDashboard(creditedAuth.user.id);

  return {
    credits,
    jobs: dashboard.jobs,
    recentJobs: dashboard.recentJobs,
    shortlist: dashboard.shortlist,
    stats: dashboard.stats,
    user: {
      email: cleanText(creditedAuth.user.email, 160),
      name: displayName(creditedAuth.user),
    },
  };
}

export async function refreshCompatibilityAutomation(
  request: NextRequest,
  body: Record<string, unknown> = {}
): Promise<AutomationRefreshPayload> {
  const auth = await requireHiringUser(request);
  const scope = cleanText(body.scope, 40) || "all";
  const jobId = cleanText(body.jobId, 120);

  if (auth.role === "candidate") {
    const spent = await spendCompatibilityCredits(
      auth,
      ACTION_COSTS.candidate_refresh,
      "Refresh candidate AI matches",
      { action: "candidate_refresh" }
    );

    return {
      credits: spent.credits,
      message: "Candidate matches refreshed.",
      updatedCount: 0,
    };
  }

  if (scope === "job" && jobId) {
    const job = getCompatibilityJob(jobId);

    if (!job || job.recruiter_id !== auth.user.id) {
      throw createError(404, "Job not found for this recruiter.");
    }

    const spent = await spendCompatibilityCredits(
      auth,
      ACTION_COSTS.job_refresh,
      "Refresh one job shortlist",
      { action: "job_refresh", jobId }
    );

    return {
      credits: spent.credits,
      message: "Job matches refreshed.",
      updatedCount: 0,
    };
  }

  const spent = await spendCompatibilityCredits(
    auth,
    ACTION_COSTS.recruiter_refresh,
    "Refresh recruiter AI dashboard",
    { action: "recruiter_refresh" }
  );

  return {
    credits: spent.credits,
    message: "Recruiter matches refreshed.",
    updatedCount: 0,
  };
}

export function getCompatibilityAboutProfile(): AboutProfilePayload {
  return {
    profile: PORTFOLIO_PROFILE,
  };
}

export async function createCompatibilityAboutContact(
  request: NextRequest,
  body: Record<string, unknown>
): Promise<AboutContactPayload> {
  const auth = await requireOptionalHiringUser(request);
  const contactRequest = buildCompatibilityContactRequest(body, auth?.user ?? null);
  getCompatibilityStore().contactRequests[contactRequest.id] = contactRequest;

  return {
    contact: PORTFOLIO_PROFILE,
    contactRequest,
    message:
      "Thanks, your message was saved. You can also reach out on WhatsApp for a faster reply.",
  };
}
