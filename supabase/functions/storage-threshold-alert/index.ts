// Storage Intelligence — threshold alert relay. Called by
// local-runtime/storage-threshold-watcher.mjs (runs on the dev Mac every 6h)
// when free disk space drops below the 150GB target. This function does the
// one thing it needs to: push a LINE message to the owner. It does NOT scan,
// classify, or move anything — that's engines/storage/engine.ts's job, which
// only runs on the Mac (it needs real filesystem access this Edge Function
// doesn't have).
//
// Sends through the ONE central Edge sender (_shared/line-send.ts) so the
// contact/OA lifecycle gate and outbound evidence apply here too.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendLinePush } from "../_shared/line-send.ts";

Deno.serve(async (req: Request) => {
  const expectedSecret = Deno.env.get("AI_CALLBACK_SECRET");
  const givenSecret = req.headers.get("X-DNA-Internal-Secret");
  if (!expectedSecret || givenSecret !== expectedSecret) {
    return new Response(JSON.stringify({ ok: false, error: "unauthorized" }), { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { freeBytes, thresholdBytes, reclaimableBytes } = body;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  const { data: ownerProfile } = await supabase
    .from("line_profiles").select("line_user_id").eq("role", "owner").limit(1).maybeSingle();
  const ownerId = ownerProfile?.line_user_id ?? null;
  if (!ownerId) {
    return new Response(JSON.stringify({ ok: false, error: "no owner line_profile found" }), { status: 200 });
  }

  const gb = (n: number) => (n / 1e9).toFixed(1);
  const text = `💾 พื้นที่ SSD ต่ำกว่าเป้าหมาย\nว่างอยู่: ${gb(freeBytes)}GB (เป้าหมาย ${gb(thresholdBytes)}GB)\n` +
    (reclaimableBytes != null ? `คืนได้จริง (SAFE): ${gb(reclaimableBytes)}GB — เปิด /admin/storage เพื่อดูรายละเอียด` : `เปิด /admin/storage เพื่อสแกนและดูว่าจะคืนพื้นที่ได้เท่าไร`);

  const sent = await sendLinePush(supabase, {
    to: ownerId,
    messages: [{ type: "text", text }],
    contactUserId: ownerId,
    rawText: text,
    source: "storage-threshold-alert",
  });

  return new Response(JSON.stringify({
    ok: true,
    notified: sent.ok,
    delivery_status: sent.deliveryStatus ?? null,
    external_account_id: sent.externalAccountId ?? null,
  }), { status: 200 });
});
