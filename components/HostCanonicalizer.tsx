"use client"

import { useEffect } from "react"

// SINGLE SESSION: 127.0.0.1 และ localhost เป็นคนละ host → cookie/session ไม่ใช่ตัวเดียวกัน
// จึง canonicalize ไป localhost บน client (middleware ของ Next dev ไม่ยอมให้เปลี่ยน host
// ใน Location header) — dev only, ไม่แตะ auth flow
export default function HostCanonicalizer() {
  useEffect(() => {
    if (typeof window === "undefined") return
    if (window.location.hostname !== "127.0.0.1") return
    const target = `http://localhost${window.location.port ? `:${window.location.port}` : ""}${window.location.pathname}${window.location.search}${window.location.hash}`
    window.location.replace(target)
  }, [])
  return null
}
