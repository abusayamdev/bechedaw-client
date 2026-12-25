import { getAccessToken } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/**
 * Fetch wrapper for Bechedaw's own /api/v1 APIs: attaches the Better
 * Auth JWT as a Bearer token, refreshes it once on 401, and unwraps
 * the standard success envelope. Throws Error(message) on failure so
 * callers can surface the server's user-safe message.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  async function doFetch(token: string | null): Promise<Response> {
    return fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  }

  let response = await doFetch(await getAccessToken());
  if (response.status === 401) {
    response = await doFetch(await getAccessToken(true));
  }

  const body = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: T;
    error?: { message?: string };
  } | null;
  if (!response.ok || !body?.success) {
    throw new Error(body?.error?.message ?? "Request failed. Please try again.");
  }
  return body.data as T;
}
