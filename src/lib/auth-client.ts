import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

/**
 * Better Auth client (separate client/server setup per latest docs:
 * Better Auth must be installed in both projects).
 * baseURL = Express API origin; the httpOnly session cookie minted by
 * /api/auth/* authenticates browser calls, and the JWT plugin mints
 * short-lived Bearer tokens for our own /api/v1 APIs (ADR-003/004).
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  plugins: [jwtClient()],
});

/** Role-based landing page after login / from the Dashboard menu item. */
export function dashboardPathForRole(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard";
}

let cachedToken: { token: string; exp: number } | null = null;

function tokenExpiry(token: string): number {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    ) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp : 0;
  } catch {
    return 0;
  }
}

/**
 * In-memory JWT access token (never persisted to storage — THREAT_MODEL
 * T-03). Re-minted via the session cookie when missing/expired so it
 * survives page reloads without touching localStorage.
 */
export async function getAccessToken(forceRefresh = false): Promise<string | null> {
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!forceRefresh && cachedToken && cachedToken.exp > nowSeconds + 30) {
    return cachedToken.token;
  }
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    cachedToken = null;
    return null;
  }
  cachedToken = { token: data.token, exp: tokenExpiry(data.token) };
  return cachedToken.token;
}
