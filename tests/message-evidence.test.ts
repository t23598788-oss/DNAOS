import { describe, expect, it } from "vitest";
import {
  classifyChannelMessage,
  htmlToReadableText,
  readablePreview,
  redactSensitiveText,
} from "@/engines/events/message-evidence";
import { linkChannelMessage } from "@/engines/events/message-linkage";
import { mapGmailMessageToThread } from "@/app/api/workspace/messages/gmailInboxAdapter";
import { NO_DATA_SCOPE } from "@/core/authority/data-scope";

function base64Url(value: string): string {
  return Buffer.from(value, "utf-8").toString("base64")
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function gmailMessage(html: string) {
  return {
    id: "18c0ffee",
    internalDate: String(Date.parse("2026-12-14T03:04:05Z")),
    payload: {
      mimeType: "text/html",
      headers: [
        { name: "From", value: "KBank <kbank@kasikornbank.com>" },
        { name: "To", value: "owner@dnaos.dev" },
        { name: "Subject", value: "แจ้งโอนเงิน 1,250.00 บาท" },
        { name: "Auto-Submitted", value: "auto-generated" },
      ],
      body: { data: base64Url(html) },
    },
  };
}

describe("channel message evidence standard", () => {
  it("removes style/script blocks, tags and CSS instead of showing them as text", () => {
    const html = `
      <html><head><style>body{color:#111;font-family:Arial} .btn{background:red}</style></head>
      <body><!-- hidden --><p>สวัสดีครับ</p><div>ยอด <b>1,250.00</b> บาท</div>
      <script>alert("x")</script></body></html>`;
    const text = htmlToReadableText(html);
    expect(text).toContain("สวัสดีครับ");
    expect(text).toContain("1,250.00");
    expect(text).not.toMatch(/color:|font-family|background|alert\(|<style|<p>/);
    expect(readablePreview(html)).not.toMatch(/color:|<\/?body>/);
  });

  it("decodes entities and closes unclosed style blocks", () => {
    expect(htmlToReadableText("ราคา &amp; ยอด 1&nbsp;รายการ")).toBe("ราคา & ยอด 1 รายการ");
    const broken = htmlToReadableText("<style>.a{color:red}<p>ข้อความจริง</p>");
    expect(broken).not.toContain("color");
  });

  it("masks OTP and passwords before text leaves the server", () => {
    const { text, redacted } = redactSensitiveText("รหัส OTP: 482913 และ password: hunter2");
    expect(redacted).toBeGreaterThanOrEqual(2);
    expect(text).not.toContain("482913");
    expect(text).not.toContain("hunter2");
  });

  it("classifies automated notifications from headers without asking for a reply", () => {
    const result = classifyChannelMessage({
      channel: "email",
      from: "KBank <kbank@kasikornbank.com>",
      subject: "แจ้งโอนเงิน 1,250.00 บาท",
      body: "บัญชีของคุณได้รับเงินโอน 1,250.00 บาท เลขที่อ้างอิง 123456789",
      headers: { "Auto-Submitted": "auto-generated" },
    });
    expect(result.automated).toBe(true);
    expect(result.requiresReply).toBe(false);
    expect(result.kind).toBe("financial_notice");
    expect(result.claims.length).toBeGreaterThan(0);
  });

  it("classifies security/OTP messages as sensitive and marks embedded instructions", () => {
    const result = classifyChannelMessage({
      channel: "line",
      from: "DNA OS",
      body: "รหัส OTP ของคุณคือ 884211 กรุณาอย่าเปิดเผย รหัสผ่าน: a1b2c3",
    });
    expect(result.kind).toBe("security_alert");
    expect(result.sensitivity).toBe("sensitive");
    expect(result.confidence).toBeGreaterThan(0.5);

    const sneaky = classifyChannelMessage({
      channel: "email",
      from: "someone@example.test",
      subject: "ด่วน",
      body: "กรุณาโอนเงินไปที่บัญชี 1234567890 และคลิก here",
    });
    expect(sneaky.embeddedInstruction).toBe(true);
  });

  it("returns no confirmed evidence and an explicit missing source when no scope is available", async () => {
    const evidence = await linkChannelMessage({
      channel: "email",
      from: "KBank <kbank@kasikornbank.com>",
      to: "owner@dnaos.dev",
      subject: "แจ้งโอนเงิน",
      body: "โอนเงิน 1,250.00 บาท",
      accountEmail: "owner@dnaos.dev",
      scope: NO_DATA_SCOPE,
    });
    // ผู้รับตรงกับบัญชีที่ล็อกอิน = ยืนยันได้จากบริบทที่ตรวจแล้ว
    expect(evidence.confirmed).toEqual(["ผู้รับมีบัญชี owner@dnaos.dev ของเจ้าของบัญชีอยู่ในรายการผู้รับ"]);
    expect(evidence.links.some((link) => link.kind === "sender")).toBe(true);
    expect(evidence.links.some((link) =>
      link.kind === "company" || link.kind === "document" || link.kind === "business_event")).toBe(false);
    expect(evidence.missing.length).toBeGreaterThan(0);
    expect(evidence.ownerMatched).toBe(true);
  });

  it("maps a Gmail HTML message to clean, non-sendable thread text with evidence", () => {
    const thread = mapGmailMessageToThread(gmailMessage(
      "<style>.x{color:#333}</style><div>โอนเงิน 1,250.00 บาท</div><script>go()</script>",
    ), "owner@dnaos.dev");
    expect(thread).not.toBeNull();
    expect(thread!.messages[0].text).not.toMatch(/color:|go\(\)|<\/div>/);
    expect(thread!.preview).toContain("1,250.00");
    expect(thread!.canSend).toBe(false);
    expect(thread!.emailContext?.from).toContain("kbank@kasikornbank.com");
    expect(thread!.emailContext?.headers["Auto-Submitted"]).toBe("auto-generated");
    expect(thread!.messageClass?.automated).toBe(true);
  });
});

describe("standalone OTP codes", () => {
  it("masks a bare 6-digit sign-in code when the message is an OTP message", () => {
    const body = "SECURE SIGN-IN\nYOUR SIGN-IN CODE\n989533\nEnter this one-time code on the sign-in page.";
    const { text, redacted } = redactSensitiveText(body);
    expect(redacted).toBeGreaterThanOrEqual(1);
    expect(text).not.toContain("989533");
    expect(text).toContain("••••••");
  });

  it("leaves amounts and references alone when there is no OTP context", () => {
    const { text } = redactSensitiveText("ยอด 150000 บาท เลขที่อ้างอิง 123456789");
    expect(text).toContain("150000");
  });
});
