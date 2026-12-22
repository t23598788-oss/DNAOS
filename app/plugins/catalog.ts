/**
 * BUSINESS & ECONOMIC PLUGIN DIRECTORY — ข้อมูลแค็ตตาล็อก (static, UI-only)
 *
 * ที่มาข้อมูล: เอกสาร/พอร์ทัลผู้พัฒนาอย่างเป็นทางการของแต่ละแพลตฟอร์ม
 * ตรวจลิงก์ล่าสุด: 2026-12-02 (ดู verifiedAt รายรายการ)
 *
 * INTERFACE CONTRACT (Directive: Plugin Directory / UI เท่านั้น):
 *   - โมดูลนี้เป็น "ข้อมูลอ่านอย่างเดียว" ไม่มี credential, token, key หรือข้อมูลบัญชี
 *   - ไม่มีฟิลด์สถานะการเชื่อมต่อ: การพบเอกสาร API ไม่ได้แปลว่าเชื่อมต่อแล้ว
 *     (สถานะจริงยังอยู่ที่ public.connectors ผ่านหน้า /admin/connectors เท่านั้น)
 *   - ไม่เรียก API ใด ๆ และไม่เขียน DB — หน้า /plugins อ่านไฟล์นี้ตอน build/render
 *   - เพิ่มบริการใหม่ = เพิ่ม entry ที่ผ่านเงื่อนไข "มีช่องทางเชื่อมต่อทางการ"
 *     และต้องกรอกครบทุกฟิลด์ (type บังคับ)
 */

export type PluginCategoryId =
  | "marketplace"
  | "commerce"
  | "marketing"
  | "jobs"
  | "community"
  | "finance"
  | "logistics"
  | "economic-data";

/** ช่องทางเชื่อมต่อที่แพลตฟอร์มเปิดให้ใช้จริง (ไม่ใช่สิ่งที่เราทำเสร็จแล้ว) */
export type ConnectionChannel = "API" | "SDK" | "Webhook" | "MCP" | "Feed";

export interface DirectoryDocLink {
  label: string;
  url: string;
}

export interface BusinessDirectoryEntry {
  id: string;
  name: string;
  /** ชื่อนิติบุคคล/แบรนด์เต็ม (ถ้ามี) */
  legalName?: string;
  /** ตัวอักษรย่อสำหรับไทล์ (ยังไม่ใช้ไฟล์โลโก้จริง — ดูโลโก้ที่ได้รับอนุญาต) */
  monogram: string;
  brandColor: string;
  origin: "TH" | "INTL";
  category: PluginCategoryId;
  /** ประโยชน์ทางธุรกิจเมื่อเชื่อมต่อ */
  benefit: string;
  website: string;
  developerPortal: string;
  docs: DirectoryDocLink[];
  channels: ConnectionChannel[];
  auth: {
    /** วิธีเชื่อมบัญชีและยืนยันสิทธิ์ */
    method: string;
    /** ขั้นตอนย่อ */
    steps: string[];
  };
  capabilities: string[];
  approval: {
    /** เงื่อนไขการอนุมัติ/ขึ้นทะเบียน */
    requirement: string;
    /** ข้อจำกัดที่ต้องรู้ก่อนใช้งาน */
    limits: string[];
  };
  /** วันที่ตรวจลิงก์/เอกสาร */
  verifiedAt: string;
}

export interface DirectoryCategory {
  id: PluginCategoryId;
  label: string;
  labelEn: string;
  description: string;
}

export const DIRECTORY_CATEGORIES: DirectoryCategory[] = [
  { id: "marketplace", label: "ตลาดออนไลน์", labelEn: "Marketplace", description: "แพลตฟอร์มขายสินค้า/บริการที่มี API สำหรับผู้ขายและพาร์ทเนอร์" },
  { id: "commerce", label: "แพลตฟอร์มร้านค้า", labelEn: "Commerce platform", description: "ระบบร้านค้า/CMS ที่เปิด Admin API สำหรับสินค้า คำสั่งซื้อ และสต็อก" },
  { id: "marketing", label: "การตลาดและโฆษณา", labelEn: "Marketing & Ads", description: "โฆษณา ช่องทางสื่อสาร และเครื่องมือการตลาดที่มี API ทางการ" },
  { id: "jobs", label: "ตลาดงานและรับสมัคร", labelEn: "Jobs & hiring", description: "แพลตฟอร์มรับสมัครงาน/ผู้หางานที่มีช่องทางเชื่อมประกาศและผู้สมัคร" },
  { id: "community", label: "ชุมชนธุรกิจ", labelEn: "Business community", description: "พื้นที่ทำงาน/ชุมชนที่องค์กรใช้สื่อสารและเชื่อมระบบผ่าน API" },
  { id: "finance", label: "การเงิน การชำระเงิน และบัญชี", labelEn: "Finance & accounting", description: "รับชำระเงิน โอนเงิน กระทบยอด และเชื่อมระบบบัญชี" },
  { id: "logistics", label: "โลจิสติกส์และขนส่ง", labelEn: "Logistics", description: "สร้างพัสดุ พิมพ์ใบปะหน้า เรียกเข้ารับ และติดตามสถานะ" },
  { id: "economic-data", label: "ข้อมูลเศรษฐกิจ", labelEn: "Economic data", description: "แหล่งข้อมูลเศรษฐกิจ/สถิติที่มี API สาธารณะหรือพอร์ทัลอย่างเป็นทางการ" },
];

export const CATEGORY_BY_ID = new Map(DIRECTORY_CATEGORIES.map((c) => [c.id, c]));

