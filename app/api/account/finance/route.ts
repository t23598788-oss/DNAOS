/**
 * ACCOUNT FINANCE (non-chat surfaceroute, VR-003888) — อ่านสรุปการเงินของ
 * "บัญชีนี้เอง" ผ่าน HTTP ไม่ผ่านช่องสนทนาเท่านั้น.
 *
 * ใช้กลไกเดิมทุกชิ้น ไม่สร้างเครื่องยนต์/สูตร/ตารางใหม่:
 *   - requireAuth(ANY_AUTHENTICATED): ผู้ใช้ทุกบทบาทที่ login แล้ว (ไม่ต้อง Admin)
 *   - verified identity แบบเดียวกับ app/api/account/settings/route.ts
 *     (resolvedBy === "id", canonicalProfileId === auth.id, emailConfirmed)
 *   - resolveSessionDataScope(auth) เดิม: ไม่มี org ที่พิสูจน์ได้ = NO_DATA_SCOPE
 *     (fail-closed) — accountFinanceResult ยังอ่านบริษัทของตัวเองผ่าน
 *     owner axis ใน getVisibleCompanyIds() ได้แม้ scope เป็น account/none
 *   - accountFinanceResult(scope, resolveActorProfileId(auth)) เดิมเป๊ะ:
 *     ปฏิเสธ platform scope, canonical ไม่ตรง scope = denied, ไม่มีบริษัทที่
 *     เห็นได้ = denied ด้วยข้อความซื่อตรง ไม่คืนยอดทั้งระบบ
 *   - buildFinancialStatements เดิมอยู่ข้างใน accountFinanceResult แล้ว
 * ไม่ตกไป FinanceWorkspace/Admin API และไม่รับ id จาก query/body ใด ๆ
 */
import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { ANY_AUTHENTICATED, resolveActorProfileId } from "@/core/auth/session";
import { accountFinanceResult } from "@/app/api/chat/_lib/accountFinance";
import { resolveSessionDataScope } from "@/engines/authority/session-scope";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  const auth = await requireAuth(ANY_AUTHENTICATED);
  if (auth instanceof NextResponse) {
    auth.headers.set("Cache-Control", headers["Cache-Control"]);
    return auth;
  }

  if (
    auth.resolvedBy !== "id" ||
    auth.canonicalProfileId !== auth.id ||
    auth.emailConfirmed !== true
  ) {
    return NextResponse.json(
      { ok: false, error: "IDENTITY_NOT_VERIFIED", code: "ACCESS_DENIED" },
      { status: 403, headers },
    );
  }

  const scope = await resolveSessionDataScope(auth);
  const actorProfileId = resolveActorProfileId(auth);
  const outcome = await accountFinanceResult(scope, actorProfileId);

  if (outcome.kind === "denied") {
    return NextResponse.json(
      {
        ok: false,
        code: outcome.result.code,
        error: outcome.result.message,
        message: outcome.result.message,
        sourceReference: outcome.result.sourceReference,
        scopeMode: scope.mode,
      },
      { status: 403, headers },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      financeSummary: outcome.result,
      scopeMode: scope.mode,
      generatedAt: new Date().toISOString(),
    },
    { headers },
  );
}
