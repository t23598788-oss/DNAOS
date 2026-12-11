import { describe, expect, it } from "vitest";
import { mapGmailMessageToThread } from "@/app/api/workspace/messages/gmailInboxAdapter";

const MODIFY = "https://www.googleapis.com/auth/gmail.modify";
const LABELS = "https://www.googleapis.com/auth/gmail.labels";
const READONLY = "https://www.googleapis.com/auth/gmail.readonly";

function sampleMsg() {
  return {
    id: "msg-1",
    threadId: "thr-1",
    labelIds: ["INBOX", "UNREAD"],
    payload: {
      mimeType: "multipart/mixed",
      headers: [
        { name: "From", value: "sender@example.com" },
        { name: "Subject", value: "ใบเสนอราคา" },
        { name: "Date", value: "Fri, 12 Dec 2026 09:00:00 +0700" },
      ],
      parts: [
        {
          mimeType: "text/plain",
          body: { data: Buffer.from("สวัสดีครับ ขอใบเสนอราคา", "utf-8").toString("base64url") },
        },
        {
          mimeType: "application/pdf",
          filename: "quote.pdf",
          body: { attachmentId: "att-1", size: 2048 },
        },
      ],
    },
  };
}

describe("mapGmailMessageToThread (DNA-000240)", () => {
  it("carries Gmail thread/message identity, labels, and attachment refs", () => {
    const t = mapGmailMessageToThread(sampleMsg(), "owner@example.com", { granted_scope: `${MODIFY} ${LABELS}` });
    expect(t).not.toBeNull();
    expect(t!.channel).toBe("email");
    expect(t!.id).toBe("gmail:owner@example.com:msg-1");
    expect(t!.gmail).toEqual({
      threadId: "thr-1",
      messageId: "msg-1",
      from: "sender@example.com",
      labelIds: ["INBOX", "UNREAD"],
    });
    expect(t!.messages[0].attachments).toEqual([
      expect.objectContaining({ filename: "quote.pdf", attachmentId: "att-1", mimeType: "application/pdf" }),
    ]);
    expect(t!.messages[0].text).toContain("ใบเสนอราคา");
  });

  it("enables sending only when the owner grant includes send/modify/compose", () => {
    const granted = mapGmailMessageToThread(sampleMsg(), "owner@example.com", { granted_scope: MODIFY })!;
    expect(granted.canSend).toBe(true);
    expect(granted.readOnly).toBe(false);
    expect(granted.sendBlockedReason).toBeNull();

    const readonly = mapGmailMessageToThread(sampleMsg(), "owner@example.com", { granted_scope: READONLY })!;
    expect(readonly.canSend).toBe(false);
    expect(readonly.readOnly).toBe(true);
    expect(readonly.sendBlockedReason).toContain("ยังไม่ได้อนุญาตสิทธิ์ส่ง");

    const unknown = mapGmailMessageToThread(sampleMsg(), "owner@example.com")!;
    expect(unknown.canSend).toBe(false);
    expect(unknown.readOnly).toBe(true);
  });

  it("modifies-only grant does not silently enable label management gating here", () => {
    const t = mapGmailMessageToThread(sampleMsg(), "owner@example.com", { granted_scope: LABELS })!;
    // labels-only is not a send grant: composer stays blocked with the reason.
    expect(t.canSend).toBe(false);
  });
});
