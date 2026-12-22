/**
 * GET /api/v1/discovery
 *
 * PUBLIC DISCOVERY — ไม่ต้องใช้ token
 * ส่งคืนทะเบียนความสามารถที่จำแนกเป็นสามระดับจากทะเบียนจริงของระบบ
 * (core/public-surface/catalog.ts — ไม่มีข้อมูลที่เขียนขึ้นเอง ไม่มี AI แปลความ)
 *
 * คำสั่งอ่านที่อยู่ในผลลัพธ์นี้เป็น *metadata* เท่านั้น
 * การเรียกใช้จริงต้องผ่าน POST /api/v1/query พร้อม X-DNA-Token
 */

import { NextResponse } from "next/server"
import { buildPublicCatalog } from "@/core/public-surface/catalog"

export async function GET() {
  return NextResponse.json(buildPublicCatalog(), {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    },
  })
}
