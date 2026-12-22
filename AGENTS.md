<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Pricing domain

Before touching any file that adds, multiplies, or displays a price, read
`docs/PRICING_DOMAIN.md`. DNA OS is not the seller; it adds a 25% Platform
Commission on top of the partner's base price.

## Incremental Development and Version Control

- Inspect the existing registry before modifying capabilities.
- Preserve owner-accepted functional baselines.
- Do not reopen completed work without regression evidence.
- Isolate each change by capability, dependency and impact.
- Separate local commit validation from production release validation.
- Record existing unrelated failures without falsifying their status.
- Never bypass security, authorization or data integrity controls.
- Never overwrite another session's staged or working changes.
- Reuse existing governance and registry mechanisms.
- Production deployment requires verified release evidence,
  successful applicable gates and owner approval.
- Stop on risk to production, business data, financial transactions,
  credentials, tenant isolation or unauthorized changes.

## RETIRED — Workspace idle panels

ห้ามนำ UnifiedInbox, กล่องบัญชีและองค์กร,
กล่องสัญญาณบัญชี และข้อความแนะนำเหนือช่องพิมพ์
กลับมาแสดงในพื้นที่ Workspace กลางอีก
ให้รักษา InboxSidebar, API และระบบหลังบ้านเดิม
