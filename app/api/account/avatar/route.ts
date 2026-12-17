/**
 * Owner-scoped avatar storage for /account/settings.
 *
 * Reuses the private 'attachments' bucket and the same upload/remove/signedUrl
 * mechanics as app/api/admin/upload/route.ts, but authenticates ANY authenticated
 * user and scopes every object to avatars/{auth_user_id}/... so a user can only
 * touch their own avatar. The admin upload route keeps its ADMIN_TIER gate.
 *
 * POST   /api/account/avatar          — upload an image (multipart "file")
 * GET    /api/account/avatar?path=…   — short-lived signed URL for viewing
 * DELETE /api/account/avatar?path=…   — remove an avatar object
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ANY_AUTHENTICATED } from "@/core/auth/session"
import { supabaseAdmin } from "@/services/supabase/queries"

const BUCKET = "attachments"
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/heic"]

function ownerPrefix(userId: string) {
  return `avatars/${userId}/`
}

function isOwnedPath(userId: string, path: string): boolean {
  return typeof path === "string" && path.startsWith(ownerPrefix(userId)) && !path.includes("..")
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  const formData = await req.formData()
  const file = formData.get("file")
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "ไม่พบไฟล์" }, { status: 400 })
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: `ไฟล์ใหญ่เกินไป (สูงสุด ${MAX_SIZE_BYTES / 1024 / 1024}MB)` }, { status: 400 })
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: `ไม่รองรับไฟล์ประเภท ${file.type}` }, { status: 400 })
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_")
  const path = `${ownerPrefix(auth.id)}${Date.now()}_${safeName}`

  const bytes = await file.arrayBuffer()
  const { error } = await supabaseAdmin().storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: file.type, upsert: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ path, name: file.name, size: file.size, type: file.type })
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  const path = req.nextUrl.searchParams.get("path")
  if (!path) return NextResponse.json({ error: "ต้องระบุ path" }, { status: 400 })
  if (!isOwnedPath(auth.id, path)) {
    return NextResponse.json({ error: "ไม่มีสิทธิ์เข้าถึงไฟล์นี้" }, { status: 403 })
  }

  const { data, error } = await supabaseAdmin().storage
    .from(BUCKET)
    .createSignedUrl(path, 60 * 5) // 5 minutes
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ url: data.signedUrl })
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  const path = req.nextUrl.searchParams.get("path")
  if (!path) return NextResponse.json({ error: "ต้องระบุ path" }, { status: 400 })
  if (!isOwnedPath(auth.id, path)) {
    return NextResponse.json({ error: "ไม่มีสิทธิ์ลบไฟล์นี้" }, { status: 403 })
  }

  const { error } = await supabaseAdmin().storage.from(BUCKET).remove([path])
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}
