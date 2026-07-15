import { NextRequest, NextResponse } from "next/server";

const BACKEND_ROUTE_PREFIX = "/api/py";
const BACKEND_TIMEOUT_MS = 30000;
const BACKEND_UNAVAILABLE_MESSAGE =
  "Backend service is unavailable. Please wait a moment and try again.";
const BACKEND_MISCONFIGURED_MESSAGE =
  "Backend is not configured for this frontend deployment. Set BACKEND_BASE_URL or NEXT_PUBLIC_BACKEND_BASE_URL for a separate backend, or set BACKEND_USE_SAME_ORIGIN=true when the backend is mounted on the same host.";
const LOCAL_BACKEND_HOSTS = new Set(["127.0.0.1", "0.0.0.0", "::1", "localhost"]);

function resolveConfiguredBackendBaseUrl() {
  return (
    process.env.BACKEND_BASE_URL?.replace(/\/$/, "") ||
    process.env.NEXT_PUBLIC_BACKEND_BASE_URL?.replace(/\/$/, "") ||
    null
  );
}

function shouldUseSameOriginBackend(request: NextRequest) {
  if (process.env.BACKEND_USE_SAME_ORIGIN === "true") {
    return true;
  }

  if (process.env.NODE_ENV === "production") {
    return false;
  }

  return LOCAL_BACKEND_HOSTS.has(request.nextUrl.hostname.toLowerCase());
}

function buildBackendUrl(request: NextRequest, targetPath: string) {
  const configuredBase = resolveConfiguredBackendBaseUrl();
  const path = targetPath.startsWith("/") ? targetPath : `/${targetPath}`;
  const search = request.nextUrl.search ?? "";

  if (configuredBase) {
    return `${configuredBase}${path}${search}`;
  }

  if (shouldUseSameOriginBackend(request)) {
    return new URL(`${BACKEND_ROUTE_PREFIX}${path}${search}`, request.url).toString();
  }

  throw new Error(BACKEND_MISCONFIGURED_MESSAGE);
}

function getBackendFailurePayload(targetPath: string, error: unknown) {
  const isAbortError =
    error instanceof Error && error.name === "AbortError";
  const isConfigurationError =
    error instanceof Error && error.message === BACKEND_MISCONFIGURED_MESSAGE;

  return {
    body: {
      code: isConfigurationError
        ? "BACKEND_MISCONFIGURED"
        : isAbortError
          ? "BACKEND_TIMEOUT"
          : "BACKEND_UNAVAILABLE",
      error: isConfigurationError
        ? BACKEND_MISCONFIGURED_MESSAGE
        : isAbortError
          ? "Backend is taking longer than expected to respond. Please try again."
          : BACKEND_UNAVAILABLE_MESSAGE,
      ...(process.env.NODE_ENV !== "production" && error instanceof Error
        ? { details: error.message }
        : {}),
      path: targetPath,
    },
    status: isAbortError ? 504 : 503,
  };
}

export async function proxyToBackend(
  request: NextRequest,
  targetPath: string
) {
  const headers = new Headers();

  request.headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    if (lowerKey === "connection" || lowerKey === "content-length" || lowerKey === "host") {
      return;
    }

    headers.set(key, value);
  });

  const hasBody = !["GET", "HEAD"].includes(request.method.toUpperCase());
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);
  const init: RequestInit = {
    cache: "no-store",
    headers,
    method: request.method,
    signal: controller.signal,
  };

  if (hasBody) {
    const body = await request.arrayBuffer();
    if (body.byteLength > 0) {
      init.body = body;
    }
  }

  let response: Response;

  try {
    response = await fetch(buildBackendUrl(request, targetPath), init);
  } catch (error) {
    const failure = getBackendFailurePayload(targetPath, error);
    return NextResponse.json(failure.body, { status: failure.status });
  } finally {
    clearTimeout(timeout);
  }

  const responseHeaders = new Headers(response.headers);
  responseHeaders.delete("content-length");
  responseHeaders.delete("transfer-encoding");

  return new NextResponse(response.body, {
    headers: responseHeaders,
    status: response.status,
  });
}
