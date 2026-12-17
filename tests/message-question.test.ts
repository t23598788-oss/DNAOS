import { describe, expect, it } from "vitest";
import {
  extractAmounts,
  extractReferences,
  interpretMessageQuestion,
  isMessageFollowUp,
  readExpenseEvidence,
} from "@/engines/events/message-question";
import { NO_DATA_SCOPE } from "@/core/authority/data-scope";

describe("interpretMessageQuestion", () => {
  it("แยกคำถามเรื่องการบันทึกค่าใช้จ่ายจากคำถามทั่วไป", () => {
    expect(interpretMessageQuestion("อีเมลการชำระเงินนี้ถูกบันทึกเป็นค่าใช้จ่ายหรือยัง")).toBe("expense-recorded");
    expect(interpretMessageQuestion("แล้วบันทึกเป็นค่าใช้จ่ายหรือยัง")).toBe("expense-recorded");
  });

  it("ไม่จัดว่าเป็นคำถามบันทึกค่าใช้จ่ายเพียงเพราะเอ่ยถึงค่าใช้จ่าย", () => {
    expect(interpretMessageQuestion("อีเมลนี้สรุปเรื่องอะไร")).toBe("summary");
    expect(interpretMessageQuestion("อีเมลนี้เกี่ยวกับค่าใช้จ่ายอะไร")).not.toBe("expense-recorded");
  });

  it("แยกเจตนาผู้ส่ง/การตอบกลับ/ความปลอดภัย", () => {
    expect(interpretMessageQuestion("ใครส่งอีเมลนี้มา")).toBe("sender");
    expect(interpretMessageQuestion("ต้องตอบกลับอีเมลนี้ไหม")).toBe("action");
    expect(interpretMessageQuestion("อีเมลนี้ปลอดภัยไหม มี OTP หรือเปล่า")).toBe("safety");
  });
});

describe("isMessageFollowUp", () => {
  it("รู้จักคำถามต่อเนื่องจากข้อความเดิม", () => {
    expect(isMessageFollowUp("แล้วบันทึกหรือยัง")).toBe(true);
    expect(isMessageFollowUp("ถูกบันทึกเป็นค่าใช้จ่ายหรือยัง")).toBe(true);
    expect(isMessageFollowUp("ช่วยวางแผนงานก่อสร้างเดือนหน้าให้หน่อย")).toBe(false);
  });
});

describe("extractAmounts / extractReferences", () => {
  it("อ่านยอดเงินจากข้อความจริง", () => {
    expect(extractAmounts("ยอดชำระ 1,250.00 บาท ภายใน 14/12/2026")).toEqual([1250]);
    expect(extractAmounts("จำนวนเงิน ฿3,500")).toEqual([3500]);
  });

  it("อ่านเลขอ้างอิงที่ใช้จับคู่รายการ", () => {
    expect(extractReferences("เลขที่ INV-2026-0042")).toContain("INV-2026-0042");
  });
});

describe("readExpenseEvidence — สิทธิ์ของบัญชี", () => {
  it("ปฏิเสธเมื่อไม่มีขอบเขตข้อมูลที่ยืนยันแล้ว", async () => {
    const outcome = await readExpenseEvidence(NO_DATA_SCOPE, { amounts: [1250], references: [] });
    expect(outcome.status).toBe("denied");
  });
});
