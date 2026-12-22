/**
 * sim/_owner-session.ts — obtain a REAL Supabase session for the owner's own
 * account without sending email: the service role mints a magic-link token
 * for that account and this process verifies it exactly as /auth/confirm does.
 * The resulting access/refresh tokens are the same ones a clicked email link
 * produces. No password, no fabricated identity, no mailbox.
 *
 * Usage: npx tsx sim/_owner-session.ts [probePath]
 */
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { loadEnv } from "./env";

loadEnv();

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const OWNER_EMAIL = process.env.SIM_OWNER_EMAIL ?? "t23598788@gmail.com";
const BASE = process.env.SIM_BASE_URL ?? "http://localhost:3000";

if (!URL || !SERVICE || !ANON) throw new Error("supabase env missing in .env.local");

export interface OwnerSession {
  userId: string;
  email: string;
  cookie: string;
  accessToken: string;
  refreshToken: string;
}

export async function ownerSession(): Promise<OwnerSession> {
  const admin = createClient(URL, SERVICE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: link, error: linkErr } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: OWNER_EMAIL,
  });
  if (linkErr) throw new Error(`generateLink: ${linkErr.message}`);
  const tokenHash = link.properties?.hashed_token;
  const userId = link.user?.id;
  if (!tokenHash || !userId) throw new Error("generateLink returned no hashed_token");

  const anon = createClient(URL, ANON, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: verified, error: verifyErr } = await anon.auth.verifyOtp({
    token_hash: tokenHash,
    type: "magiclink",
  });
  if (verifyErr || !verified.session) {
    throw new Error(`verifyOtp: ${verifyErr?.message ?? "no session"}`);
  }

  // Serialise the session into the same @supabase/ssr cookies the browser gets.
  const jar = new Map<string, string>();
  const ssr = createServerClient(URL, ANON, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (list) => {
        for (const c of list) jar.set(c.name, c.value);
      },
    },
  });
  await ssr.auth.setSession({
    access_token: verified.session.access_token,
    refresh_token: verified.session.refresh_token,
  });
  if (jar.size === 0) throw new Error("ssr client wrote no cookies");

  return {
    userId,
    email: OWNER_EMAIL,
    cookie: [...jar].map(([n, v]) => `${n}=${v}`).join("; "),
    accessToken: verified.session.access_token,
    refreshToken: verified.session.refresh_token,
  };
}

async function main() {
  const s = await ownerSession();
  console.log(`owner session: ${s.userId} <${s.email}>`);
  console.log(`cookies: ${s.cookie.split("; ").map((c) => c.split("=")[0]).join(", ")}`);
  const path = process.argv[2] ?? "/api/workspace/account-data";
  const res = await fetch(`${BASE}${path}`, { headers: { cookie: s.cookie } });
  const text = await res.text();
  console.log(`${path} -> HTTP ${res.status}`);
  console.log(text.slice(0, 600));
}

if (process.argv[1]?.endsWith("_owner-session.ts")) {
  main().catch((e) => {
    console.error("session probe failed:", e.message);
    process.exit(1);
  });
}
