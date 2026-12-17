"use strict";

/* ============================================================
   DNA OS Corporate Portal — READ-ONLY dataset
   Source: docs/audits/dnaos-dev-navigation-registry-2026-12-02.md
   No invented capabilities. No internal infrastructure exposed.
   ============================================================ */

const AUDIENCES = [
  {
    id: "users",
    label: "ผู้ใช้งาน",
    sub: "ธุรกิจ · พนักงาน · ผู้ปฏิบัติการ · ผู้ประกอบการ",
    summary: "คนที่ใช้ผลลัพธ์ของระบบเข้าทำงาน — อยู่ในฐานะผู้ใช้ ไม่ใช่ผู้ตั้งค่าระบบ",
    description: "เว็บไซต์หลักไม่มีหน้าให้ผู้ใช้งานทั่วไปเข้าใช้งานโดยตรง วันนี้มีทางเข้าเพียงหน้าเข้าสู่ระบบและหน้าเอกสารนักพัฒนา — ผู้ใช้จะต้องสมัครและเข้าสู่ระบบก่อนเท่านั้น",
    entries: [
      {label:"เข้าสู่ระบบ DNA OS", href:"https://dnaos.dev/login", kind:"เข้าสู่ระบบ"},
      {label:"ลงหน้าแรก DNA OS", href:"https://dnaos.dev/", kind:"ภาพรวม"}
    ],
    capabilities: [
      "เข้าสู่ระบบด้วยอีเมล · Apple · Google · Facebook · LINE · TikTok หรือรหัสยืนยันผ่านอีเมล",
      "ตั้งโปรไฟล์หลังเข้าสู่ระบบ — เลือกบทบาทตามจริง (คนขับ · เจ้าของธุรกิจ · พนักงาน · ผู้ให้บริการ)",
      "สิทธิ์เข้าถึงข้อมูลและงาน ตามองค์กรที่ได้รับมอบหมาย — ไม่ลบค่าใด ๆ เมื่อเข้าสู่ระบบ"
    ],
    channels: ["บัญชี DNA OS เดียว · สิทธิ์เชื่อมต่อกับองค์กรและบทบาทที่ได้รับมอบหมาย"],
    docs: [
      {label:"บัญชีและ API Token", href:"https://dnaos.dev/developers/authentication", note:"เอกสารนักพัฒนาสำหรับบัญชี"}
    ],
    cooperation: [
      "ยังไม่มีช่องทางขอความร่วมมือเฉพาะสำหรับผู้ใช้งาน/ผู้ประกอบการบนเว็บหลัก — เข้าถึงผ่านบัญชี DNA OS และบทบาทที่ได้รับมอบหมาย"
    ],
    gap: "ยังไม่มีหน้า 'สำหรับผู้ใช้งาน/ลูกค้า' หรือคู่มือช่วยตัวเองสาธารณะบนเว็บหลัก — ผู้ใช้ต้องอาศัยสิ่งที่ระบบเปิดเผยจากหน้าแรกและหน้าคู่มือ"
  },
  {
    id: "developers",
    label: "นักพัฒนา",
    sub: "ทีมเทค · ผู้เชื่อมระบบของตัวเอง",
    summary: "ผู้ที่ต้องการอ่านข้อมูลจาก DNA OS หรือเชื่อมต่อเองผ่าน API",
    description: "เอกสารนักพัฒนาเป็นทางเข้าที่แท้จริงสำหรับนักพัฒนา — มี API spec ภาพรวม การยืนยันตัวตน และคู่มือเรียกคำสั่งอ่าน รวมถึง catalog คำสั่ง 90 คำสั่ง",
    entries: [
      {label:"ภาพรวมนักพัฒนา", href:"https://dnaos.dev/developers", kind:"เอกสาร"},
      {label:"เริ่มใช้งาน API", href:"https://dnaos.dev/developers/quickstart", kind:"เอกสาร"},
      {label:"บัญชีและ API Token", href:"https://dnaos.dev/developers/authentication", kind:"เอกสาร"},
      {label:"รายการคำสั่ง (90 คำสั่ง)", href:"https://dnaos.dev/developers/api/spec", kind:"เอกสาร"},
      {label:"เรียกคำสั่งอ่าน", href:"https://dnaos.dev/developers/api/query", kind:"เอกสาร"},
      {label:"สถานะและข้อผิดพลาด", href:"https://dnaos.dev/developers/errors", kind:"เอกสาร"}
    ],
    capabilities: [
      "อ่านเอกสารนักพัฒนาโดยไม่ต้องเข้าสู่ระบบ — ภาพรวม · Authentication · API spec · Query · Errors",
      "สร้างบัญชี DNA OS และรับ API Token สำหรับเรียกคำสั่ง",
      "เรียกคำสั่งอ่าน POST /api/v1/query ด้วยบัญชีที่มีสิทธิ์และขอบเขตองค์กร"
    ],
    channels: ["เอกสารนักพัฒนาสาธารณะพร้อม catalog คำสั่ง 90 รายการ"],
    docs: [
      {label:"ภาพรวมนักพัฒนา", href:"https://dnaos.dev/developers"},
      {label:"บัญชีและ API Token", href:"https://dnaos.dev/developers/authentication"},
      {label:"รายการคำสั่ง API", href:"https://dnaos.dev/developers/api/spec"}
    ],
    cooperation: [
      "ยังไม่มีช่องทางขอความร่วมมือเฉพาะสำหรับนักพัฒนาบนเว็บหลัก — การเชื่อมต่อผ่านเอกสารนักพัฒนาและ API Token"
    ],
    gap: "ยังไม่มีหน้า 'เริ่มใช้งานสำหรับนักพัฒนาใหม่' นอกหน้าเอกสารที่มีอยู่ — ไม่สร้างหน้าใหม่ในรอบนี้"
  },
  {
    id: "providers",
    label: "ผู้ให้บริการเทคโนโลยี",
    sub: "ทีมที่นำบริการมาเชื่อมต่อกับ DNA OS",
    summary: "ผู้ที่ต้องการทราบวิธีตั้งค่าบริการของตัวเองให้ DNA OS โทรไปได้",
    description: "มีคู่มือเชื่อมต่อตามหน้าที่ ไม่ใช่ตามชื่อบริการ — แต่ละหน้าแสดงขั้นตอนตั้งค่าและเอกสารผู้ให้บริการจริงเมื่อมี",
    entries: [
      {label:"สารบัญคู่มือเชื่อมต่อ", href:"https://dnaos.dev/developers/integrations", kind:"เอกสาร"},
      {label:"ภาพรวมนักพัฒนา", href:"https://dnaos.dev/developers", kind:"เอกสาร"}
    ],
    capabilities: [
      "คู่มือเชื่อมต่อ 32 รายการใน 9 หมวด — รวมถึงบริการสื่อสาร อีเมล แมป และโครงสร้างพื้นฐาน",
      "บางหน้ามีเอกสารผู้ให้บริการจริงพร้อมขั้นตอนและ URL เชื่อมต่อ"
    ],
    channels: ["สารบัญคู่มือเชื่อมต่อ 32 รายการ"],
    docs: [
      {label:"สารบัญคู่มือเชื่อมต่อ", href:"https://dnaos.dev/developers/integrations"}
    ],
    cooperation: [
      "ยังไม่มีช่องทางขอความร่วมมือเฉพาะสำหรับผู้ให้บริการเทคโนโลยีบนเว็บหลัก — ติดต่อผ่านสารบัญคู่มือเชื่อมต่อ"
    ],
    gap: "ยังไม่มีหน้า 'ลงโฆษณาเป็นผู้ให้บริการ' หรือหน้าประเภทสำหรับผู้ให้บริการ — อยู่ในหมวดตัดสินใจ"
  },
  {
    id: "infra",
    label: "โครงสร้างพื้นฐาน",
    sub: "ทีมที่ดูแลระบบเบื้องหลังและบริการ",
    summary: "ผู้ที่ต้องรู้ว่าระบบทำงานกับบริการภายนอกอย่างไร",
    description: "โครงสร้างพื้นฐานไม่ถูกเปิดเผยในพอร์ทัลนี้ — มีเพียงคู่มือที่เกี่ยวข้องกับการเชื่อมต่อและการใช้งานบนเว็บหลัก",
    entries: [
      {label:"ภาพรวมนักพัฒนา", href:"https://dnaos.dev/developers", kind:"เอกสาร"},
      {label:"สารบัญคู่มือเชื่อมต่อ", href:"https://dnaos.dev/developers/integrations", kind:"เอกสาร"}
    ],
    capabilities: [
      "คู่มือเชื่อมต่อครอบคลุมบริการขาเข้าและขาออกที่เว็บหลักประกาศ",
      "ไม่เปิดเผยรายละเอียดโครงสร้างพื้นฐานภายใน"
    ],
    channels: ["เอกสารนักพัฒนาสาธารณะ + คู่มือเชื่อมต่อ"],
    docs: [
      {label:"สารบัญคู่มือเชื่อมต่อ", href:"https://dnaos.dev/developers/integrations"}
    ],
    cooperation: [
      "ยังไม่มีช่องทางขอความร่วมมือเฉพาะสำหรับทีมโครงสร้างพื้นฐานบนเว็บหลัก — ติดต่อผ่านเอกสารนักพัฒนา"
    ],
    gap: "ยังไม่มีหน้า 'โครงสร้างพื้นฐาน' แยกต่างหากบนเว็บหลัก — ไม่สร้างหน้าใหม่ในรอบนี้"
  },
  {
    id: "partners",
    label: "พันธมิตร",
    sub: "ภาครัฐ · เอกชน · องค์กรที่เชื่อมโยงธุรกิจ",
    summary: "ผู้ที่ต้องเข้าถึงเฉพาะสิ่งที่ระบบเปิดให้พันธมิตรเห็น",
    description: "ยังไม่มีหน้าพันธมิตรเฉพาะบนเว็บหลัก — การเข้าถึงต้องผ่านบัญชีและบทบาทที่ได้รับมอบหมายเท่านั้น",
    entries: [
      {label:"เข้าสู่ระบบ DNA OS", href:"https://dnaos.dev/login", kind:"เข้าสู่ระบบ"},
      {label:"หน้าแรก DNA OS", href:"https://dnaos.dev/", kind:"ภาพรวม"}
    ],
    capabilities: [
      "เข้าถึงผ่านบัญชี DNA OS พร้อมบทบาทที่ได้รับมอบหมาย — ไม่มีหน้าพันธมิตรแยกต่างหาก",
      "ดูเนื้อหาสาธารณะเดียวกับผู้ใช้งานหลังจากเข้าสู่ระบบ"
    ],
    channels: ["บัญชี DNA OS + สิทธิ์ตามองค์กร"],
    docs: [
      {label:"บัญชีและ API Token", href:"https://dnaos.dev/developers/authentication"}
    ],
    cooperation: [
      "ยังไม่มีช่องทางขอความร่วมมือเฉพาะสำหรับพันธมิตรบนเว็บหลัก — เข้าถึงผ่านบัญชี DNA OS และบทบาทที่ได้รับมอบหมาย"
    ],
    gap: "ยังไม่มีหน้า 'สำหรับพันธมิตร' บนเว็บหลัก — ไม่สร้างความสามารถสมมติในรอบนี้"
  },
  {
    id: "investors",
    label: "นักลงทุน",
    sub: "ผู้ประเมินธุรกิจ · ผู้สนับสนุน · สปอนเซอร์",
    summary: "ผู้ที่ต้องการดูข้อมูลสาธารณะสำหรับการประเมิน",
    description: "ยังไม่มีหน้าผู้ลงโฆษณา/นักลงทุนเฉพาะบนเว็บหลัก — การเข้าถึงจำกัดอยู่ที่เนื้อหาสาธารณะและบัญชีที่มีสิทธิ์",
    entries: [
      {label:"หน้าแรก DNA OS", href:"https://dnaos.dev/", kind:"ภาพรวม"},
      {label:"เข้าสู่ระบบ DNA OS", href:"https://dnaos.dev/login", kind:"เข้าสู่ระบบ"}
    ],
    capabilities: [
      "ดูเนื้อหาสาธารณะจากหน้าแรกและหน้าเอกสาร — ไม่มีหน้าผู้ลงทุนแยกต่างหาก",
      "เข้าถึงข้อมูลเพิ่มเติมได้ก็ต่อเมื่อมีบัญชีและบทบาทที่ได้รับมอบหมาย"
    ],
    channels: ["หน้าแรก + เอกสารนักพัฒนาสาธารณะ"],
    docs: [
      {label:"ภาพรวมนักพัฒนา", href:"https://dnaos.dev/developers"}
    ],
    cooperation: [
      "ยังไม่มีช่องทางขอความร่วมมือเฉพาะสำหรับนักลงทุน/ผู้สนับสนุนบนเว็บหลัก — ติดต่อผ่านเนื้อหาสาธารณะ"
    ],
    gap: "ยังไม่มีหน้า 'สำหรับนักลงทุน' บนเว็บหลัก — ไม่สร้างหน้าใหม่ในรอบนี้"
  },
  {
    id: "education",
    label: "การศึกษาและวิจัย",
    sub: "สถาบันการศึกษา · หน่วยงานวิจัย",
    summary: "ผู้ที่ต้องการเข้าถึงข้อมูลสาธารณะสำหรับการศึกษา วิจัย และความร่วมมือ",
    description: "ยังไม่มีหน้าสำหรับสถาบันการศึกษาและหน่วยงานวิจัยเฉพาะบนเว็บหลัก — การเข้าถึงจำกัดอยู่ที่เนื้อหาสาธารณะและบัญชีที่มีสิทธิ์",
    entries: [
      {label:"หน้าแรก DNA OS", href:"https://dnaos.dev/", kind:"ภาพรวม"},
      {label:"เข้าสู่ระบบ DNA OS", href:"https://dnaos.dev/login", kind:"เข้าสู่ระบบ"}
    ],
    capabilities: [
      "ดูเนื้อหาสาธารณะจากหน้าแรกและหน้าเอกสาร — ไม่มีหน้าเฉพาะสำหรับสถาบันการศึกษา/หน่วยงานวิจัย",
      "เข้าถึงข้อมูลเพิ่มเติมได้ก็ต่อเมื่อมีบัญชีและบทบาทที่ได้รับมอบหมาย"
    ],
    channels: ["หน้าแรก + เอกสารนักพัฒนาสาธารณะ"],
    docs: [
      {label:"ภาพรวมนักพัฒนา", href:"https://dnaos.dev/developers"}
    ],
    cooperation: [
      "ยังไม่มีช่องทางขอความร่วมมือเฉพาะสำหรับสถาบันการศึกษา/หน่วยงานวิจัยบนเว็บหลัก — ต้องผ่านบัญชีและบทบาทที่ได้รับมอบหมาย"
    ],
    gap: "ยังไม่มีหน้า 'สำหรับการศึกษาและวิจัย' บนเว็บหลัก — ไม่สร้างหน้าใหม่ในรอบนี้"
  }
];

