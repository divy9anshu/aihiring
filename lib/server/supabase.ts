import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { getUserRole, type AuthRole } from "@/lib/auth/shared";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function isMissingUsersTable(message?: string | null) {
  return (
    typeof message === "string" &&
    message.toLowerCase().includes("could not find the table 'public.users'")
  );
}

function assertEnv(value: string | undefined, name: string) {
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

export function createServerSupabaseClient(accessToken?: string) {
  const url = assertEnv(supabaseUrl, "NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = assertEnv(
    supabaseAnonKey,
    "NEXT_PUBLIC_SUPABASE_ANON_KEY"
  );

  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
    global: accessToken
      ? {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      : undefined,
  });
}

export function createPublicServerSupabaseClient() {
  return createServerSupabaseClient();
}

function extractAccessToken(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return authorization.slice("Bearer ".length).trim();
}

type ApiAuthSuccess = {
  accessToken: string;
  client: SupabaseClient;
  role: AuthRole;
  user: User;
};

type ApiAuthFailure = {
  error: NextResponse;
};

export async function requireApiUser(
  request: NextRequest,
  expectedRole?: AuthRole
): Promise<ApiAuthSuccess | ApiAuthFailure> {
  const accessToken = extractAccessToken(request);

  if (!accessToken) {
    return {
      error: jsonError("Missing access token.", 401),
    };
  }

  const client = createServerSupabaseClient(accessToken);
  const {
    data: { user },
    error,
  } = await client.auth.getUser(accessToken);

  if (error || !user) {
    return {
      error: jsonError(
        "Your session is no longer valid. Please sign in again.",
        401
      ),
    };
  }

  const role = getUserRole(user);

  if (!role) {
    return {
      error: jsonError(
        "Your account role is missing. Please sign in again.",
        403
      ),
    };
  }

  if (expectedRole && role !== expectedRole) {
    return {
      error: jsonError("You do not have access to this resource.", 403),
    };
  }

  return {
    accessToken,
    client,
    role,
    user,
  };
}

export function isApiAuthFailure(
  result: ApiAuthSuccess | ApiAuthFailure
): result is ApiAuthFailure {
  return "error" in result;
}

export async function upsertPublicUser(
  client: SupabaseClient,
  user: User,
  role: AuthRole
) {
  if (!user.email) return;

  const { error } = await client.from("users").upsert(
    {
      avatar_url: user.user_metadata?.avatar_url ?? null,
      email: user.email,
      full_name:
        user.user_metadata?.full_name ??
        user.user_metadata?.name ??
        user.email.split("@")[0],
      id: user.id,
      role,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error && !isMissingUsersTable(error.message)) {
    throw error;
  }
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    details ? { details, error: message } : { error: message },
    { status }
  );
}
