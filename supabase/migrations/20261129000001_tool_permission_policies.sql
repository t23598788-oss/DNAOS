-- Tool permission policies — สิทธิ์ระดับเครื่องมือ (3 สถานะ) ของ capability actions
--
-- ที่มา: หน้า permissions ของปลั๊กอินต้องเก็บ "อนุญาตเสมอ / ต้องได้รับการอนุมัติ /
-- ถูกบล็อก" ต่อเครื่องมือ. ของเดิมมีเพียง requireConfirm แบบ static ใน
-- plugins/capability-manager.ts (แก้ได้ด้วย deploy เท่านั้น) — ไม่มีที่เก็บ
-- การตัดสินใจของมนุษย์เลย. ตารางนี้คือที่เก็บนั้น โดยไม่แตะ connectors:
--   connectors  = "เชื่อมต่อแล้วหรือยัง / credential"
--   ตารางนี้     = "ให้ AI ใช้เครื่องมือนั้นเมื่อไร"
--
-- tool_id = CapabilityAction ของจริง (เช่น "business.send_email") ไม่ใช่ id ที่
-- คิดขึ้นใหม่ — API ตรวจกับ registry ก่อนเขียนทุกครั้ง.
--
-- RLS: deny-all เหมือน connectors (service role เท่านั้น) เพราะเป็นนโยบายสิทธิ์
-- ไม่ใช่ข้อมูลที่ client อ่านตรงได้.

CREATE TABLE IF NOT EXISTS public.tool_permission_policies (
  tool_id     text         PRIMARY KEY,
  permission  text         NOT NULL CHECK (permission IN ('always_allow', 'requires_approval', 'blocked')),
  updated_by  text,
  updated_at  timestamptz  NOT NULL DEFAULT now()
);

ALTER TABLE public.tool_permission_policies ENABLE ROW LEVEL SECURITY;

-- DROP IF EXISTS เพื่อให้ไฟล์นี้รันซ้ำได้ (sandbox re-apply ผ่าน)
DROP POLICY IF EXISTS "service_role_only" ON public.tool_permission_policies;

CREATE POLICY "service_role_only" ON public.tool_permission_policies
  USING (false);  -- deny all; bypassed by service role