/* ============================================================
   Icons (SVG inline) — one per audience
   Standard paths sourced from audited public assets only.
   No random path invented here.
   ============================================================ */
const ICON_SVGS = {
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14c1.66 0 3-1.33 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.67 1.34 3 3 3z"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  plug: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="3"/></svg>`,
  server: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21v-6"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  megaphone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11v4a4 4 0 1 0 4 0v-4"/><path d="m16 11 4 4M21 12v4a4 4 0 0 1-4 4h-4"/></svg>`
};

/* ============================================================
   Audience -> icon key map (used by app.js render)
   ============================================================ */
const AUDIENCE_ICON_KEYS = {
  users: "user",
  developers: "code",
  providers: "plug",
  infra: "server",
  partners: "link",
  investors: "search",
  education: "search"
};

/* ============================================================
   Service catalog groups (9 groups / 32 items) — from audit §5
   No invented services, no invented links.
   ============================================================ */
const GROUPS = [
  {
    key: "dnaos",
    title: "ความสามารถของ DNA OS",
    note: "หน้าแพลตฟอร์ม: ความสามารถ / วิธีทำงาน / เชื่อมต่อและใช้ Token",
    icon: "server",
    items: [
      { id:"dna-os", label:"DNA OS", desc:"เรียกใช้ความสามารถ ERP เอกสาร และงานจ่ายเงินจากระบบเดียว", url:"/developers/integrations/dna-os", doc:null, audiences:["users","developers","providers","infra","partners","investors","advertisers"] }
    ]
  },
  {
    key: "ai",
    title: "AI / LLM (ผู้ให้บริการขาออก)",
    note: "outbound connector — ใช้สิทธิ์ที่องค์กรอนุมัติ ไม่ใช่บัญชี AI ส่วนตัวของผู้ซื้อ",
    icon: "code",
    items: [
      { id:"openai-api", label:"OpenAI API", desc:"เชื่อมต่อขาออกจาก DNA OS ไปยัง OpenAI API; แยกจากบัญชี ChatGPT ของผู้ซื้อ", url:"/developers/integrations/openai-api", doc:{label:"เอกสาร OpenAI Platform", href:"https://platform.openai.com/docs/"}, audiences:["developers","providers","infra"] },
      { id:"anthropic-api", label:"Anthropic API", desc:"เชื่อมต่อขาออกด้วยสิทธิ์ที่องค์กรอนุมัติ; ไม่ใช่การเชื่อมบัญชี AI ของผู้ซื้อ", url:"/developers/integrations/anthropic-api", doc:{label:"เอกสาร Anthropic API", href:"https://docs.anthropic.com/en/api/getting-started"}, audiences:["developers","providers","infra"] },
      { id:"google-gemini-api", label:"Google Gemini API", desc:"เชื่อมต่อขาออก; แยกจาก Google Sign-in และจาก AI ภายนอกที่เรียก DNA OS API", url:"/developers/integrations/google-gemini-api", doc:{label:"เอกสาร Gemini API", href:"https://ai.google.dev/gemini-api/docs"}, audiences:["developers","providers","infra"] }
    ]
  },
  {
    key: "compute",
    title: "ผู้ให้บริการโครงสร้างพื้นฐานการประมวลผล",
    note: "ชั้นประมวลผลเป้าหมาย (adapter / ตัวควบคุม Pod)",
    icon: "server",
    items: [
      { id:"digitalocean", label:"DigitalOcean", desc:"ชั้นประมวลผลเป้าหมาย; มี AI Inference adapter ใน Worker/IDE แต่ยังไม่ใช่เส้นทางหลักของ AI Gateway", url:"/developers/integrations/digitalocean-runtime", doc:{label:"เอกสาร DigitalOcean", href:"https://docs.digitalocean.com/"}, audiences:["developers","providers","infra"] },
      { id:"runpod", label:"RunPod", desc:"ตัวควบคุม Pod เริ่ม/หยุด/อ่านสถานะ GPU; ยังไม่ต่อกับตัวเฝ้างาน AI หลัก", url:"/developers/integrations/runpod", doc:{label:"เอกสาร RunPod", href:"https://docs.runpod.io/"}, audiences:["developers","providers","infra"] }
    ]
  },
  {
    key: "channels",
    title: "แพลตฟอร์มสื่อสารและแจ้งเตือน",
    note: "ช่องทางขาเข้า/ขาออกระดับระบบ — 4 จาก 5 รายการมีเอกสารผู้ให้บริการ",
    icon: "link",
    items: [
      { id:"line", label:"LINE Official Account", desc:"ตั้งค่า Webhook URL, Channel Secret, Channel access token แยกตามบัญชี", url:"/developers/integrations/line", doc:{label:"เอกสาร LINE Developers", href:"https://developers.line.biz/en/docs/"}, audiences:["users","developers","providers"] },
      { id:"gmail", label:"Gmail · บัญชีระบบ", desc:"บัญชีกลางของ DNA OS สำหรับงานอีเมลภายใน; ผู้ใช้ไม่ต้องเชื่อม Gmail ส่วนตัว", url:"/developers/integrations/gmail", doc:{label:"เอกสาร Gmail API", href:"https://developers.google.com/gmail/api"}, audiences:["users","developers","providers"] },
      { id:"openclaw", label:"OpenClaw + Pinto", desc:"bridge ช่องทางมือถือระดับระบบ; ยังไม่ใช่การเชื่อมบัญชีส่วนตัว", url:"/developers/integrations/openclaw", doc:{label:"เอกสาร OpenClaw", href:"https://github.com/openclaw/openclaw"}, audiences:["users","developers"] },
      { id:"facebook-messenger", label:"Facebook Pages · Messenger", desc:"รับ webhook เพจ ตรวจลายเซ็น ส่งเข้า Integration Gateway แบบ Observe; การผูกเพจรายบัญชี/ส่งข้อความยังเป็นขั้นถัดไป", url:"/developers/integrations/facebook-messenger", doc:{label:"เอกสาร Webhooks for Pages", href:"https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-pages"}, audiences:["users","developers","providers"] },
      { id:"kodchat", label:"Kob Chat", desc:"มี adapter + webhook ระดับระบบ; ยังไม่รองรับบัญชีผู้ขายรายคน", url:"/developers/integrations/kodchat", doc:null, audiences:["users","developers"] }
    ]
  },
  {
    key: "web",
    title: "เว็บไซต์และแพลตฟอร์มออนไลน์",
    note: "หมวดเดิมของเว็บ — ธรรมชาติไม่ตรงกัน (Maps = platform API, Supabase = infra/auth)",
    icon: "search",
    items: [
      { id:"google-maps", label:"Google Maps Platform", desc:"มีค้นหาสถานที่/ระยะทางในระบบ; ยังไม่รองรับ credential แยกตามผู้ใช้", url:"/developers/integrations/google-maps", doc:{label:"เอกสาร Google Maps Platform", href:"https://developers.google.com/maps/documentation"}, audiences:["users","developers","providers"] },
      { id:"supabase", label:"Supabase", desc:"ฐานข้อมูลและยืนยันตัวตนของระบบ; ไม่เปิดให้ผู้ใช้เชื่อมโปรเจกต์ส่วนตัว", url:"/developers/integrations/supabase", doc:{label:"เอกสาร Supabase", href:"https://supabase.com/docs"}, audiences:["developers","providers","infra"] }
    ]
  },
  {
    key: "cloud",
    title: "คลาวด์และโครงสร้างพื้นฐาน",
    note: "adapter / MCP ระดับระบบ",
    icon: "plug",
    items: [
      { id:"cloudflare-mcp", label:"Cloudflare Workers Bindings MCP", desc:"ปลั๊กอิน MCP สำหรับเครื่องมือ Workers และ resource bindings", url:"/developers/integrations/cloudflare-workers-bindings-mcp", doc:{label:"เอกสาร Cloudflare MCP", href:"https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/"}, audiences:["developers","providers","infra"] },
      { id:"vercel", label:"Vercel", desc:"adapter สถานะ/deployment ฝั่งระบบ; ยังไม่แยกการอนุญาตตามผู้ใช้", url:"/developers/integrations/vercel", doc:{label:"เอกสาร Vercel", href:"https://vercel.com/docs"}, audiences:["developers","providers","infra"] }
    ]
  },
  {
    key: "devtools",
    title: "เครื่องมือนักพัฒนาและโปรโตคอล",
    note: "3 จาก 4 รายการมีเอกสารภายนอก (Meta MCP ไม่มี)",
    icon: "code",
    items: [
      { id:"github", label:"GitHub", desc:"เชื่อมบัญชีผู้ใช้ผ่าน OAuth; token เก็บแยกบัญชีหลังบ้าน", url:"/developers/integrations/github", doc:{label:"เอกสาร GitHub OAuth Apps", href:"https://docs.github.com/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps"}, audiences:["developers","providers","infra"] },
      { id:"mcp-protocol", label:"MCP servers", desc:"MCP เป็นมาตรฐาน ไม่ใช่ผู้ให้บริการรายเดียว; แต่ละ server ต้องตรวจ OAuth/สิทธิ์แยก", url:"/developers/integrations/mcp-protocol", doc:{label:"เอกสาร Model Context Protocol", href:"https://modelcontextprotocol.io/"}, audiences:["developers","providers","infra"] },
      { id:"sip", label:"SIP services", desc:"มาตรฐานสื่อสาร ไม่ใช่ผู้ให้บริการ; ยังไม่พบ connector สำหรับบัญชีผู้ใช้", url:"/developers/integrations/sip", doc:{label:"มาตรฐาน RFC 3261", href:"https://www.rfc-editor.org/rfc/rfc3261"}, audiences:["developers","infra"] },
      { id:"meta-mcp", label:"Meta MCP", desc:"เครื่องมือจัดการ Meta App/Webhook จาก MCP client ของผู้ดูแล", url:"/developers/integrations/meta-mcp", doc:null, audiences:["developers","providers"] }
    ]
  },
  {
    key: "registry",
    title: "ทะเบียน ภาษี และรอบซ่อมบำรุง",
    note: "ข้อมูลระบบ — หน้าในเว็บมีหัวข้อ \"สิ่งที่มีในระบบตอนนี้\" แทนเอกสารภายนอก",
    icon: "search",
    items: [
      { id:"fleet-gps", label:"ทะเบียน ภาษี และรอบซ่อมบำรุงรถ", desc:"ผูกข้อมูลรถกับเอกสารทะเบียน รอบต่อภาษี และประวัติเข้ารับบริการ", url:"/developers/integrations/fleet-gps", doc:null, audiences:["users","partners"] },
      { id:"equipment-gps", label:"ทะเบียนและรอบซ่อมบำรุงเครื่องจักร", desc:"ผูกข้อมูลเครื่องจักรกับเอกสาร ประวัติงานซ่อม และรอบบริการตามชั่วโมงเครื่อง", url:"/developers/integrations/equipment-gps", doc:null, audiences:["users","partners"] }
    ]
  }
];

/* ============================================================
   Page inventory (41 pages), grouped by function — from audit
   ============================================================ */
const PAGE_ROWS = [
  {
    cat:"การเข้าสู่ระบบและทางเข้า",
    pages:["`/login` — Sign in to DNA OS (Apple · Google · Facebook · LINE · TikTok · Email OTP + ตั้งโปรไฟล์)","ไม่มีหน้าหลักผู้ใช้ทั่วไปบนเว็บหลัก"],
    links:["https://dnaos.dev/login"],
    note:"ไม่มีหน้าผู้ใช้ทั่วไปบนเว็บหลัก"
  },
  {
    cat:"เอกสารนักพัฒนา",
    pages:["ดู 7 หน้าเอกสารนักพัฒนาทั้งหมดในหน้ารายการบริการ"],
    links:["https://dnaos.dev/developers"],
    note:"เอกสารอ่านได้โดยไม่ล็อกอิน"
  },
  {
    cat:"คู่มือเชื่อมต่อ",
    pages:["`/developers/integrations` — สารบัญคู่มือ","LINE / Gmail / OpenClaw / Facebook / Kob Chat / DigitalOcean / RunPod / Cloudflare MCP / Vercel / Google Maps / Supabase / GitHub / MCP servers / SIP / Meta MCP / Fleet GPS / Equipment GPS / DNA OS"],
    links:["https://dnaos.dev/developers/integrations"],
    note:"ทุกรายการเป็นหน้าแยกบนเว็บ พร้อมขั้นตอนและเอกสารผู้ให้บริการ"
  },
  {
    cat:"หน้าแรก (single page)",
    pages:["เผยแพร่ Business domains · Systems · How it works (4 anchor ภายใน #top, #domains, #system-map, #rules)"],
    links:["https://dnaos.dev/"],
    note:"ไม่มีลิงก์ใหม่จากหน้าแรกไปยังหน้าอื่นนอกจาก login และหน้าคู่มือ"
  }
];

/* ============================================================
   Status facts — drawn from audit
   ============================================================ */
const STATUS = {
  broken: [
    {label:"`/workspace` / `/workspace/plugins` / `/workspace/usage`", kind:"Workspace", note:"ไม่มีหน้า Workspace บนเว็บหลัก"},
    {label:"`/plugins`", kind:"Plugin directory", note:"ไม่มีไดเรกทอรีปลั๊กออนสาธารณะ"},
    {label:"`/sitemap.xml`", kind:"Sitemap", note:"ไม่มี sitemap สำหรับเครื่องมือค้นหา"},
    {label:"`/privacy` · `/terms`", kind:"หน้ากฎหมาย", note:"ยังไม่มีหน้าชื่อ Legal บนเว็บหลัก"},
    {label:"`/pricing` · `/status`", kind:"หน้าราคา/สถานะระบบ", note:"ยังไม่มีหน้าเหล่านี้"}
  ],
  noLink: [
    {label:"9 โดเมนธุรกิจบนหน้าแรก — เป็นข้อความล้วน ไม่มีหน้าแยก", kind:"เนื้อหาข้อความ"},
    {label:"30 ชื่อในภาพความสามารถระบบ (system map) — ข้อความล้วน", kind:"เนื้อหาข้อความ"},
    {label:"16 ฟุตเตอร์ชิป (service chips) — ข้อความล้วน", kind:"เนื้อหาข้อความ"},
    {label:"4 การ์ดกฎ (rule cards) — ข้อความล้วน", kind:"เนื้อหาข้อความ"},
    {label:"5 ขั้นตอนการไหล (flow steps) — ข้อความล้วน", kind:"เนื้อหาข้อความ"},
    {label:"หน้าคู่มือรายบริการ — ไม่มีไอคอนรายบริการ (ไอคอนจาก layout เท่านั้น)", kind:"เนื้อหา/มาตรฐาน"}
  ],
  duplicate: [
    {label:"`'GET · รายการคำสั่ง'` และ `'อ้างอิง API'` ชี้ไปยัง URL เดียวกัน (`/developers/api/spec`) — คนละป้าย", kind:"ซ้ำ"},
    {label:"`/developers#api-entry` fragment ไม่มีอยู่จริง แต่ปรากฏใน public API spec documentation_url", kind:"ซ้ำ/อ้างอิงแปลง"},
    {label:"`/admin/api-tokens` นำหน้าในหน้า authentication ของเอกสาร แต่ตอบ 404 เมื่อไม่ล็อกอิน — ไม่ใช่เอกสารสาธารณะ", kind:"ซ้ำ/อ้างอิงแปลง"}
  ],
  decisions: [
    {title:"กำหนด URL การเข้า Workspace ให้ชัดเจน", text:"Workspace ยังไม่มีปลายทางสาธารณะบนเว็บหลัก — ต้องกำหนดปลายทางหรือยกเลิกการอ้างถึงก่อนวางไอคอน/ปุ่มนำทาง"},
    {title:"ตัดสินว่าหน้าแรกอนุญาตให้กดการ์ดโดเมน/ความสามารถหรือไม่", text:"ปัจจุบัน 9 โดเมนและ 30 ชื่อเป็นข้อความล้วน — ถ้าต้องการให้กดได้ต้องมีหน้าใหม่หรือปลายทางจริงก่อน"},
    {title:"แก้หรือถอน endpoint ที่อ้างใน public API spec", text:"public spec อ้างปลายทางประกอบบางรายการที่ใช้งานไม่ได้ (discovery/route-map/observer, #api-entry, /admin/api-tokens) — ควรยกเลิกหรือแก้ให้ตรงกับสถานะจริง"},
    {title:"ยอมรับหมวด 9 หมวดเดิม หรือจัดกลุ่มใหม่ (Supabase/Maps)", text:"หมวดเดิมจัด Supabase อยู่กับ Maps — เสนอแยกเป็น 'ข้อมูลและแผนที่' กับ 'โครงสร้างพื้นฐานระบบ' ในรอบจัดวางไอคอน (รออนุมัติ)"},
    {title:"ตัดสินใจการมีหน้า 'ผู้ใช้งาน', 'นักลงทุน', 'ผู้ลงโฆษณา'", text:"กลุ่มเหล่านี้ยังไม่มีหน้าเฉพาะบนเว็บหลัก — ไม่สร้างความสามารถสมมติ แต่ต้องตัดสินใจเชิงธุรกิจก่อนจะวางทางเข้า"}
  ]
};

