import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdfkit (แล้ว sharp) ต้อง resolve path ไฟล์ data ของตัวเองจาก node_modules
  // จริง — ถ้าถูก bundle เข้า server chunk, __dirname กลายเป็น /ROOT (turbopack
  // virtual root) แล้ว createPdf ตายด้วย ENOENT Helvetica.afm (พบจริงตอนเปิด
  // document-preview route บน dev) — external ไว้ = เส้นทางที่ renderer เดิมใช้
  // ได้ทั้ง dev และ production build · @fontsource/noto-sans-thai ถูก external
  // ด้วยเหตุผลเดียวกัน: artifact.ts ใช้ require.resolve(subpath) เพื่อป้อน
  // ไฟล์ .woff เข้า pdfkit — ถ้าโดน bundle จะได้ path เสมือน [project]/... ที่
  // เปิดไฟล์จริงไม่ได้ (ENOENT ที่พบจริงตอน dev)
  serverExternalPackages: ["pdfkit", "sharp", "@fontsource/noto-sans-thai"],
  // 2026-12-03 (owner directive): signed-in-but-unauthorized เป็น 403 จริง
  // (app/forbidden.tsx) ไม่ใช่ redirect("/login?error=forbidden") — ต้องเปิด
  // authInterrupts เพื่อให้ forbidden() ใน core/auth/requireAuthPage.ts ทำงาน
  experimental: {
    authInterrupts: true,
  },
  turbopack: {
    root: __dirname,
  },
  // Local login gate (owner, 2026-12-05): Next 16 dev only boots the client
  // bundle for origins it treats as its own. Opening the Local workspace at
  // http://127.0.0.1:3000 served the HTML and every JS chunk (all 200) but the
  // page never hydrated — the login form fell back to a native GET
  // (/login?email=…) so signInWithOtp never ran and no OTP request left the
  // browser. localhost:3000 hydrated and sent the OTP normally. Declaring the
  // loopback names as allowed dev origins restores hydration on both without
  // touching the authentication flow. Dev-only; no effect in production.
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  // Found live 2026-07-31: Vercel rejected api/admin/runtime/document-engine
  // at 3.7GB uncompressed (limit 250MB). Root cause: engines/documents/
  // selfDescription.ts reads registry/*.json via a dynamically-constructed
  // path (join(__dirname, "../.."), then join(ROOT, relPath)) — Next's
  // output file tracer can't statically resolve that, so it fell back to
  // including the whole project root, sweeping in src-tauri/target's 3.1GB
  // of Rust build artifacts (created by `tauri build` the same day) plus
  // node_modules cruft. Excluding the directories no server route ever
  // needs at runtime is the standard fix for this tracer fallback, not a
  // guess — verified these are genuinely unused by any API route.
  outputFileTracingExcludes: {
    "*": [
      "src-tauri/**",
      "backups/**",
      "node_modules/.cache/**",
      "supabase/local-migration/**",
      ".next-tauri-placeholder/**",
    ],
  },
};

export default nextConfig;
