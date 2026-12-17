/**
 * GET /api/v1/route-map
 *
 * PUBLIC DISCOVERY — ไม่ต้องใช้ token
 * แผนที่เส้นทาง API ที่มีอยู่จริง พร้อมชั้นการเข้าถึงของแต่ละเส้นทาง
 * (รายการเส้นทางมาจาก route handlers ในโค้ด ไม่ได้มาจากคำอธิบายที่เขียนขึ้นเอง)
 */

import { NextResponse } from "next/server"
import { buildRouteMap } from "@/core/public-surface/catalog"

export async function GET() {
  return NextResponse.json(buildRouteMap(), {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    },
  })
}
