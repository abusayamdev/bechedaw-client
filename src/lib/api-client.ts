import { getAccessToken } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/**
 * Fetch wrapper for Bechedaw's own /api/v1 APIs: attaches the Better
 * Auth JWT as a Bearer token, refreshes it once on 401, and unwraps
 * the standard success envelope. Throws Error(message) on failure so
 * callers can surface the server's user-safe message.
 */
export interface ApiEnvelope<T> {
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    unreadCount?: number;
  };
}

export async function apiFetchWithMeta<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiEnvelope<T>> {
  const body = await fetchEnvelope(path, init);
  return body as ApiEnvelope<T>;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const body = await fetchEnvelope(path, init);
  return body.data as T;
}

async function fetchEnvelope(path: string, init: RequestInit): Promise<ApiEnvelope<unknown>> {
  async function doFetch(token: string | null): Promise<Response> {
    return fetch(`${API_BASE}/api/v1${path}`, {
      ...init,
      headers: {
        ...(init.body && !(init.body instanceof FormData)
          ? { "content-type": "application/json" }
          : {}),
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
    data?: unknown;
    meta?: ApiEnvelope<unknown>["meta"];
    error?: {
      message?: string;
      details?: { field?: string; message?: string }[];
    };
  } | null;
  if (!response.ok || !body?.success) {
    const fieldMessages = body?.error?.details
      ?.map((d) => d.message)
      .filter(Boolean)
      .join(", ");
    throw new Error(fieldMessages ?? body?.error?.message ?? "Request failed. Please try again.");
  }
  return { data: body.data, meta: body.meta };
}
