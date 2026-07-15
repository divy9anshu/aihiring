import { supabase } from "@/lib/supabaseClient";

type ApiErrorPayload = {
  details?: string;
  error?: string;
  message?: string;
};

function looksLikeHtml(rawText: string) {
  const trimmed = rawText.trim().toLowerCase();
  return trimmed.startsWith("<!doctype") || trimmed.startsWith("<html");
}

export async function apiFetch<T>(
  input: string,
  init: RequestInit = {}
): Promise<T> {
  // 🔐 Get session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // 🧾 Headers
  const headers = new Headers(init.headers);

  if (session?.access_token) {
    headers.set("Authorization", `Bearer ${session.access_token}`);
  }

  if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // ⏱️ Timeout
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  let response: Response;

  try {
    response = await fetch(input, {
      ...init,
      cache: "no-store",
      headers,
      signal: controller.signal,
    });
  } catch (error: unknown) {
    clearTimeout(timeout);

    console.error("❌ Network Error:", error);

    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timeout. Server not responding.");
    }

    throw new Error("Cannot connect to server.");
  }

  clearTimeout(timeout);

  // 📦 Handle empty response (204 or no body)
  if (response.status === 204) {
    return {} as T;
  }

  // 📦 Read response safely
  let payload: ApiErrorPayload | null = null;
  let rawText: string | null = null;
  const contentType = response.headers.get("content-type") ?? "";

  try {
    rawText = await response.text();
    const trimmed = rawText?.trim();

    if (
      trimmed &&
      (contentType.includes("application/json") ||
        trimmed.startsWith("{") ||
        trimmed.startsWith("["))
    ) {
      payload = JSON.parse(rawText);
    }
  } catch {
    console.warn("⚠️ JSON parse failed. Raw response:", rawText);
  }

  // ❌ Error handling
  if (!response.ok) {
    const messageFromPayload =
      (typeof payload?.error === "string" && payload.error) ||
      (typeof payload?.message === "string" && payload.message) ||
      (typeof payload?.details === "string" && payload.details) ||
      null;
    const rawMessage =
      rawText && rawText.trim() !== "" && !looksLikeHtml(rawText)
        ? rawText.trim()
        : null;
    const fallbackMessage =
      response.status === 401
        ? "Unauthorized. Please login again."
        : response.status === 404
          ? "API route not found."
          : response.status === 503
            ? "Backend service is unavailable. Start the backend server and try again."
            : response.status === 504
              ? "Backend request timed out. Please try again."
              : response.status >= 500
                ? "Server error. Please try again later."
                : `Request failed (${response.status})`;
    const errorMessage = messageFromPayload || rawMessage || fallbackMessage;

    console.error(`❌ API Error (${response.status}) on ${input}: ${errorMessage}`);

    throw new Error(errorMessage);
  }

  // ⚠️ Empty success response
  if (!payload) {
    console.warn("⚠️ Empty success response from:", input);
    return {} as T;
  }

  return payload as T;
}
