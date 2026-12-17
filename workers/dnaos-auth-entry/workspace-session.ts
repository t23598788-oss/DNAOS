/** Supabase SSR session cookie helpers for the auth-entry worker (createWorkspaceSession). */

import { createServerClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import type { AuthError, User } from "@supabase/supabase-js";

const ACCESS_COOKIE = "__Host-dnaos_access";
const REFRESH_COOKIE = "__Host-dnaos_refresh";

function providerError(error: AuthError | null, status: number, code: string): Response {
  if (error?.status === 429) return json({ error: "RATE_LIMITED" }, 429);
  if (error && (!error.status || error.status >= 500)) return json({ error: "AUTH_PROVIDER_UNAVAILABLE" }, 502);
  return json({ error: code }, status);
}

function json(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
}

export function createWorkspaceSession(request: Request, supabaseUrl: string, supabaseKey: string) {
  const requestCookies = parseCookieHeader(request.headers.get("cookie") ?? "")
    .filter((item): item is { name: string; value: string } => item.value !== undefined);
  const sessionName = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;
  const hasSession = requestCookies.some(({ name }) => name === sessionName || name.startsWith(sessionName + "."));
  const responseHeaders = new Headers();
  const client = createServerClient(supabaseUrl, supabaseKey, {
    cookieOptions: { httpOnly: true, secure: true, sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => requestCookies,
      setAll(cookies, headers) {
        for (const [name, value] of Object.entries(headers ?? {})) responseHeaders.set(name, value);
        for (const { name, value, options } of cookies) {
          responseHeaders.append("set-cookie", serializeCookieHeader(name, value, options));
        }
      },
    },
  });

  function withCookies(response: Response, expireLegacy = false): Response {
    const headers = new Headers(response.headers);
    responseHeaders.forEach((value, name) => {
      if (name !== "set-cookie") headers.set(name, value);
    });
    for (const value of responseHeaders.getSetCookie()) {
      if (response.ok || /;\s*Max-Age=0(?:;|$)/i.test(value)) headers.append("set-cookie", value);
    }
    if (expireLegacy) {
      for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
        headers.append("set-cookie", serializeCookieHeader(name, "", {
          path: "/", sameSite: "lax", secure: true, httpOnly: true, maxAge: 0,
        }));
      }
    }
    return new Response(response.body, { status: response.status, headers });
  }

  function verified(user: User | null): user is User {
    return Boolean(user?.id && user.email_confirmed_at);
  }

  return {
    hasSession,
    async verify(email: string, code: string) {
      const { data, error } = await client.auth.verifyOtp({ email, token: code, type: "email" });
      if (error || !data.session || !verified(data.user)) return providerError(error, 401, "OTP_INVALID");
      return withCookies(json({ status: "success", user_id: data.user.id }), true);
    },
    async read() {
      if (!hasSession) return json({ authenticated: false, error: "SESSION_REQUIRED" }, 401);
      const { data, error } = await client.auth.getUser();
      if (error || !verified(data.user)) return withCookies(providerError(error, 401, "SESSION_INVALID"));
      return withCookies(json({ authenticated: true, user_id: data.user.id }));
    },
    async refresh(legacyRefreshToken: string | null) {
      if (hasSession) return this.read();
      if (!legacyRefreshToken) return json({ error: "SESSION_REQUIRED" }, 401);
      const { data, error } = await client.auth.refreshSession({ refresh_token: legacyRefreshToken });
      if (error || !data.session || !verified(data.user)) {
        return withCookies(providerError(error, 401, "SESSION_INVALID"), !error || Boolean(error.status && error.status < 500 && error.status !== 429));
      }
      return withCookies(json({ status: "success", user_id: data.user.id }), true);
    },
    async logout() {
      const { error } = await client.auth.signOut({ scope: "local" });
      const response = error
        ? providerError(error, 502, "SESSION_REVOCATION_FAILED")
        : new Response(null, { status: 204, headers: { "cache-control": "private, no-store" } });
      return withCookies(response);
    },
  };
}

export type WorkspaceSession = ReturnType<typeof createWorkspaceSession>;