/* ============================================================
   XS OPEN THAILAND — vision (economic ecosystem project)
   Separate from DNA OS (technology infrastructure).
   No verified public endpoints yet — presented as vision only.
   ============================================================ */
const XS_OPEN_THAILAND = {
  name: "XS OPEN THAILAND",
  role: "โครงการขับเคลื่อนระบบนิเวศทางเศรษฐกิจ",
  separateFrom: "DNA OS = โครงสร้างพื้นฐานเทคโนโลยี (แยกบทบาทชัดเจน)",
  summary: "วิสัยทัศน์เพื่อขับเคลื่อนระบบนิเวศทางเศรษฐกิจ — แยกบทบาทออกจาก DNA OS ซึ่งเป็นโครงสร้างพื้นฐานเทคโนโลยี",
  description: "นำเสนอในฐานะโครงการ/วิสัยทัศน์ ไม่ใช่บริการที่มีปลายทางสาธารณะบนเว็บหลักในขณะนี้ — ไม่มีหน้า ไม่มี API และไม่มีช่องทางขอความร่วมมือที่ตรวจสอบได้ในผลสำรวจ",
  audiences: ["users", "developers", "providers", "infra", "partners", "investors", "education"],
  entries: [],
  capabilities: [
    "ยังไม่มีความสามารถที่ตรวจสอบได้บนเว็บหลัก — นำเสนอในฐานะวิสัยทัศน์เท่านั้น"
  ],
  channels: ["ยังไม่มีช่องทางเข้าใช้งานที่ตรวจสอบได้"],
  docs: [],
  cooperation: ["ยังไม่มีช่องทางขอความร่วมมือเฉพาะ — ต้องกำหนดปลายทางหรือช่องทางจริงก่อน"],
  gap: "ยังไม่มีหน้า 'XS OPEN THAILAND' บนเว็บหลัก และไม่มี endpoint ที่ตรวจสอบได้ — ไม่สร้างความสามารถสมมติในรอบนี้"
};

/* ============================================================
   Public export for app.js
   ============================================================ */
const EXPORT = {
  audiences: AUDIENCES,
  audienceIconKeys: AUDIENCE_ICON_KEYS,
  iconSvg: ICON_SVGS,
  groups: GROUPS,
  pageRows: PAGE_ROWS,
  status: STATUS,
  xsOpenThailand: XS_OPEN_THAILAND
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = EXPORT;
} else if (typeof window !== "undefined") {
  window.__CORP_DATA__ = EXPORT;
}
