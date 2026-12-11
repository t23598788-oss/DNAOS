/**
 * GET/POST /api/workspace/org-context — บริบทองค์กรของ workspace
 *
 * ที่มาของรอยต่อ (2026-11-30): app/workspace/OrgContextProvider.tsx เรียก endpoint นี้
 * ตั้งแต่ STEP 3 แต่ไม่มี route.ts อยู่จริง (ตรวจแล้ว: find app/api -path "*workspace*" = 0)
 * — เป็นท่อที่หน้าบ้านเปิดรอไว้แต่ปลายทางไม่มี. ไฟล์นี้ปิดท่อนั้นโดยไม่สร้างชั้นใหม่:
 *
 *   - คำตัดสิน "cookie นี้ใช้ได้ไหม" = core/auth/orgContext.ts#decideWorkspaceOrg (pure)
 *     และ sanitizeOrgCookie — ตัวเดียวกับที่ tenant tests ใช้ (ไม่ตัดสินซ้ำที่นี่)
 *   - membership + ชื่อองค์กร = services/supabase/tenantAuthority.ts
 *     (fetchOrgMemberships / fetchOrganizationName) ซึ่งอ่าน public.org_members
 *     และ public.organizations ที่มีอยู่จริงใน DB
 *   - session = core/auth/requireAuth.ts (ตัวเดียวกับทุก route)
 *
 * GET   → { memberships: [{organizationId, name, role}], selected }
 *          selected = cookie ที่ยังเป็น membership จริงเท่านั้น ไม่งั้น "" (ORG_REQUIRED)
 *          ไม่มี default tenant — ตาม core/auth/orgContext.ts ("ไม่มี default แบบเดา")
 * POST  → body { organizationId } · ต้องเป็น membership ของผู้ใช้เอง
 *          ผ่านแล้วจึงเขียน cookie dna_org_context (httpOnly) — ไม่มีที่เก็บที่สอง
 *
 * ไม่อ่าน/เขียนข้อมูลธุรกิจใด ๆ: route นี้ตอบเฉพาะ "ผู้ใช้คนนี้อยู่องค์กรไหนได้บ้าง"
 */
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { resolveActorProfileId } from "@/core/auth/session";
import {
  ORG_CONTEXT_COOKIE,
  decideWorkspaceOrg,
  sanitizeOrgCookie,
} from "@/core/auth/orgContext";
import {
  fetchOrgMemberships,
  fetchOrganizationName,
} from "@/services/supabase/tenantAuthority";
import { supabaseAdmin } from "@/services/supabase/queries";

/** 30 วัน — บริบทองค์กรเป็น preference ของผู้ใช้ ไม่ใช่ credential */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

interface MembershipView {
  organizationId: string;
  name: string;
  role: string;
}

/** memberships ของผู้ใช้ + ชื่อองค์กร (อ่านด้วย service client เหมือน tenantAuthority) */
async function loadMemberships(userId: string): Promise<MembershipView[]> {
  const db = supabaseAdmin();
  const memberships = await fetchOrgMemberships(db, userId);
  return Promise.all(
    memberships.map(async (m) => ({
      organizationId: m.organizationId,
      role: String(m.role),
      name: (await fetchOrganizationName(db, m.organizationId)) ?? "",
    })),
  );
}

export async function GET() {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  // P0 IDENTITY: org_members.user_id references profiles.id. Resolving
  // membership by the auth session id would return NOTHING for a human whose
  // session resolved to an existing profile by email (same person, different
  // auth user) — the account would appear to own no organization. Ownership
  // is always read through the canonical profile id.
  const profileId = resolveActorProfileId(auth);
  const memberships = await loadMemberships(profileId);
  const cookieStore = await cookies();
  const cookieOrg = sanitizeOrgCookie(cookieStore.get(ORG_CONTEXT_COOKIE)?.value);
  const decision = decideWorkspaceOrg({ id: profileId }, memberships, cookieOrg);

  console.log("[TRACE-ORG-CONTEXT]", {
    user: profileId,
    sessionAccount: auth.id,
    memberships: memberships.length,
    selected: decision.ok ? decision.organizationId : null,
    code: decision.ok ? "OK" : decision.code,
  });

  return NextResponse.json({
    memberships,
    selected: decision.ok ? decision.organizationId : "",
  });
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const requested = sanitizeOrgCookie(
    (body as { organizationId?: unknown } | null)?.organizationId as string | undefined,
  );
  if (!requested) {
    return NextResponse.json({ error: "ORG_REQUIRED" }, { status: 400 });
  }

  const profileId = resolveActorProfileId(auth);
  const memberships = await loadMemberships(profileId);
  const decision = decideWorkspaceOrg({ id: profileId }, memberships, requested);
  if (!decision.ok) {
    // ORG_NOT_MEMBER = ความพยายามข้ามองค์กร (deny แบบ fail-closed ไม่เขียน cookie)
    console.log("[TRACE-ORG-CONTEXT-DENY]", { user: profileId, requested, code: decision.code });
    return NextResponse.json({ error: decision.code }, { status: 403 });
  }

  const cookieStore = await cookies();
  cookieStore.set(ORG_CONTEXT_COOKIE, decision.organizationId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });

  console.log("[TRACE-ORG-CONTEXT-SET]", {
    user: profileId,
    sessionAccount: auth.id,
    organizationId: decision.organizationId,
  });

  return NextResponse.json({ ok: true, selected: decision.organizationId });
}
