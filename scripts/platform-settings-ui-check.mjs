/**
 * UI check (review mode, read-only): each platform gear opens a real settings
 * panel with its required fields, and no stored secret value is rendered.
 * No save is performed.
 */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ extraHTTPHeaders: { "x-dnaos-local-ui-review": "1" } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (msg) => {
  // Review mode has no session, so owner-scoped GETs correctly answer 401.
  if (msg.type() === "error" && !msg.text().includes("401")) errors.push(msg.text());
});

await page.goto(`${BASE}/workspace/plugins`, { waitUntil: "networkidle" });

let failures = 0;
const check = (name, ok, detail) => {
  if (ok) console.log(`PASS ${name}`);
  else { failures++; console.error(`FAIL ${name}`, detail ?? ""); }
};

const cases = [
  { platform: "Facebook Page", expect: ["Page ID", "Page Access Token", "App Secret", "Verify Token", "บันทึกการตั้งค่า"] },
  { platform: "TikTok", expect: ["Client Key", "Client Secret", "Access Token", "บันทึกการตั้งค่า"] },
  { platform: "Kob Chat", expect: ["API key", "Webhook secret", "บันทึกการตั้งค่า"] },
  { platform: "LINE", expect: ["Channel secret", "Channel access token", "บันทึกการเชื่อมต่อ"] },
];

for (const { platform, expect } of cases) {
  await page.getByRole("button", { name: `ตั้งค่า ${platform}` }).click();
  const panel = page.getByRole("complementary");
  await panel.waitFor({ state: "visible", timeout: 5000 });
  for (const text of expect) {
    const count = await panel.getByText(text, { exact: false }).count();
    check(`${platform}: shows "${text}"`, count > 0, count);
  }
  const inputs = await panel.locator('input[type="password"]').count();
  check(`${platform}: secret inputs are masked`, platform === "TikTok" ? inputs >= 1 : inputs >= 2, inputs);
  check(`${platform}: shows saved/connected states`, (await panel.getByText("ยังไม่เชื่อมต่อ", { exact: false }).count()) > 0);
  await page.getByRole("button", { name: "ปิดรายละเอียด" }).click();
}

check("no page errors", errors.length === 0, errors.slice(0, 3));

await browser.close();
if (failures > 0) {
  console.error(`\nPlatform settings UI check FAILED (${failures})`);
  process.exit(1);
}
console.log("\nPlatform settings UI check passed.");
