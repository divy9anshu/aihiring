import type { User } from "@supabase/supabase-js";

export type AuthRole = "candidate" | "recruiter" | "admin";
type SearchParamReader = {
  get(name: string): string | null;
};

const roles: AuthRole[] = ["candidate", "recruiter", "admin"];

export function normalizeRole(role: unknown): AuthRole | null {
  if (typeof role !== "string") return null;
  return roles.includes(role as AuthRole) ? (role as AuthRole) : null;
}

export function dashboardForRole(role: AuthRole) {
  if (role === "admin") return "/admin-dashboard";
  if (role === "recruiter") return "/recruiter-dashboard";
  return "/candidate-dashboard";
}

export function safeRedirectPath(path?: string | null) {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  return path;
}

export function getRequestedRedirect(
  searchParams?: SearchParamReader | null
) {
  if (!searchParams) return null;
  return safeRedirectPath(
    searchParams.get("redirect") ?? searchParams.get("next")
  );
}

export function destinationAfterLogin(
  role: AuthRole,
  requestedPath?: string | null
) {
  const safePath = safeRedirectPath(requestedPath);

  if (!safePath) return dashboardForRole(role);

  if (safePath.startsWith("/post-job") && role !== "recruiter") {
    return dashboardForRole(role);
  }

  return safePath;
}

export function getUserRole(
  user: Pick<User, "user_metadata"> | null,
  fallback?: AuthRole
) {
  if (!user) return null;
  return normalizeRole(user.user_metadata?.role) ?? fallback ?? null;
}
