import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { resolveAdminReadScope, denyUnscoped, isOwnerVisible, notFound } from "@/app/api/admin/_lib/read-scope"
import { resolveActorProfileId } from "@/core/auth/session"

import {
  accountOwnsPartner,
  getPartnerById,
  getDocumentsByPartner,
  getBusinessEventsByPartner,
} from "@/services/supabase/queries"
import { buildPartnerTimeline, buildPartnerSummary } from "@/engines/partner/timeline"


export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth()
  if (auth instanceof NextResponse) return auth

  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied

  const { id } = await params
  // Detail scope: accountOwnsPartner (canonical actor, below) is the owner
  // gate for this partner axis; org/account SET filter is getPartners scope.
  void isOwnerVisible(ctx, null)

  try {
    const actorProfileId = resolveActorProfileId(auth)
    if (!actorProfileId || !await accountOwnsPartner(actorProfileId, id)) {
      return notFound()
    }

    const [partner, docs, events] = await Promise.all([
      getPartnerById(id, undefined, actorProfileId),
      getDocumentsByPartner(id, undefined, actorProfileId),
      getBusinessEventsByPartner(id, undefined, actorProfileId),
    ])

    const timeline = buildPartnerTimeline(docs, events)
    const summary = buildPartnerSummary(partner, docs)

    return NextResponse.json({
      summary: {
        id: summary.id,
        name: summary.name,
        partner_type_label: summary.partner_type_label,
        phone: summary.phone,
        document_count: summary.document_count,
        last_activity: summary.last_activity
      },
      timeline
    }, {
      headers: { "Cache-Control": "private, no-store" }
    })
  } catch (e: unknown) {
    return NextResponse.json(
      { error: "โหลดข้อมูลไม่สำเร็จ" },
      { status: 500 }
    )
  }
}
