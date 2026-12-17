/** Browser identity probe: opens Chrome, completes a real email OTP login, then probes selected endpoints. */

import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const TIMEOUT = 300000;

async function main() {
  const browser = await chromium.launch({ headless: false, executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });

  console.log("BROWSER_OPENED: please complete real login in the opened browser (email + OTP).");
  console.log("Waiting for authenticated session (up to 5 minutes)...");

  await page.waitForURL((url) => {
    const p = url.pathname;
    return p !== "/login" && (p.startsWith("/workspace") || p.startsWith("/admin") || p.startsWith("/app") || p.startsWith("/user") || p.startsWith("/partner"));
  }, { timeout: TIMEOUT });

  console.log("LOGIN_DETECTED:", page.url());

  const endpoints = [
    ["GET", "/api/workspace/account-data"],
    ["GET", "/api/admin/finance-summary"],
    ["GET", "/api/admin/transactions"],
    ["GET", "/api/admin/pits"],
    ["GET", "/api/admin/users"],
    ["GET", "/api/admin/payables"],
    ["GET", "/api/admin/company-expenses"],
    ["GET", "/api/admin/equipment/maintenance-tickets"],
    ["GET", "/api/admin/documents"],
    ["GET", "/api/admin/debt-trackings"],
  ];

  for (const [method, path] of endpoints) {
    const res = await page.request.fetch(`${BASE}${path}`, { method });
    const text = await res.text();
    console.log(`${res.status()} ${method} ${path} :: ${text.replace(/\s+/g, " ").slice(0, 180)}`);
  }

  // Chat non-direct path
  const chat = await page.request.post(`${BASE}/api/chat`, {
    data: { message: "สรุปสถานะการเงิน" },
  });
  console.log(`${chat.status()} POST /api/chat :: ${(await chat.text()).replace(/\s+/g, " ").slice(0, 180)}`);

  await browser.close();
}

main().catch((e) => {
  console.error("BROWSER_TEST_FAILED:", e.message);
  process.exit(1);
});
