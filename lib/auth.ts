import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";
import { getUserRole, type AuthRole } from "./auth/shared";

export {
  dashboardForRole,
  destinationAfterLogin,
  getRequestedRedirect,
  getUserRole,
  normalizeRole,
  safeRedirectPath,
  type AuthRole,
} from "./auth/shared";

function isMissingUsersTable(message?: string | null) {
  return (
    typeof message === "string" &&
    message.toLowerCase().includes("could not find the table 'public.users'")
  );
}

async function withTimeout<T>(
  operation: Promise<T>,
  message: string,
  timeoutMs = 5000
) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      operation,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

export async function saveUserRole(
  email: string,
  role: AuthRole,
  userId?: string
) {
  const { error } = await supabase
    .from("users")
    .upsert(
      {
        id: userId,
        email,
        role,
      },
      { onConflict: "id" }
    );

  if (isMissingUsersTable(error?.message)) {
    return { error: null };
  }

  return { error };
}

export async function assignMissingUserRole(user: User, role: AuthRole) {
  if (!user.email) {
    return { role: null, error: "Missing email" };
  }

  const { error: metaError } = await supabase.auth.updateUser({
    data: {
      ...user.user_metadata,
      role,
    },
  });

  await saveUserRole(user.email, role, user.id);

  if (metaError) {
    return { role: null, error: metaError.message };
  }

  return { role, error: null };
}

export async function requireRole(expectedRole: AuthRole) {
  const {
    data: { session },
  } = await withTimeout(
    supabase.auth.getSession(),
    "Authentication check timed out. Please sign in again."
  );

  const sessionUser = session?.user ?? null;

  if (!sessionUser) {
    throw new Error("Please login first");
  }

  let user = sessionUser;
  let role = getUserRole(sessionUser);

  if (!role) {
    const {
      data: { user: refreshedUser },
    } = await withTimeout(
      supabase.auth.getUser(),
      "Authentication check timed out. Please sign in again."
    );

    user = refreshedUser ?? sessionUser;
    role = getUserRole(user);
  }

  if (role !== expectedRole) {
    throw new Error("Access denied");
  }

  return { user, role };
}
