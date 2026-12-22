/** Workspace recent route (Next.js route handler). */

import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { getRecentAccountDocuments } from "@/services/canonical/document-list";
import { getJobs } from "@/services/supabase/queries";

const RECENT_LIMIT = 5;

export async function GET(request: Request) {
  const account = await requireAuth();
  if (account instanceof NextResponse) return account;

  const kind = new URL(request.url).searchParams.get("kind");
  if (kind !== "jobs" && kind !== "documents") {
    return NextResponse.json({ error: "INVALID_RECENT_KIND" }, { status: 400 });
  }

  try {
    const items = kind === "documents"
      ? await getRecentAccountDocuments(account.id, RECENT_LIMIT)
      : (await getJobs(undefined, { accountId: account.id, limit: RECENT_LIMIT })).map((job) => ({
          id: job.id,
          title: job.project_name,
          status: job.job_status,
          createdAt: job.created_at,
        }));
    return NextResponse.json({ items }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "RECENT_READ_FAILED" }, { status: 503 });
  }
}
