import { forbidden, redirect } from "next/navigation";
import { getAuthedUser, ANY_AUTHENTICATED, type AppRole, type AuthedUser } from "./session";

// Page/layout-level guard (Server Components) — same session check as
// requireAuth, but redirects to /login instead of returning JSON. Use in
// app/admin/layout.tsx, app/business/layout.tsx, app/partner/page.tsx,
// app/user/page.tsx so the route itself is denied even if middleware.ts's
// coarse gate is ever bypassed or misconfigured (defense in depth, one real
// source of truth — same getAuthedUser() as the API guard, not a second
// auth implementation).
//
// 2026-12-03 (owner directive): login redirect = "no session" ONLY.
// A signed-in user whose ROLE is not enough must NOT be sent back to /login —
// that dumped real users out of their own account and forced them to sign in
// again for a page they can never open. Role denial is an authorization
// answer, not an authentication one, so it renders 403 (forbidden()) and the
// session stays intact. Same decision for every page/layout, one place.
export async function requireAuthPage(
  nextPath: string,
  allowedRoles: AppRole[] = ANY_AUTHENTICATED
): Promise<AuthedUser> {
  const user = await getAuthedUser();

  if (!user) {
    console.log("[TRACE-AUTH] requireAuthPage REDIRECT (no user)", { nextPath });
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (!allowedRoles.includes(user.role)) {
    console.log("[TRACE-AUTH] requireAuthPage FORBIDDEN (role not allowed)", {
      nextPath,
      role: user.role,
      allowedRoles,
    });
    forbidden();
  }

  console.log("[TRACE-AUTH] requireAuthPage PASS", { nextPath, role: user.role });
  return user;
}
