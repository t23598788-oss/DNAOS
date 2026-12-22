import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { ok: false, error: "PROVIDER_RETIRED" },
    { status: 410 }
  );
}