export const BUSINESS_DIRECTORY: BusinessDirectoryEntry[] = [
  // ── ตลาดออนไลน์ ───────────────────────────────────────────────────────────
  {
    id: "shopee",
    name: "Shopee",
    legalName: "Shopee Open Platform",
    monogram: "SP",
    brandColor: "#ee4d2d",
    origin: "INTL",
    category: "marketplace",
    benefit: "จัดการสินค้า คำสั่งซื้อ และการจัดส่งของร้าน Shopee จากระบบเดียว",
    website: "https://shopee.co.th",
    developerPortal: "https://open.shopee.com",
    docs: [
      { label: "API reference", url: "https://open.shopee.com/documents" },
      { label: "Console / app management", url: "https://open.shopee.com/console" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "OAuth 2.0 ของ Open Platform + signature ต่อคำขอ",
      steps: ["สมัครบัญชี Open Platform", "สร้าง app และรออนุมัติ", "ให้สิทธิ์ร้าน (shop authorization)", "เก็บ access/refresh token ฝั่งเซิร์ฟเวอร์"],
    },
    capabilities: ["สินค้าและสต็อก", "คำสั่งซื้อ", "การจัดส่ง/ใบปะหน้า", "โปรโมชัน", "การเงินร้านค้า"],
    approval: {
      requirement: "ต้องมีบัญชีผู้ขายและ app ที่ผ่านการรีวิวจาก Shopee",
      limits: ["บาง API ต้องขอ whitelist รายกรณี", "มี rate limit ต่อ app/ร้าน", "ข้อมูลผู้ซื้อถูกจำกัดตามนโยบายความเป็นส่วนตัว"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "lazada",
    name: "Lazada",
    legalName: "Lazada Open Platform",
    monogram: "LZ",
    brandColor: "#0f146d",
    origin: "INTL",
    category: "marketplace",
    benefit: "ซิงก์สินค้า ราคา สต็อก และคำสั่งซื้อจาก Lazada เข้าระบบธุรกิจ",
    website: "https://www.lazada.co.th",
    developerPortal: "https://open.lazada.com",
    docs: [
      { label: "API documentation", url: "https://open.lazada.com/apps/doc/api" },
      { label: "App console", url: "https://open.lazada.com/apps/console" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "OAuth 2.0 (app key/secret) + seller authorization",
      steps: ["ลงทะเบียนผู้พัฒนา", "สร้าง app", "ให้สิทธิ์ร้านค้า", "แลก access token ด้วย code"],
    },
    capabilities: ["สินค้า/ราคา/สต็อก", "คำสั่งซื้อ", "โลจิสติกส์", "โปรโมชัน", "รายงานยอดขาย"],
    approval: {
      requirement: "ต้องมีบัญชี seller และ app ที่ได้รับอนุมัติจาก Lazada",
      limits: ["rate limit ตามระดับ app", "บางหมวดสินค้ามีข้อจำกัดการเข้าถึงข้อมูล", "ต้องต่ออายุ token ตามกำหนด"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "tiktok-shop",
    name: "TikTok Shop",
    legalName: "TikTok Shop Partner Center",
    monogram: "TT",
    brandColor: "#111111",
    origin: "INTL",
    category: "marketplace",
    benefit: "เชื่อมร้าน TikTok Shop เพื่อจัดการสินค้า คำสั่งซื้อ และ fulfillment",
    website: "https://shop.tiktok.com",
    developerPortal: "https://partner.tiktokshop.com",
    docs: [
      { label: "Partner docs", url: "https://partner.tiktokshop.com/doc" },
      { label: "API overview", url: "https://partner.tiktokshop.com/docv2/page/overview" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "OAuth 2.0 ผ่าน Partner Center + app audit",
      steps: ["สมัคร partner account", "สร้าง app", "ผูกบัญชีร้านและให้สิทธิ์", "ผ่านการตรวจ app ก่อนใช้ production"],
    },
    capabilities: ["สินค้า", "คำสั่งซื้อ", "คลังสินค้า/จัดส่ง", "โปรโมชัน", "การเงินร้าน"],
    approval: {
      requirement: "ต้องเป็นผู้ขาย TikTok Shop และ app ต้องผ่านการตรวจของแพลตฟอร์ม",
      limits: ["สิทธิ์แยกตามหมวด API", "มีข้อจำกัดประเทศที่ให้บริการ", "rate limit และ audit log"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "amazon-sp-api",
    name: "Amazon",
    legalName: "Selling Partner API (SP-API)",
    monogram: "AZ",
    brandColor: "#ff9900",
    origin: "INTL",
    category: "marketplace",
    benefit: "จัดการคำสั่งซื้อ สินค้า และรายงานของผู้ขาย Amazon แบบอัตโนมัติ",
    website: "https://sellercentral.amazon.com",
    developerPortal: "https://developer-docs.amazon.com/sp-api/",
    docs: [
      { label: "SP-API documentation", url: "https://developer-docs.amazon.com/sp-api/docs" },
      { label: "API models / SDK", url: "https://developer-docs.amazon.com/sp-api/docs/selling-partner-api-models" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "Login with Amazon (OAuth 2.0) + AWS Signature V4",
      steps: ["ลงทะเบียน developer ใน Seller Central", "สร้าง app", "ให้สิทธิ์ seller", "ตั้งค่า IAM role สำหรับเรียก API"],
    },
    capabilities: ["คำสั่งซื้อ", "สินค้า/ราคา", "FBA/คลังสินค้า", "รายงาน", "ข้อความ buyer-seller"],
    approval: {
      requirement: "ต้องมีบัญชีผู้ขาย Amazon และ app ที่ผ่านการอนุมัติ",
      limits: ["ข้อมูลลูกค้า (PII) ต้องขอสิทธิ์ role พิเศษ", "มี quota ต่อ operation", "รองรับเฉพาะ marketplace ที่กำหนด"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "ebay",
    name: "eBay",
    legalName: "eBay Developers Program",
    monogram: "eB",
    brandColor: "#0064d2",
    origin: "INTL",
    category: "marketplace",
    benefit: "ลงสินค้าและติดตามคำสั่งซื้อ eBay ผ่าน Sell APIs",
    website: "https://www.ebay.com",
    developerPortal: "https://developer.ebay.com",
    docs: [
      { label: "API docs", url: "https://developer.ebay.com/docs" },
      { label: "API explorer", url: "https://developer.ebay.com/my/api_test_tool" },
    ],
    channels: ["API", "SDK", "Webhook"],
    auth: {
      method: "OAuth 2.0 (user consent) + application keyset",
      steps: ["สมัคร developer account", "ขอ production keyset", "ให้สิทธิ์ผู้ขาย", "เรียก Sell APIs"],
    },
    capabilities: ["listing", "คำสั่งซื้อ", "fulfillment", "นโยบายร้าน", "analytics"],
    approval: {
      requirement: "ต้องมีบัญชีผู้ขาย eBay และ production keyset ที่ได้รับอนุมัติ",
      limits: ["บาง API ต้องขอสิทธิ์เพิ่ม", "มี call limit ตาม keyset", "ข้อกำหนดการใช้งานเชิงพาณิชย์"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "etsy",
    name: "Etsy",
    legalName: "Etsy Open API v3",
    monogram: "ET",
    brandColor: "#f1641e",
    origin: "INTL",
    category: "marketplace",
    benefit: "เชื่อมร้านสินค้าแฮนด์เมด/ครีเอทีฟเพื่อจัดการ listing และคำสั่งซื้อ",
    website: "https://www.etsy.com",
    developerPortal: "https://developers.etsy.com",
    docs: [
      { label: "Open API v3", url: "https://developers.etsy.com/documentation/" },
      { label: "Reference", url: "https://developers.etsy.com/documentation/reference" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "OAuth 2.0 + API key (keystring)",
      steps: ["สร้าง app ใน developer portal", "ขอ API keystring", "ให้สิทธิ์ร้านผ่าน OAuth", "เรียก Open API v3"],
    },
    capabilities: ["listing", "คำสั่งซื้อ", "ร้านค้า", "การจัดส่ง", "รูปภาพสินค้า"],
    approval: {
      requirement: "app ต้องลงทะเบียนและผ่านการพิจารณาสำหรับการใช้งานเชิงพาณิชย์",
      limits: ["rate limit ต่อ app", "ห้ามใช้ข้อมูลผิดวัตถุประสงค์ตามข้อกำหนดผู้พัฒนา", "บางฟีเจอร์จำกัดเฉพาะ seller"],
    },
    verifiedAt: "2026-12-02",
  },

  // ── แพลตฟอร์มร้านค้า ─────────────────────────────────────────────────────
  {
    id: "shopify",
    name: "Shopify",
    monogram: "SH",
    brandColor: "#5a8f3d",
    origin: "INTL",
    category: "commerce",
    benefit: "ซิงก์สินค้า คำสั่งซื้อ และสต็อกของร้าน Shopify แบบเรียลไทม์",
    website: "https://www.shopify.com",
    developerPortal: "https://shopify.dev",
    docs: [
      { label: "Admin GraphQL API", url: "https://shopify.dev/docs/api/admin-graphql" },
      { label: "Webhooks", url: "https://shopify.dev/docs/apps/webhooks" },
      { label: "SDK / CLI", url: "https://shopify.dev/docs/api" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "OAuth 2.0 (app install) หรือ Admin API access token ของ custom app",
      steps: ["สร้างแอปใน Partner Dashboard", "ติดตั้งบนร้าน", "เก็บ access token ฝั่งเซิร์ฟเวอร์", "สมัคร webhook"],
    },
    capabilities: ["สินค้า/สต็อก", "คำสั่งซื้อ", "ลูกค้า", "fulfillment", "ส่วนลด", "รายงาน"],
    approval: {
      requirement: "custom app ใช้ได้ทันทีกับร้านของตน; public app ต้องผ่าน app review",
      limits: ["protected customer data ต้องขออนุมัติ", "API rate limit ตาม plan", "ต้องใช้ HTTPS และ HMAC ตรวจ webhook"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "woocommerce",
    name: "WooCommerce",
    monogram: "WC",
    brandColor: "#7f54b3",
    origin: "INTL",
    category: "commerce",
    benefit: "เชื่อมร้าน WordPress/WooCommerce ผ่าน REST API โดยไม่ต้องพึ่ง SaaS",
    website: "https://woocommerce.com",
    developerPortal: "https://woocommerce.com/document/woocommerce-rest-api/",
    docs: [
      { label: "REST API docs", url: "https://woocommerce.github.io/woocommerce-rest-api-docs/" },
      { label: "Webhooks", url: "https://woocommerce.com/document/webhooks/" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "Consumer key/secret (HTTP Basic) หรือ application password",
      steps: ["เปิด REST API ใน WooCommerce", "สร้าง API key สิทธิ์ read/write", "ตั้ง webhook ไปยัง endpoint ของเรา"],
    },
    capabilities: ["สินค้า", "คำสั่งซื้อ", "ลูกค้า", "คูปอง", "รายงาน"],
    approval: {
      requirement: "ไม่มีผู้อนุมัติส่วนกลาง — เจ้าของร้านสร้าง key เองได้",
      limits: ["ต้องเปิด HTTPS", "ประสิทธิภาพขึ้นกับโฮสต์/ปลั๊กอิน", "rate limit ขึ้นกับ server ของร้าน"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "adobe-commerce",
    name: "Adobe Commerce",
    legalName: "Adobe Commerce (Magento)",
    monogram: "AC",
    brandColor: "#ff4900",
    origin: "INTL",
    category: "commerce",
    benefit: "เชื่อมระบบร้านองค์กร (Magento) สำหรับสินค้า คำสั่งซื้อ และสต็อกหลายสโตร์",
    website: "https://business.adobe.com/products/magento/magento-commerce.html",
    developerPortal: "https://developer.adobe.com/commerce/",
    docs: [
      { label: "REST API", url: "https://developer.adobe.com/commerce/webapi/rest/" },
      { label: "GraphQL", url: "https://developer.adobe.com/commerce/webapi/graphql/" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "Integration access token (OAuth 1.0a / bearer token)",
      steps: ["สร้าง integration ใน Admin", "กำหนดสิทธิ์ resource", "เก็บ token ฝั่งเซิร์ฟเวอร์"],
    },
    capabilities: ["แค็ตตาล็อก", "คำสั่งซื้อ", "ลูกค้า", "หลายสโตร์", "ราคาตามกลุ่มลูกค้า"],
    approval: {
      requirement: "ต้องมี license Adobe Commerce หรือ Magento Open Source ที่ติดตั้งเอง",
      limits: ["ต้องดูแลเซิร์ฟเวอร์เอง (on-prem) หรือใช้ Adobe Cloud", "เวอร์ชันมีผลต่อ endpoint ที่ใช้ได้"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "bigcommerce",
    name: "BigCommerce",
    monogram: "BC",
    brandColor: "#121118",
    origin: "INTL",
    category: "commerce",
    benefit: "เชื่อมร้าน BigCommerce สำหรับสินค้า คำสั่งซื้อ และหลายช่องทางขาย",
    website: "https://www.bigcommerce.com",
    developerPortal: "https://developer.bigcommerce.com",
    docs: [
      { label: "REST API", url: "https://developer.bigcommerce.com/docs/rest-management" },
      { label: "Webhooks", url: "https://developer.bigcommerce.com/docs/webhooks" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "OAuth 2.0 (app) หรือ store-level API account",
      steps: ["สร้าง app/API account", "ติดตั้งบนร้าน", "เก็บ token", "สมัคร webhook"],
    },
    capabilities: ["สินค้า", "คำสั่งซื้อ", "ลูกค้า", "ช่องทางขาย", "ราคา/โปรโมชัน"],
    approval: {
      requirement: "app ที่ลง App Marketplace ต้องผ่านการรีวิว; API account ใช้กับร้านตัวเองได้",
      limits: ["rate limit ต่อร้าน", "บาง scope ต้องขอเพิ่ม", "ข้อกำหนดการใช้งาน API"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "wix",
    name: "Wix",
    monogram: "WX",
    brandColor: "#116dff",
    origin: "INTL",
    category: "commerce",
    benefit: "เชื่อมเว็บไซต์/ร้าน Wix เพื่ออ่านสินค้า คำสั่งซื้อ และฟอร์มลูกค้า",
    website: "https://www.wix.com",
    developerPortal: "https://dev.wix.com",
    docs: [
      { label: "Wix REST API", url: "https://dev.wix.com/docs/rest" },
      { label: "SDK", url: "https://dev.wix.com/docs/sdk" },
    ],
    channels: ["API", "SDK", "Webhook"],
    auth: {
      method: "OAuth 2.0 (app) หรือ API key สำหรับ site ของตนเอง",
      steps: ["สร้าง app ใน Wix Developers", "ติดตั้งบนไซต์", "ขอ scope ที่จำเป็น"],
    },
    capabilities: ["สินค้า", "คำสั่งซื้อ", "สมาชิก", "ฟอร์ม", "บุ๊กกิ้ง"],
    approval: {
      requirement: "แอปที่เผยแพร่ใน Wix App Market ต้องผ่านการรีวิว",
      limits: ["ฟีเจอร์บางอย่างต้องใช้แพ็กเกจที่รองรับ", "rate limit ต่อ app", "ข้อจำกัดด้านข้อมูลลูกค้า"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "prestashop",
    name: "PrestaShop",
    monogram: "PS",
    brandColor: "#df0067",
    origin: "INTL",
    category: "commerce",
    benefit: "เชื่อมร้าน PrestaShop แบบ self-hosted ผ่าน Webservice API",
    website: "https://www.prestashop-project.org",
    developerPortal: "https://devdocs.prestashop-project.org",
    docs: [
      { label: "Webservice API", url: "https://devdocs.prestashop-project.org/8/webservice/" },
      { label: "Module development", url: "https://devdocs.prestashop-project.org/8/modules/" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "Webservice key (HTTP Basic)",
      steps: ["เปิด Webservice ในหลังบ้าน", "สร้าง key และกำหนดสิทธิ์", "เรียก endpoint /api"],
    },
    capabilities: ["สินค้า", "คำสั่งซื้อ", "ลูกค้า", "สต็อก", "ใบเสร็จ"],
    approval: {
      requirement: "ไม่มีผู้อนุมัติส่วนกลาง — เจ้าของร้านเปิด Webservice เอง",
      limits: ["API ค่อนข้างจำกัดเทียบ SaaS", "ต้องดูแลความปลอดภัยเอง", "เวอร์ชันต่างกัน endpoint ต่างกัน"],
    },
    verifiedAt: "2026-12-02",
  },

  // ── การตลาดและโฆษณา ──────────────────────────────────────────────────────
  {
    id: "meta",
    name: "Meta",
    legalName: "Meta for Developers (Facebook / Instagram)",
    monogram: "MT",
    brandColor: "#0866ff",
    origin: "INTL",
    category: "marketing",
    benefit: "จัดการเพจ โฆษณา และข้อความลูกค้าบน Facebook/Instagram ผ่าน Graph API",
    website: "https://www.facebook.com/business",
    developerPortal: "https://developers.facebook.com",
    docs: [
      { label: "Graph API", url: "https://developers.facebook.com/docs/graph-api" },
      { label: "Marketing API", url: "https://developers.facebook.com/docs/marketing-apis" },
      { label: "Webhooks", url: "https://developers.facebook.com/docs/graph-api/webhooks" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "OAuth 2.0 (Facebook Login for Business) + app review",
      steps: ["สร้าง app", "ยืนยันธุรกิจ (Business Verification)", "ขอ permission ที่ต้องใช้", "ให้สิทธิ์เพจ/บัญชีโฆษณา"],
    },
    capabilities: ["โพสต์เพจ", "โฆษณา/insights", "Messenger/Instagram messaging", "lead ads", "แค็ตตาล็อก"],
    approval: {
      requirement: "app review + business verification สำหรับ permission ที่เข้าถึงข้อมูล",
      limits: ["ต้องผ่าน app review ราย permission", "rate limit ตามผู้ใช้/app", "นโยบายแพลตฟอร์มเข้มงวดเรื่องข้อมูลส่วนบุคคล"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "google-ads",
    name: "Google Ads",
    monogram: "GA",
    brandColor: "#4285f4",
    origin: "INTL",
    category: "marketing",
    benefit: "ดึงแคมเปญ ค่าใช้จ่าย และ conversion เพื่อวัดผลโฆษณาและปรับงบอัตโนมัติ",
    website: "https://ads.google.com",
    developerPortal: "https://developers.google.com/google-ads/api",
    docs: [
      { label: "Google Ads API", url: "https://developers.google.com/google-ads/api/docs/start" },
      { label: "Client libraries", url: "https://developers.google.com/google-ads/api/docs/client-libs" },
    ],
    channels: ["API", "SDK"],
    auth: {
      method: "OAuth 2.0 + developer token",
      steps: ["ขอ developer token", "ผูกบัญชี MCC", "ให้สิทธิ์ผู้ใช้ผ่าน OAuth", "เรียก API ด้วย customer id"],
    },
    capabilities: ["แคมเปญ/โฆษณา", "รายงานประสิทธิภาพ", "คีย์เวิร์ด", " conversion", "งบประมาณ"],
    approval: {
      requirement: "developer token ต้องได้รับอนุมัติ (Basic → Standard ตามการใช้งาน)",
      limits: ["quota ตามระดับ token", "บางฟีเจอร์ต้องมีประวัติการใช้", "ต้องปฏิบัติตามนโยบายโฆษณา"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "google-business-profile",
    name: "Google Business Profile",
    monogram: "GB",
    brandColor: "#34a853",
    origin: "INTL",
    category: "marketing",
    benefit: "จัดการข้อมูลธุรกิจบน Search/Maps รีวิว และที่ตั้งสาขาจากระบบเดียว",
    website: "https://www.google.com/business/",
    developerPortal: "https://developers.google.com/my-business",
    docs: [
      { label: "Business Profile APIs", url: "https://developers.google.com/my-business/reference/rest" },
      { label: "Guides", url: "https://developers.google.com/my-business/content/overview" },
    ],
    channels: ["API"],
    auth: {
      method: "OAuth 2.0 + โครงการที่ได้รับอนุมัติให้ใช้ API",
      steps: ["สร้างโปรเจกต์ Google Cloud", "ขอสิทธิ์เข้าถึง Business Profile API", "ให้สิทธิ์บัญชีธุรกิจ", "เรียก API"],
    },
    capabilities: ["ข้อมูลธุรกิจ/สาขา", "รีวิว", "โพสต์", "รูปภาพ", "ข้อมูลที่ตั้ง"],
    approval: {
      requirement: "ต้องยื่นขอเข้าถึง API และธุรกิจต้องผ่านการยืนยันกับ Google",
      limits: ["มี quota ต่อโปรเจกต์", "ต้องยืนยันตัวตนธุรกิจ", "ไม่รองรับทุกประเภทกิจการ"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "tiktok-marketing",
    name: "TikTok Ads",
    legalName: "TikTok for Business — Marketing API",
    monogram: "TA",
    brandColor: "#fe2c55",
    origin: "INTL",
    category: "marketing",
    benefit: "สร้างและวัดแคมเปญ TikTok Ads พร้อมดึงรายงานผลแบบอัตโนมัติ",
    website: "https://ads.tiktok.com",
    developerPortal: "https://business-api.tiktok.com/portal/docs",
    docs: [
      { label: "Marketing API docs", url: "https://business-api.tiktok.com/portal/docs" },
      { label: "SDK", url: "https://business-api.tiktok.com/portal/docs?rid=sdks" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "OAuth 2.0 ผ่าน TikTok for Business app",
      steps: ["สร้าง app ใน developer portal", "ขอ scope", "ให้สิทธิ์บัญชีโฆษณา", "เรียก Marketing API"],
    },
    capabilities: ["แคมเปญ", "creative", "audience", "รายงาน", "pixel/events"],
    approval: {
      requirement: "app ต้องผ่านการรีวิวและได้รับอนุมัติ scope",
      limits: ["rate limit ต่อ app/advertiser", "ข้อจำกัดประเทศและอุตสาหกรรม", "ต้องปฏิบัติตามนโยบายโฆษณา"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "line-messaging",
    name: "LINE",
    legalName: "LINE Messaging API",
    monogram: "LN",
    brandColor: "#06c755",
    origin: "TH",
    category: "marketing",
    benefit: "เชื่อม LINE Official Account เพื่อรับ-ส่งข้อความลูกค้าและแจ้งเตือนอัตโนมัติ",
    website: "https://line.me/th/",
    developerPortal: "https://developers.line.biz",
    docs: [
      { label: "Messaging API", url: "https://developers.line.biz/en/docs/messaging-api/" },
      { label: "Webhook", url: "https://developers.line.biz/en/docs/messaging-api/receiving-messages/" },
      { label: "LIFF", url: "https://developers.line.biz/en/docs/liff/" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "Channel access token (long-lived) + HMAC ตรวจ webhook",
      steps: ["สร้าง provider/channel", "เปิด Messaging API", "ออก channel access token", "ตั้ง webhook URL"],
    },
    capabilities: ["ข้อความ push/reply", "rich menu", "LIFF", "broadcast", "โปรไฟล์ผู้ใช้ (ตาม consent)"],
    approval: {
      requirement: "ต้องมี LINE Official Account และเปิดใช้ Messaging API (บางฟีเจอร์ต้องยืนยันธุรกิจ)",
      limits: ["โควตาข้อความตามแพ็กเกจ OA", "ผู้ใช้ต้องเพิ่มเพื่อนก่อนรับข้อความ", "ข้อจำกัดการเข้าถึงข้อมูลผู้ใช้"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "linkedin-marketing",
    name: "LinkedIn",
    legalName: "LinkedIn Marketing Developer Platform",
    monogram: "LI",
    brandColor: "#0a66c2",
    origin: "INTL",
    category: "marketing",
    benefit: "จัดการโพสต์และแคมเปญ B2B พร้อมรายงานผู้ติดตาม/Conversion",
    website: "https://business.linkedin.com",
    developerPortal: "https://learn.microsoft.com/en-us/linkedin/marketing/",
    docs: [
      { label: "Marketing API", url: "https://learn.microsoft.com/en-us/linkedin/marketing/" },
      { label: "Ads API", url: "https://learn.microsoft.com/en-us/linkedin/marketing/integrations/ads/ads-overview" },
    ],
    channels: ["API"],
    auth: {
      method: "OAuth 2.0 (3-legged) + การอนุมัติ MDP",
      steps: ["สร้าง app ใน LinkedIn Developers", "ขอเข้าถึง Marketing Developer Platform", "ให้สิทธิ์บัญชีโฆษณา/เพจ"],
    },
    capabilities: ["โพสต์องค์กร", "แคมเปญโฆษณา", "audience", "รายงาน", "lead gen forms"],
    approval: {
      requirement: "ต้องได้รับอนุมัติเข้า Marketing Developer Platform",
      limits: ["scope จำกัดตามการอนุมัติ", "rate limit ต่อ app", "ไม่เปิด API บางส่วนแก่บุคคลทั่วไป"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    monogram: "MC",
    brandColor: "#ffe01b",
    origin: "INTL",
    category: "marketing",
    benefit: "ซิงก์รายชื่อลูกค้าและส่งแคมเปญอีเมล/automation จากระบบธุรกิจ",
    website: "https://mailchimp.com",
    developerPortal: "https://mailchimp.com/developer/",
    docs: [
      { label: "Marketing API", url: "https://mailchimp.com/developer/marketing/api/" },
      { label: "Transactional API", url: "https://mailchimp.com/developer/transactional/api/" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "API key (Basic) หรือ OAuth 2.0 สำหรับแอปสาธารณะ",
      steps: ["สร้าง API key ในบัญชี", "เก็บฝั่งเซิร์ฟเวอร์", "สมัคร webhook ตาม event"],
    },
    capabilities: ["audience/segment", "แคมเปญอีเมล", "automation", "รายงาน", "e-commerce sync"],
    approval: {
      requirement: "API key ใช้ได้กับบัญชีของตนเอง; แอปสาธารณะต้องลงทะเบียน OAuth",
      limits: ["rate limit ตาม plan", "ข้อกำหนดด้าน anti-spam/consent", "ฟีเจอร์บางอย่างขึ้นกับแพ็กเกจ"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "hubspot",
    name: "HubSpot",
    monogram: "HS",
    brandColor: "#ff7a59",
    origin: "INTL",
    category: "marketing",
    benefit: "รวมข้อมูลลูกค้า ดีล และแคมเปญการตลาดไว้ใน CRM เดียว",
    website: "https://www.hubspot.com",
    developerPortal: "https://developers.hubspot.com",
    docs: [
      { label: "API reference", url: "https://developers.hubspot.com/docs/api/overview" },
      { label: "Webhooks", url: "https://developers.hubspot.com/docs/api/webhooks" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "OAuth 2.0 หรือ private app access token",
      steps: ["สร้าง private app หรือ public app", "เลือก scope", "ติดตั้งในพอร์ทัล", "เรียก API"],
    },
    capabilities: ["contacts/companies", "deals", "tickets", "marketing events", "forms"],
    approval: {
      requirement: "private app ใช้กับพอร์ทัลตัวเองได้; public app ต้องผ่าน app review",
      limits: ["rate limit ตาม subscription", "scope ต้องสอดคล้องวัตถุประสงค์", "ข้อมูลส่วนบุคคลต้องมีฐานทางกฎหมาย"],
    },
    verifiedAt: "2026-12-02",
  },

  // ── ตลาดงานและรับสมัคร ────────────────────────────────────────────────────
  {
    id: "linkedin-talent",
    name: "LinkedIn Talent",
    legalName: "LinkedIn Talent Solutions API",
    monogram: "LT",
    brandColor: "#004182",
    origin: "INTL",
    category: "jobs",
    benefit: "เชื่อมประกาศงานและผู้สมัครจาก LinkedIn เข้ากระบวนการรับสมัครขององค์กร",
    website: "https://business.linkedin.com/talent-solutions",
    developerPortal: "https://developer.linkedin.com",
    docs: [
      { label: "Talent Solutions docs", url: "https://learn.microsoft.com/en-us/linkedin/talent/" },
      { label: "Apply Connect", url: "https://learn.microsoft.com/en-us/linkedin/talent/apply-connect" },
    ],
    channels: ["API"],
    auth: {
      method: "OAuth 2.0 + สัญญาพาร์ทเนอร์",
      steps: ["สมัครเป็นพาร์ทเนอร์ LinkedIn", "สร้าง app", "ขอ scope ตามผลิตภัณฑ์", "ให้สิทธิ์บริษัท"],
    },
    capabilities: ["ประกาศงาน", "ผู้สมัคร", "Recruiter System Connect", "Apply Connect"],
    approval: {
      requirement: "ต้องเป็นลูกค้า/พาร์ทเนอร์ที่ได้รับอนุมัติจาก LinkedIn",
      limits: ["ไม่เปิดให้บุคคลทั่วไป", "scope จำกัดตามสัญญา", "rate limit และข้อตกลงข้อมูลส่วนบุคคล"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "indeed",
    name: "Indeed",
    monogram: "IN",
    brandColor: "#003a9b",
    origin: "INTL",
    category: "jobs",
    benefit: "เผยแพร่ประกาศงานและรับข้อมูลผู้สมัครจาก Indeed เข้าระบบ ATS",
    website: "https://www.indeed.com",
    developerPortal: "https://docs.indeed.com",
    docs: [
      { label: "Job sync / XML feed", url: "https://docs.indeed.com/job-sync" },
      { label: "API docs", url: "https://docs.indeed.com" },
    ],
    channels: ["API", "Feed"],
    auth: {
      method: "การอนุมัติจาก Indeed + credential เฉพาะบัญชี (XML/JSON feed หรือ API)",
      steps: ["ยื่นขอเป็นพาร์ทเนอร์/ผู้ลงประกาศ", "ตั้งค่า feed หรือ API", "ยืนยันสิทธิ์บริษัท"],
    },
    capabilities: ["ประกาศงาน", "ผู้สมัคร", "สถานะการรับสมัคร", "รายงาน"],
    approval: {
      requirement: "ต้องได้รับอนุมัติการเข้าถึง API/feed จาก Indeed",
      limits: ["ข้อกำหนดคุณภาพประกาศงาน", "rate limit และรูปแบบข้อมูลที่กำหนด", "บางประเทศใช้ได้จำกัด"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "seek",
    name: "SEEK / JobsDB",
    legalName: "SEEK API (JobsDB Thailand)",
    monogram: "SK",
    brandColor: "#e60278",
    origin: "INTL",
    category: "jobs",
    benefit: "เชื่อมประกาศงานและผู้สมัครบน JobsDB/SEEK เข้ากระบวนการคัดเลือก",
    website: "https://th.jobsdb.com",
    developerPortal: "https://developer.seek.com",
    docs: [
      { label: "Developer portal", url: "https://developer.seek.com" },
    ],
    channels: ["API"],
    auth: {
      method: "OAuth 2.0 (partner credentials)",
      steps: ["สมัคร developer/partner", "ขอ client credentials", "ให้สิทธิ์บัญชีผู้ว่าจ้าง"],
    },
    capabilities: ["ประกาศงาน", "ผู้สมัคร", "รายงาน", "การจัดการตำแหน่ง"],
    approval: {
      requirement: "ต้องเป็นพาร์ทเนอร์/ผู้ว่าจ้างที่ได้รับอนุมัติจาก SEEK",
      limits: ["สิทธิ์ตามสัญญา", "rate limit", "ข้อมูลผู้สมัครมีข้อจำกัดตามกฎหมาย"],
    },
    verifiedAt: "2026-12-02",
  },

  // ── ชุมชนธุรกิจ ───────────────────────────────────────────────────────────
  {
    id: "slack",
    name: "Slack",
    monogram: "SL",
    brandColor: "#4a154b",
    origin: "INTL",
    category: "community",
    benefit: "ส่งแจ้งเตือนงานและอนุมัติจาก DNA OS เข้าห้อง Slack ของทีม",
    website: "https://slack.com",
    developerPortal: "https://api.slack.com",
    docs: [
      { label: "Web API", url: "https://api.slack.com/web" },
      { label: "Events API", url: "https://api.slack.com/events-api" },
      { label: "Bolt SDK", url: "https://api.slack.com/tools/bolt" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "OAuth 2.0 (bot/user token) + scopes",
      steps: ["สร้าง Slack app", "กำหนด scope", "ติดตั้งใน workspace", "เก็บ token ฝั่งเซิร์ฟเวอร์"],
    },
    capabilities: ["ข้อความ/thread", "แจ้งเตือนเหตุการณ์", "ไฟล์", "คำสั่ง (slash command)", "workflow"],
    approval: {
      requirement: "แอปภายในติดตั้งได้เอง; แอปที่เผยแพร่ต้องผ่าน Slack review",
      limits: ["rate limit ต่อ method", "ต้องขอ scope ที่แคบที่สุด", "ผู้ดูแล workspace ต้องอนุมัติการติดตั้ง"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "discord",
    name: "Discord",
    monogram: "DC",
    brandColor: "#5865f2",
    origin: "INTL",
    category: "community",
    benefit: "เชื่อมชุมชน/ทีมบน Discord เพื่อแจ้งเหตุการณ์และรับคำสั่งผ่านบอท",
    website: "https://discord.com",
    developerPortal: "https://discord.com/developers/docs",
    docs: [
      { label: "Developer docs", url: "https://discord.com/developers/docs/intro" },
      { label: "Webhooks", url: "https://discord.com/developers/docs/resources/webhook" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "Bot token + OAuth 2.0 (สำหรับผู้ใช้)",
      steps: ["สร้าง application", "เพิ่ม bot เข้าเซิร์ฟเวอร์", "กำหนด permission", "เก็บ token ฝั่งเซิร์ฟเวอร์"],
    },
    capabilities: ["ข้อความ/channel", "แจ้งเตือน", "slash command", "role/สมาชิก", "webhook"],
    approval: {
      requirement: "บอทในเซิร์ฟเวอร์ของตนเองใช้ได้ทันที; บอทสาธารณะต้องยืนยันตัวตนเมื่อถึงเกณฑ์",
      limits: ["rate limit ตาม endpoint", "ข้อกำหนดด้านข้อมูลผู้ใช้", "ต้องปฏิบัติตาม Community Guidelines"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "microsoft-teams",
    name: "Microsoft Teams",
    monogram: "TM",
    brandColor: "#6264a7",
    origin: "INTL",
    category: "community",
    benefit: "ส่งการแจ้งเตือนและอนุมัติงานเข้าช่อง Teams ขององค์กร",
    website: "https://www.microsoft.com/microsoft-teams",
    developerPortal: "https://learn.microsoft.com/microsoftteams/platform/",
    docs: [
      { label: "Platform docs", url: "https://learn.microsoft.com/microsoftteams/platform/" },
      { label: "Graph API", url: "https://learn.microsoft.com/graph/api/resources/teams-api-overview" },
      { label: "Incoming webhooks", url: "https://learn.microsoft.com/microsoftteams/platform/webhooks-and-connectors/how-to/add-incoming-webhook" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "Microsoft Entra ID (Azure AD) app + admin consent",
      steps: ["ลงทะเบียน app ใน Entra ID", "ขอ Graph permission", "ผู้ดูแล tenant ให้ consent", "ติดตั้ง app/ส่งข้อความ"],
    },
    capabilities: ["ข้อความในช่อง", "แจ้งเตือน", "tab/app", "การประชุม", "ไฟล์ SharePoint"],
    approval: {
      requirement: "แอปภายในองค์กรใช้ได้เมื่อผู้ดูแลอนุมัติ; แอปใน store ต้องผ่าน validation",
      limits: ["ต้องมี tenant Microsoft 365", "permission ต้องได้รับ admin consent", "ข้อจำกัด rate limit ของ Graph"],
    },
    verifiedAt: "2026-12-02",
  },

  // ── การเงิน การชำระเงิน และบัญชี ──────────────────────────────────────────
  {
    id: "stripe",
    name: "Stripe",
    monogram: "ST",
    brandColor: "#635bff",
    origin: "INTL",
    category: "finance",
    benefit: "รับชำระเงินออนไลน์และกระทบยอดด้วย API ที่มี ecosystem กว้าง",
    website: "https://stripe.com",
    developerPortal: "https://docs.stripe.com",
    docs: [
      { label: "API reference", url: "https://docs.stripe.com/api" },
      { label: "Webhooks", url: "https://docs.stripe.com/webhooks" },
      { label: "SDK", url: "https://docs.stripe.com/sdks" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "Secret/restricted API key + webhook signing secret",
      steps: ["เปิดบัญชีและยืนยันธุรกิจ", "สร้าง API key", "ตั้ง webhook endpoint", "ตรวจ signature ทุก event"],
    },
    capabilities: ["payment intent/link", "subscription", "invoice", "refund/dispute", "รายงานการเงิน"],
    approval: {
      requirement: "ต้องผ่านการยืนยันธุรกิจ (KYC) และบัญชีต้องเปิดใช้งาน",
      limits: ["availability ขึ้นกับประเทศ", "restricted key ควรใช้แทน secret key เต็มสิทธิ์", "มีค่าธรรมเนียมตามประเภทบัตร"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "opn-payments",
    name: "Opn Payments",
    legalName: "Opn (Omise) Payments",
    monogram: "OP",
    brandColor: "#1c60f6",
    origin: "TH",
    category: "finance",
    benefit: "รับบัตรและพร้อมเพย์/ช่องทางไทย พร้อม webhook ยืนยันการชำระเงิน",
    website: "https://opn.ooo",
    developerPortal: "https://docs.omise.co",
    docs: [
      { label: "API docs", url: "https://docs.omise.co" },
      { label: "Webhooks", url: "https://docs.omise.co/api-webhooks" },
      { label: "SDK / libraries", url: "https://docs.omise.co/libraries" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "Public key + secret key (Basic auth) + webhook signature",
      steps: ["สมัคร merchant และยืนยันธุรกิจ", "ดึง API key จาก dashboard", "สร้าง charge/payment link", "ตรวจ webhook"],
    },
    capabilities: ["บัตรเครดิต/เดบิต", "พร้อมเพย์/ช่องทางไทย", "payment link", "refund", "transfer"],
    approval: {
      requirement: "merchant ต้องผ่านการอนุมัติบัญชีและ KYC",
      limits: ["ช่องทางชำระเงินขึ้นกับประเทศ/บัญชี", "มี rate limit", "PCI scope ขึ้นกับวิธีรับข้อมูลบัตร"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "2c2p",
    name: "2C2P",
    monogram: "2C",
    brandColor: "#f36f21",
    origin: "TH",
    category: "finance",
    benefit: "รับชำระหลายช่องทางในเอเชียตะวันออกเฉียงใต้ผ่านพอร์ทัลเดียว",
    website: "https://www.2c2p.com",
    developerPortal: "https://developer.2c2p.com",
    docs: [
      { label: "Developer docs", url: "https://developer.2c2p.com/docs" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "Merchant ID + secret key และ signature ต่อคำขอ",
      steps: ["สมัคร merchant", "รับ credential จาก 2C2P", "เชื่อม payment/token API", "ตั้ง webhook"],
    },
    capabilities: ["บัตร", "mobile banking/QR", "installment", "tokenization", "refund"],
    approval: {
      requirement: "ต้องมีสัญญา merchant และผ่านการอนุมัติจาก 2C2P",
      limits: ["ช่องทางขึ้นกับประเทศและสัญญา", "มีค่าธรรมเนียม/เงื่อนไขตามสัญญา", "ต้องจัดเก็บ credential อย่างปลอดภัย"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "paypal",
    name: "PayPal",
    monogram: "PP",
    brandColor: "#003087",
    origin: "INTL",
    category: "finance",
    benefit: "รับชำระเงินระหว่างประเทศและให้ลูกค้าจ่ายผ่านบัญชี PayPal",
    website: "https://www.paypal.com",
    developerPortal: "https://developer.paypal.com",
    docs: [
      { label: "REST APIs", url: "https://developer.paypal.com/api/rest/" },
      { label: "Webhooks", url: "https://developer.paypal.com/api/rest/webhooks/" },
      { label: "SDK", url: "https://developer.paypal.com/sdk/js/" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "OAuth 2.0 client credentials (client id/secret)",
      steps: ["สร้าง app ใน developer dashboard", "ขอ access token", "สร้าง order/capture", "ตรวจ webhook"],
    },
    capabilities: ["checkout", "subscription", "invoice", "refund", "multi-currency"],
    approval: {
      requirement: "ต้องมีบัญชีธุรกิจ PayPal และ app ที่ผูกกับบัญชี",
      limits: ["ประเทศที่รองรับจำกัด", "มีค่าธรรมเนียมและนโยบาย hold", "ต้องตรวจสอบ webhook signature"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "xendit",
    name: "Xendit",
    monogram: "XD",
    brandColor: "#4573ff",
    origin: "INTL",
    category: "finance",
    benefit: "รับชำระและโอนเงินในเอเชียตะวันออกเฉียงใต้ด้วย API เดียว",
    website: "https://www.xendit.co",
    developerPortal: "https://developers.xendit.co",
    docs: [
      { label: "API reference", url: "https://developers.xendit.co/api-reference/" },
      { label: "Webhooks", url: "https://developers.xendit.co/api-reference/#webhooks" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "Secret API key (Basic) + webhook callback token",
      steps: ["สมัครและยืนยันธุรกิจ", "สร้าง API key", "เรียก invoice/payment API", "ตรวจ callback token"],
    },
    capabilities: ["invoice", "virtual account", "QR", "disbursement", "refund"],
    approval: {
      requirement: "ธุรกิจต้องผ่าน KYC/อนุมัติบัญชี",
      limits: ["ผลิตภัณฑ์ขึ้นกับประเทศ", "มี limit ต่อบัญชี", "ค่าธรรมเนียมตามช่องทาง"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "scb-open-api",
    name: "SCB Open API",
    legalName: "SCB Developer Portal",
    monogram: "SC",
    brandColor: "#4e2a84",
    origin: "TH",
    category: "finance",
    benefit: "เชื่อมบริการธนาคาร (บัญชี/ชำระเงิน/ยืนยันตัวตน) ผ่าน API ทางการ",
    website: "https://www.scb.co.th",
    developerPortal: "https://developer.scb.co.th",
    docs: [
      { label: "API catalogue", url: "https://developer.scb.co.th" },
      { label: "SCB business developer", url: "https://www.scb.co.th/en/business/developer.html" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "OAuth 2.0 / API key ตามผลิตภัณฑ์ + การอนุมัติจากธนาคาร",
      steps: ["สมัคร developer account", "สร้าง app และขอ sandbox", "ขอใช้ผลิตภัณฑ์ที่ต้องมีบัญชีธุรกิจ", "ขึ้น production"],
    },
    capabilities: ["ข้อมูลบัญชี", "โอน/รับชำระ", "QR/PromptPay", "ยืนยันตัวตน", "แจ้งเตือนรายการ"],
    approval: {
      requirement: "ผลิตภัณฑ์ส่วนใหญ่ต้องมีบัญชีธุรกิจ SCB และผ่านการอนุมัติ",
      limits: ["สิทธิ์ตามสัญญาธนาคาร", "มี quota และข้อกำหนดความปลอดภัย", "sandbox แยกจาก production"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "kbank-open-api",
    name: "KBank Open API",
    legalName: "KBank API Portal",
    monogram: "KB",
    brandColor: "#138f2d",
    origin: "TH",
    category: "finance",
    benefit: "เชื่อมบริการธุรกิจของ KBank ผ่านพอร์ทัล API อย่างเป็นทางการ",
    website: "https://www.kasikornbank.com",
    developerPortal: "https://apiportal.kasikornbank.com",
    docs: [
      { label: "API portal", url: "https://apiportal.kasikornbank.com" },
      { label: "KBank business", url: "https://www.kasikornbank.com/th/business" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "OAuth 2.0 / API key ตามผลิตภัณฑ์ + การขึ้นทะเบียนธุรกิจ",
      steps: ["สมัครพอร์ทัล", "ลงทะเบียนแอป", "ขอ sandbox", "ขอ production ตามเงื่อนไขธนาคาร"],
    },
    capabilities: ["บัญชี", "โอนเงิน", "รับชำระ/QR", "แจ้งเตือน", "ข้อมูลลูกค้าธุรกิจ"],
    approval: {
      requirement: "ต้องมีบัญชีธุรกิจและได้รับอนุมัติผลิตภัณฑ์จาก KBank",
      limits: ["เปิดเฉพาะผลิตภัณฑ์ที่ธนาคารอนุมัติ", "มี quota/ข้อกำหนดความปลอดภัย", "อาจมีค่าบริการตามสัญญา"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "xero",
    name: "Xero",
    monogram: "XR",
    brandColor: "#13b5ea",
    origin: "INTL",
    category: "finance",
    benefit: "ซิงก์ใบแจ้งหนี้ รายจ่าย และภาษีเข้าระบบบัญชี Xero",
    website: "https://www.xero.com",
    developerPortal: "https://developer.xero.com",
    docs: [
      { label: "Accounting API", url: "https://developer.xero.com/documentation/api/accounting/overview" },
      { label: "Webhooks", url: "https://developer.xero.com/documentation/webhooks/overview" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "OAuth 2.0 (authorization code)",
      steps: ["สร้าง app", "ขอ scope", "ให้สิทธิ์องค์กร", "แลก/ต่ออายุ token"],
    },
    capabilities: ["invoice/bill", "contacts", "bank feeds", "รายงาน", "ภาษี"],
    approval: {
      requirement: "app ส่วนตัวใช้กับองค์กรตัวเองได้; app สาธารณะต้องผ่านการ certify",
      limits: ["rate limit ต่อ tenant/app", "ต้องต่ออายุ token", "ข้อกำหนดการใช้งานเชิงพาณิชย์"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "quickbooks",
    name: "QuickBooks",
    legalName: "QuickBooks Online API (Intuit)",
    monogram: "QB",
    brandColor: "#2ca01c",
    origin: "INTL",
    category: "finance",
    benefit: "เชื่อมใบแจ้งหนี้ ลูกค้า และรายจ่ายกับ QuickBooks Online",
    website: "https://quickbooks.intuit.com",
    developerPortal: "https://developer.intuit.com",
    docs: [
      { label: "Accounting API", url: "https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/account" },
      { label: "Webhooks", url: "https://developer.intuit.com/app/developer/qbo/docs/develop/webhooks" },
    ],
    channels: ["API", "Webhook", "SDK"],
    auth: {
      method: "OAuth 2.0 (Intuit)",
      steps: ["สร้าง app", "ขอ scope", "ให้สิทธิ์บริษัท", "แลก/ต่ออายุ token"],
    },
    capabilities: ["invoice", "customer", "payment", "expense", "รายงาน"],
    approval: {
      requirement: "app สำหรับใช้งานเองเริ่มได้ทันที; app สาธารณะต้องผ่าน assessment",
      limits: ["rate limit ต่อ realm", "ต้องต่ออายุ refresh token", "ข้อจำกัดตามประเทศที่รองรับ"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "flowaccount",
    name: "FlowAccount",
    monogram: "FA",
    brandColor: "#00a4e4",
    origin: "TH",
    category: "finance",
    benefit: "เชื่อมเอกสารขาย/ซื้อและข้อมูลบัญชีกับระบบบัญชีไทย",
    website: "https://flowaccount.com",
    developerPortal: "https://developers.flowaccount.com",
    docs: [
      { label: "Developer portal", url: "https://developers.flowaccount.com" },
      { label: "Developer portal", url: "https://developers.flowaccount.com" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "API key / OAuth ตามที่พอร์ทัลผู้พัฒนากำหนด",
      steps: ["สมัครบัญชีธุรกิจ", "ขอสิทธิ์ API จาก FlowAccount", "สร้าง app/credential", "ตั้ง webhook"],
    },
    capabilities: ["ใบแจ้งหนี้/ใบเสร็จ", "ลูกค้า/ผู้ขาย", "สินค้า", "ภาษี", "รายงาน"],
    approval: {
      requirement: "ต้องมีบัญชี FlowAccount และได้รับสิทธิ์ API ตามเงื่อนไขผู้ให้บริการ",
      limits: ["สิทธิ์ขึ้นกับแพ็กเกจ/สัญญา", "rate limit ตามที่กำหนด", "เอกสารบางประเภทต้องมีเลขภาษีถูกต้อง"],
    },
    verifiedAt: "2026-12-02",
  },

  // ── โลจิสติกส์และขนส่ง ────────────────────────────────────────────────────
  {
    id: "flash-express",
    name: "Flash Express",
    monogram: "FE",
    brandColor: "#ff5a00",
    origin: "TH",
    category: "logistics",
    benefit: "สร้างพัสดุ พิมพ์ใบปะหน้า และติดตามสถานะขนส่งผ่าน Open API",
    website: "https://flashexpress.com",
    developerPortal: "https://open.flashexpress.com",
    docs: [
      { label: "Open API reference", url: "https://open-docs.flashexpress.com" },
      { label: "Webhook", url: "https://open-docs.flashexpress.com/#web-hook-status" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "mchId + nonceStr + SHA256 signature ด้วย merchant secret",
      steps: ["สมัคร merchant กับ Flash", "รับ mchId/secret key", "ลงนามทุกคำขอ", "ตั้ง webhook URL"],
    },
    capabilities: ["สร้าง/ยกเลิกพัสดุ", "ใบปะหน้า", "คิดค่าส่ง", "ติดตามพัสดุ", "เรียกเข้ารับ"],
    approval: {
      requirement: "ต้องมีสัญญา merchant และรับ key จาก Flash Express",
      limits: ["ทุกคำขอต้องมี signature", "rate limit ตามข้อตกลง", "พื้นที่ให้บริการ/น้ำหนักมีข้อจำกัด"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "kerry-express",
    name: "Kerry Express",
    legalName: "KEX Express (Thailand)",
    monogram: "KX",
    brandColor: "#e2231a",
    origin: "TH",
    category: "logistics",
    benefit: "เชื่อมสร้างพัสดุและติดตามสถานะกับเครือข่าย Kerry/KEX",
    website: "https://th.kerryexpress.com",
    developerPortal: "https://th.kerryexpress.com",
    docs: [
      { label: "ติดต่อฝ่ายขายเพื่อขอ API credential", url: "https://th.kerryexpress.com/th/contact-us" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "App ID + API Key + Prefix ที่ Kerry ออกให้",
      steps: ["ติดต่อฝ่ายขาย/ตัวแทน Kerry", "ขอ credential sandbox และ production", "เชื่อม API", "ยืนยันการใช้งาน"],
    },
    capabilities: ["สร้างพัสดุ", "ใบปะหน้า", "ติดตามสถานะ", "ยกเลิก", "เรียกเข้ารับ"],
    approval: {
      requirement: "ต้องมีบัญชีผู้ใช้บริการ/สัญญากับ Kerry และขอ credential ผ่านตัวแทน",
      limits: ["ไม่มีพอร์ทัล self-service สาธารณะ", "เงื่อนไขขึ้นกับสัญญา", "เอกสาร API ส่งให้เมื่อได้รับอนุมัติ"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "thailand-post",
    name: "ไปรษณีย์ไทย",
    legalName: "Thailand Post — Open API",
    monogram: "TP",
    brandColor: "#d71920",
    origin: "TH",
    category: "logistics",
    benefit: "ติดตามพัสดุและเชื่อมบริการไปรษณีย์สำหรับธุรกิจอีคอมเมิร์ซ",
    website: "https://www.thailandpost.co.th",
    developerPortal: "https://track.thailandpost.co.th/developerGuide",
    docs: [
      { label: "Developer guide", url: "https://track.thailandpost.co.th/developerGuide" },
      { label: "Track & Trace API", url: "https://track.thailandpost.co.th" },
    ],
    channels: ["API"],
    auth: {
      method: "API key/token จากพอร์ทัลผู้พัฒนา",
      steps: ["สมัครขอใช้ API", "รับ key/token", "เรียก Track & Trace", "ขออัตราธุรกิจแยกตามสัญญา"],
    },
    capabilities: ["ติดตามพัสดุ", "สถานะนำจ่าย", "ข้อมูลบริการ", "อัตราค่าส่ง (ตามสัญญา)"],
    approval: {
      requirement: "Track & Trace เปิดให้ลงทะเบียนใช้งาน; บริการธุรกิจ/ราคาพิเศษต้องมีสัญญา",
      limits: ["quota การเรียกต่อวัน", "ข้อมูลบางส่วนต้องมีเลขพัสดุเท่านั้น", "ราคา/บริการขึ้นกับสัญญา"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "jnt-express",
    name: "J&T Express",
    legalName: "J&T Open Platform",
    monogram: "JT",
    brandColor: "#e60012",
    origin: "INTL",
    category: "logistics",
    benefit: "เชื่อมสร้างพัสดุและติดตามสถานะกับ J&T ในไทยและต่างประเทศ",
    website: "https://www.jtexpress.co.th",
    developerPortal: "https://open.jtexpress.co",
    docs: [
      { label: "API documentation", url: "https://open.jtexpress.co" },
      { label: "Thai sandbox docs", url: "https://demoopen.jtexpress.co.th/yldoc" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "company id + API key ที่ J&T ออกให้ (ลงนามตามเอกสาร)",
      steps: ["สมัคร Open Platform", "ยืนยัน developer/ธุรกิจ", "ขอ test key", "ขอ production key หลังทดสอบ"],
    },
    capabilities: ["สร้างคำสั่งพัสดุ", "ติดตามสถานะ", "คิดค่าส่ง", "ยกเลิก", "ใบปะหน้า"],
    approval: {
      requirement: "ต้องลงทะเบียนและผ่าน developer certification ของ J&T",
      limits: ["ต้องมีข้อตกลงการใช้งาน", "rate limit ตามบัญชี", "บริการ/พื้นที่ขึ้นกับประเทศ"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "dhl",
    name: "DHL",
    legalName: "DHL Express — Developer Portal",
    monogram: "DH",
    brandColor: "#ffcc00",
    origin: "INTL",
    category: "logistics",
    benefit: "สร้าง shipment ระหว่างประเทศ ใบปะหน้า และติดตามพัสดุ DHL",
    website: "https://www.dhl.com",
    developerPortal: "https://developer.dhl.com",
    docs: [
      { label: "Shipment tracking API", url: "https://developer.dhl.com/api-reference/shipment-tracking" },
      { label: "Express API", url: "https://developer.dhl.com/api-reference/dhl-express-mydhl-api" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "API key จาก developer portal + บัญชี DHL Express",
      steps: ["สมัคร developer portal", "สร้าง app ขอ API key", "ผูกบัญชีลูกค้า", "เรียก API"],
    },
    capabilities: ["quote", "shipment", "label", "tracking", "pickup"],
    approval: {
      requirement: "ต้องมีบัญชีลูกค้า DHL Express สำหรับอัตราและสร้างพัสดุจริง",
      limits: ["บาง API ต้องมีสิทธิ์บัญชี", "rate limit ต่อ key", "เงื่อนไขบริการตามประเทศ"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "fedex",
    name: "FedEx",
    legalName: "FedEx Developer Portal",
    monogram: "FX",
    brandColor: "#4d148c",
    origin: "INTL",
    category: "logistics",
    benefit: "เชื่อม Rate/Ship/Track ของ FedEx สำหรับพัสดุระหว่างประเทศ",
    website: "https://www.fedex.com",
    developerPortal: "https://developer.fedex.com",
    docs: [
      { label: "API catalog", url: "https://developer.fedex.com/api/en-us/catalog.html" },
      { label: "Authorization", url: "https://developer.fedex.com/api/en-us/catalog/authorization.html" },
    ],
    channels: ["API"],
    auth: {
      method: "OAuth 2.0 client credentials (API key + secret)",
      steps: ["สมัคร developer portal", "สร้าง project/app", "ขอ credential", "ผูกบัญชี FedEx"],
    },
    capabilities: ["rate quote", "ship", "label", "track", "pickup"],
    approval: {
      requirement: "ต้องมีบัญชี FedEx และ app ที่ลงทะเบียน",
      limits: ["production ต้องมีสิทธิ์บัญชี", "rate limit ต่อ app", "ข้อจำกัดบริการตามประเทศ"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "shippop",
    name: "Shippop",
    monogram: "SH",
    brandColor: "#00b2a9",
    origin: "TH",
    category: "logistics",
    benefit: "เชื่อมขนส่งหลายเจ้าผ่าน API เดียว พร้อมเปรียบเทียบราคาและใบปะหน้า",
    website: "https://www.shippop.com",
    developerPortal: "https://www.shippop.com/for-developers",
    docs: [
      { label: "API guide", url: "https://developers.shippop.com" },
      { label: "Postman collection", url: "https://www.postman.com/shippopdev/shippop-public-document" },
    ],
    channels: ["API", "Webhook"],
    auth: {
      method: "API key จากบัญชี Shippop Business",
      steps: ["สมัครบัญชีธุรกิจ", "ขอ API key (sandbox/production)", "เชื่อม endpoint inter.shippop.com", "ตั้ง webhook"],
    },
    capabilities: ["เปรียบเทียบราคา", "สร้างพัสดุ", "ใบปะหน้า", "ติดตาม", "หลายขนส่ง"],
    approval: {
      requirement: "ต้องมีบัญชี Shippop Business และ API key ที่ออกให้",
      limits: ["อัตราค่าส่งขึ้นกับบัญชี/ปริมาณ", "บริการขนส่งขึ้นกับพื้นที่", "rate limit ตามแพ็กเกจ"],
    },
    verifiedAt: "2026-12-02",
  },

  // ── ข้อมูลเศรษฐกิจ ────────────────────────────────────────────────────────
  {
    id: "bot-api",
    name: "ธนาคารแห่งประเทศไทย",
    legalName: "Bank of Thailand — BOT API",
    monogram: "BOT",
    brandColor: "#5b2c83",
    origin: "TH",
    category: "economic-data",
    benefit: "ดึงอัตราแลกเปลี่ยน ดอกเบี้ย และสถิติเศรษฐกิจไทยจากแหล่งทางการ",
    website: "https://www.bot.or.th",
    developerPortal: "https://portal.api.bot.or.th",
    docs: [
      { label: "BOT API catalogue", url: "https://portal.api.bot.or.th/portal/catalogue-products" },
      { label: "Statistics API", url: "https://portal.api.bot.or.th/portal/catalogue-products/statistics-1" },
    ],
    channels: ["API"],
    auth: {
      method: "สมัครบัญชี + subscribe API product แล้วใช้ token ใน Authorization header",
      steps: ["สมัครบน portal.api.bot.or.th (ระบบใหม่)", "สมัคร API product", "รับ token", "เรียก gateway.api.bot.or.th"],
    },
    capabilities: ["อัตราแลกเปลี่ยน", "อัตราดอกเบี้ย", "สถิติเศรษฐกิจ", "ผลประมูลตราสารหนี้", "วันหยุดสถาบันการเงิน"],
    approval: {
      requirement: "ลงทะเบียนผู้ใช้และสมัครใช้ API product (ฟรี)",
      limits: ["rate limit เช่น 200 calls/ชม. (exchange/interest) และ 2,000/ชม. (statistics)", "ระบบเดิม apiportal ปิด 31 ธ.ค. 2568", "ต้องอ้างอิงแหล่งข้อมูล"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "data-go-th",
    name: "data.go.th",
    legalName: "ศูนย์กลางข้อมูลเปิดภาครัฐ",
    monogram: "DG",
    brandColor: "#1f6feb",
    origin: "TH",
    category: "economic-data",
    benefit: "เข้าถึงชุดข้อมูลภาครัฐ (เศรษฐกิจ สังคม ธุรกิจ) ผ่าน CKAN API",
    website: "https://data.go.th",
    developerPortal: "https://data.go.th",
    docs: [
      { label: "CKAN API", url: "https://data.go.th/api/3/action/package_search" },
      { label: "คู่มือ API", url: "https://data.go.th/pages/api" },
    ],
    channels: ["API"],
    auth: {
      method: "ไม่ต้องยืนยันตัวตนสำหรับชุดข้อมูลเปิด (บางชุดต้องขอสิทธิ์)",
      steps: ["เรียก CKAN endpoint", "ระบุชุดข้อมูล/รูปแบบ", "อ้างอิงแหล่งที่มา"],
    },
    capabilities: ["ค้นหาชุดข้อมูล", "metadata", "ดาวน์โหลด CSV/JSON", "สถิติภาครัฐ"],
    approval: {
      requirement: "ชุดข้อมูลเปิดใช้ได้ทันที; ชุดข้อมูลจำกัดต้องยื่นขอหน่วยงานเจ้าของข้อมูล",
      limits: ["คุณภาพ/ความถี่ต่างกันตามหน่วยงาน", "rate limit ไม่รับประกัน", "ต้องปฏิบัติตามสัญญาอนุญาตของแต่ละชุด"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "world-bank",
    name: "World Bank",
    legalName: "World Bank Open Data API",
    monogram: "WB",
    brandColor: "#009fda",
    origin: "INTL",
    category: "economic-data",
    benefit: "เปรียบเทียบตัวชี้วัดเศรษฐกิจ/สังคมข้ามประเทศเพื่อวางแผนธุรกิจ",
    website: "https://data.worldbank.org",
    developerPortal: "https://datahelpdesk.worldbank.org",
    docs: [
      { label: "API documentation", url: "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392" },
      { label: "Indicators API", url: "https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?format=json" },
    ],
    channels: ["API"],
    auth: {
      method: "ไม่ต้องใช้ key (API สาธารณะ)",
      steps: ["เรียก api.worldbank.org/v2", "ระบุ country/indicator", "แคชผลลัพธ์ตามความเหมาะสม"],
    },
    capabilities: ["GDP/ประชากร", "ตัวชี้วัดรายประเทศ", "อนุกรมเวลา", "metadata"],
    approval: {
      requirement: "ไม่มีขั้นตอนอนุมัติ",
      limits: ["ข้อกำหนดการอ้างอิง (CC BY 4.0)", "ข้อมูลบางชุดล่าช้า 1–2 ปี", "ควรแคชเพื่อลดภาระ"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "imf",
    name: "IMF",
    legalName: "International Monetary Fund — Data API",
    monogram: "IMF",
    brandColor: "#004b7c",
    origin: "INTL",
    category: "economic-data",
    benefit: "ใช้ข้อมูล macroeconomic และเสถียรภาพการเงินระหว่างประเทศ",
    website: "https://www.imf.org",
    developerPortal: "https://data.imf.org",
    docs: [
      { label: "IMF Data", url: "https://data.imf.org" },
      { label: "SDMX API", url: "https://data.imf.org/en/Resource-Center/Downloads/API-Documentation" },
    ],
    channels: ["API"],
    auth: {
      method: "API สาธารณะ (บางชุดข้อมูลต้องลงทะเบียน)",
      steps: ["เลือก dataset", "เรียก SDMX endpoint", "อ้างอิงแหล่งข้อมูล"],
    },
    capabilities: ["GDP/เงินเฟ้อ", "ดุลการชำระเงิน", "หนี้สาธารณะ", "ตัวชี้วัดการเงิน"],
    approval: {
      requirement: "ชุดข้อมูลสาธารณะใช้ได้ทันทีตามเงื่อนไขการใช้งาน",
      limits: ["ข้อจำกัดการให้เครดิต", "บาง dataset มีรอบปรับปรุง", "โครงสร้าง SDMX ต้องเรียนรู้"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "oecd",
    name: "OECD",
    legalName: "OECD Data API (SDMX)",
    monogram: "OECD",
    brandColor: "#1c3f95",
    origin: "INTL",
    category: "economic-data",
    benefit: "เปรียบเทียบตัวชี้วัดเศรษฐกิจ สังคม และนวัตกรรมของประเทศ OECD",
    website: "https://data.oecd.org",
    developerPortal: "https://data.oecd.org/api/",
    docs: [
      { label: "API docs", url: "https://data.oecd.org/api/" },
      { label: "SDMX guide", url: "https://data.oecd.org/api/sdmx-json-documentation/" },
    ],
    channels: ["API"],
    auth: {
      method: "API สาธารณะ ไม่ต้องใช้ key",
      steps: ["เลือก dataset", "เรียก SDMX-JSON endpoint", "แคชผลลัพธ์"],
    },
    capabilities: ["ตัวชี้วัดเศรษฐกิจ", "การศึกษา", "นวัตกรรม", "สิ่งแวดล้อม"],
    approval: {
      requirement: "ไม่มีขั้นตอนอนุมัติ",
      limits: ["ต้องอ้างอิง OECD", "บางชุดข้อมูลจำกัดการเผยแพร่ต่อ", "rate limit ไม่รับประกัน"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "fred",
    name: "FRED",
    legalName: "Federal Reserve Economic Data",
    monogram: "FR",
    brandColor: "#0b5f8a",
    origin: "INTL",
    category: "economic-data",
    benefit: "เข้าถึงอนุกรมเวลเศรษฐกิจสหรัฐฯ/โลกสำหรับวิเคราะห์แนวโน้ม",
    website: "https://fred.stlouisfed.org",
    developerPortal: "https://fred.stlouisfed.org/docs/api/fred/",
    docs: [
      { label: "FRED API", url: "https://fred.stlouisfed.org/docs/api/fred/" },
      { label: "API key", url: "https://fredaccount.stlouisfed.org/apikeys" },
    ],
    channels: ["API"],
    auth: {
      method: "API key (ฟรี) ส่งเป็น query parameter",
      steps: ["สมัครบัญชี FRED", "ขอ API key", "เรียก /fred/series/observations", "แคชข้อมูล"],
    },
    capabilities: ["อนุกรมเวลา", "ตัวชี้วัดมหภาค", "อัตราดอกเบี้ย", "metadata/แหล่งที่มา"],
    approval: {
      requirement: "สมัครขอ API key ฟรี",
      limits: ["rate limit ต่อ key", "บางอนุกรมมีลิขสิทธิ์จากผู้ให้ข้อมูล", "ต้องอ้างอิงแหล่งข้อมูล"],
    },
    verifiedAt: "2026-12-02",
  },
  {
    id: "un-comtrade",
    name: "UN Comtrade",
    legalName: "UN Comtrade Database API",
    monogram: "UN",
    brandColor: "#009edb",
    origin: "INTL",
    category: "economic-data",
    benefit: "วิเคราะห์การนำเข้า–ส่งออกสินค้าระหว่างประเทศเพื่อหาตลาด",
    website: "https://comtradeplus.un.org",
    developerPortal: "https://comtradedeveloper.un.org",
    docs: [
      { label: "Developer portal", url: "https://comtradedeveloper.un.org" },
      { label: "API docs", url: "https://comtradedeveloper.un.org/apis" },
    ],
    channels: ["API"],
    auth: {
      method: "Subscription key (ฟรี) ผ่านพอร์ทัลผู้พัฒนา",
      steps: ["สมัคร developer portal", "ขอ subscription key", "เรียก API", "แคชผลตามเงื่อนไข"],
    },
    capabilities: ["มูลค่าการค้า", "สินค้าตาม HS code", "รายประเทศ", "รายปี/รายเดือน"],
    approval: {
      requirement: "ลงทะเบียนขอ key ฟรี",
      limits: ["rate limit ตามระดับ key", "ข้อมูลล่าช้าตามรอบรายงาน", "ต้องอ้างอิงแหล่งข้อมูล"],
    },
    verifiedAt: "2026-12-02",
  },
];
