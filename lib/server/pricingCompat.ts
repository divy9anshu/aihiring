import { randomUUID } from "node:crypto";
import type { User } from "@supabase/supabase-js";
import { NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/server/supabase";

const FREE_TRIAL_CREDITS = 100;
const AI_HIRING_WALLET_KEY = "ai_hiring_credit_wallet";
const AI_HIRING_TRANSACTIONS_KEY = "ai_hiring_credit_transactions";
const AI_HIRING_BILLING_ORDERS_KEY = "ai_hiring_billing_orders";
const AI_HIRING_CONSULTATIONS_KEY = "ai_hiring_consultation_requests";

export const ACTION_COSTS = {
  candidate_refresh: 4,
  job_publish: 25,
  job_refresh: 5,
  recruiter_refresh: 8,
  resume_scan: 15,
};

export const PRICING_PLANS = [
  {
    amount: 0,
    credits: 100,
    currency: "INR",
    cta: "Activate trial",
    description: "Test the resume analyzer and AI matching before you pay.",
    features: [
      "100 one-time demo credits",
      "Resume analysis and ML scoring",
      "Candidate and recruiter dashboards",
    ],
    headline: "100 demo credits",
    id: "trial",
    name: "Free Trial",
    recommended: false,
  },
  {
    amount: 99900,
    credits: 500,
    currency: "INR",
    cta: "Buy 500 credits",
    description: "For small hiring teams running weekly resume reviews.",
    features: [
      "500 platform credits",
      "Razorpay checkout",
      "Priority email support",
    ],
    headline: "500 credits",
    id: "growth_500",
    name: "Growth",
    recommended: true,
  },
  {
    amount: 249900,
    credits: 1500,
    currency: "INR",
    cta: "Buy 1500 credits",
    description:
      "For active recruiters posting roles and refreshing shortlists daily.",
    features: [
      "1500 platform credits",
      "Lower cost per analysis",
      "Best for recruiter teams",
    ],
    headline: "1500 credits",
    id: "scale_1500",
    name: "Scale",
    recommended: false,
  },
];

const DEFAULT_ML_METADATA = {
  accuracy: null,
  kaggle_source: "Kaggle Updated Resume Dataset",
  model_version: "resume-ml-v1",
  record_count: null,
  status: "frontend-compatibility",
};

type AuthContext = {
  accessToken: string;
  client: ReturnType<typeof createServerSupabaseClient>;
  user: User;
};

type CompatibilityTransaction = {
  createdAt: string;
  delta: number;
  description: string;
  id: string;
  kind: string;
  metadata: Record<string, unknown>;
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

type CompatibilityBillingOrder = {
  amount: number;
  createdAt: string;
  credits: number;
  currency: string;
  id: string;
  planId: string;
  provider: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  receipt: string;
  status: string;
  updatedAt: string;
  userId: string;
  verifiedAt: string | null;
};

type CompatibilityConsultation = {
  companyName: string;
  createdAt: string;
  email: string;
  id: string;
  message: string;
  name: string;
  sourcePage: string;
  status: string;
  teamSize: string;
  updatedAt: string;
  userId: string;
};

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

function readArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function extractAccessToken(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return authorization.slice("Bearer ".length).trim();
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

async function refreshUser(auth: AuthContext) {
  const {
    data: { user },
    error,
  } = await auth.client.auth.getUser(auth.accessToken);

  if (error || !user) {
    throw new Error("Your session is no longer valid. Please sign in again.");
  }

  return {
    ...auth,
    user,
  };
}

async function persistUserMetadata(
  auth: AuthContext,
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
    throw new Error(errorText || "Unable to update your account metadata.");
  }

  return refreshUser(auth);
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
      typeof payload?.trialClaimedAt === "string" ? payload.trialClaimedAt : timestamp,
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
    .slice(-12);
}

function getBillingOrdersFromUser(user: User) {
  return readArray<CompatibilityBillingOrder>(
    user.user_metadata?.[AI_HIRING_BILLING_ORDERS_KEY]
  )
    .filter((item) => item && typeof item === "object")
    .slice(-20);
}

function getConsultationsFromUser(user: User) {
  return readArray<CompatibilityConsultation>(
    user.user_metadata?.[AI_HIRING_CONSULTATIONS_KEY]
  )
    .filter((item) => item && typeof item === "object")
    .slice(-20);
}

function buildCreditSummary(
  wallet: CompatibilityWallet,
  transactions: CompatibilityTransaction[]
) {
  return {
    balance: wallet.balance,
    recentTransactions: [...transactions]
      .reverse()
      .slice(0, 8)
      .map((item) => ({
        createdAt: item.createdAt,
        delta: item.delta,
        description: item.description,
        id: item.id,
        kind: item.kind,
        metadata: item.metadata,
      })),
    totalPurchased: wallet.totalPurchased,
    totalSpent: wallet.totalSpent,
    trialClaimedAt: wallet.trialClaimedAt,
    trialCredits: wallet.trialCredits,
  };
}

async function ensureWallet(auth: AuthContext) {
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

export async function requireOptionalApiUser(request: NextRequest) {
  const accessToken = extractAccessToken(request);

  if (!accessToken) {
    return null;
  }

  const client = createServerSupabaseClient(accessToken);
  const {
    data: { user },
    error,
  } = await client.auth.getUser(accessToken);

  if (error || !user) {
    throw new Error("Your session is no longer valid. Please sign in again.");
  }

  return {
    accessToken,
    client,
    user,
  };
}

export async function requireApiUserOrThrow(request: NextRequest) {
  const auth = await requireOptionalApiUser(request);

  if (!auth) {
    throw new Error("Please sign in to continue.");
  }

  return auth;
}

export function resolvePlan(planId: unknown) {
  const plan = PRICING_PLANS.find((item) => item.id === planId);

  if (!plan) {
    throw new Error("Unknown pricing plan.");
  }

  return plan;
}

export function serializePlan(plan: (typeof PRICING_PLANS)[number]) {
  return {
    ...plan,
    amountDisplay: plan.amount
      ? `${plan.currency} ${plan.amount / 100}`
      : "Free",
  };
}

export async function buildPricingPayload(request: NextRequest) {
  const auth = await requireOptionalApiUser(request);
  const walletSummary = auth
    ? (() => ensureWallet(auth))()
    : null;

  const ensured = walletSummary ? await walletSummary : null;

  return {
    actionCosts: ACTION_COSTS,
    credits: ensured
      ? buildCreditSummary(ensured.wallet, ensured.transactions)
      : null,
    ml: DEFAULT_ML_METADATA,
    plans: PRICING_PLANS.map(serializePlan),
    razorpayEnabled: Boolean(
      process.env.RAZORPAY_KEY_ID &&
        process.env.RAZORPAY_KEY_SECRET &&
        process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    ),
  };
}

export async function claimCompatibilityTrial(request: NextRequest) {
  const auth = await requireApiUserOrThrow(request);
  const ensured = await ensureWallet(auth);

  return {
    credits: buildCreditSummary(ensured.wallet, ensured.transactions),
    message: ensured.created
      ? "Free 100-credit trial activated."
      : "Free trial already active.",
    wallet: ensured.wallet,
  };
}

export async function getCompatibilityCredits(request: NextRequest) {
  const auth = await requireApiUserOrThrow(request);
  const ensured = await ensureWallet(auth);

  return {
    credits: buildCreditSummary(ensured.wallet, ensured.transactions),
  };
}

export async function createCompatibilityBillingOrder(
  request: NextRequest,
  payload: {
    amount: number;
    credits: number;
    currency: string;
    planId: string;
    razorpayOrderId: string;
    receipt: string;
  }
) {
  const auth = await requireApiUserOrThrow(request);
  const orders = getBillingOrdersFromUser(auth.user);
  const order: CompatibilityBillingOrder = {
    amount: payload.amount,
    createdAt: nowIso(),
    credits: payload.credits,
    currency: payload.currency,
    id: `compat-order-${payload.razorpayOrderId}`,
    planId: payload.planId,
    provider: "razorpay",
    razorpayOrderId: payload.razorpayOrderId,
    razorpayPaymentId: "",
    receipt: payload.receipt,
    status: "created",
    updatedAt: nowIso(),
    userId: auth.user.id,
    verifiedAt: null,
  };

  await persistUserMetadata(auth, {
    [AI_HIRING_BILLING_ORDERS_KEY]: [...orders, order].slice(-20),
  });

  return order;
}

export async function verifyCompatibilityBillingOrder(
  request: NextRequest,
  input: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
  }
) {
  const auth = await requireApiUserOrThrow(request);
  const orders = getBillingOrdersFromUser(auth.user);
  const targetOrder = orders.find(
    (order) => order.razorpayOrderId === input.razorpayOrderId
  );

  if (!targetOrder) {
    throw new Error("Order not found for this user.");
  }

  if (targetOrder.status === "paid") {
    const ensured = await ensureWallet(auth);
    return {
      credits: buildCreditSummary(ensured.wallet, ensured.transactions),
      message: "Payment already verified.",
      order: targetOrder,
    };
  }

  const ensured = await ensureWallet(auth);
  const timestamp = nowIso();
  const updatedOrder = {
    ...targetOrder,
    razorpayPaymentId: input.razorpayPaymentId,
    status: "paid",
    updatedAt: timestamp,
    verifiedAt: timestamp,
  };
  const nextOrders = orders.map((order) =>
    order.razorpayOrderId === input.razorpayOrderId ? updatedOrder : order
  );
  const nextWallet: CompatibilityWallet = {
    ...ensured.wallet,
    balance: ensured.wallet.balance + targetOrder.credits,
    totalPurchased: ensured.wallet.totalPurchased + targetOrder.credits,
    updatedAt: timestamp,
  };
  const nextTransactions = [
    ...ensured.transactions,
    {
      createdAt: timestamp,
      delta: targetOrder.credits,
      description: `Razorpay top-up for ${targetOrder.planId}`,
      id: `compat-credit-${randomUUID().slice(0, 12)}`,
      kind: "purchase",
      metadata: {
        paymentId: input.razorpayPaymentId,
        provider: "razorpay",
      },
    },
  ];
  const nextAuth = await persistUserMetadata(ensured.auth, {
    [AI_HIRING_BILLING_ORDERS_KEY]: nextOrders.slice(-20),
    [AI_HIRING_TRANSACTIONS_KEY]: nextTransactions.slice(-20),
    [AI_HIRING_WALLET_KEY]: nextWallet,
  });

  return {
    credits: buildCreditSummary(nextWallet, nextTransactions),
    message: `Payment verified and ${targetOrder.credits} credits added.`,
    order: updatedOrder,
    user: nextAuth.user,
  };
}

export async function saveCompatibilityConsultation(
  request: NextRequest,
  body: Record<string, unknown>
) {
  const auth = await requireApiUserOrThrow(request);
  const metadata = auth.user.user_metadata ?? {};
  const consultation: CompatibilityConsultation = {
    companyName:
      cleanText(body.companyName, 160) ||
      cleanText(metadata.company_name, 160) ||
      cleanText(metadata.company, 160),
    createdAt: nowIso(),
    email:
      cleanText(body.email, 160) ||
      cleanText(auth.user.email, 160),
    id: `compat-consultation-${randomUUID().slice(0, 12)}`,
    message: cleanText(body.message, 2000),
    name:
      cleanText(body.name, 120) ||
      cleanText(metadata.full_name, 120) ||
      cleanText(metadata.name, 120),
    sourcePage: cleanText(body.sourcePage, 200) || "/pricing",
    status: "pending",
    teamSize: cleanText(body.teamSize, 80),
    updatedAt: nowIso(),
    userId: auth.user.id,
  };

  if (!consultation.name) {
    throw new Error("Name is required.");
  }

  if (!consultation.email.includes("@")) {
    throw new Error("A valid work email is required.");
  }

  const consultations = getConsultationsFromUser(auth.user);
  await persistUserMetadata(auth, {
    [AI_HIRING_CONSULTATIONS_KEY]: [...consultations, consultation].slice(-20),
  });

  return {
    consultation,
    message: "Consultation request received. Our team will contact you soon.",
  };
}
