/**
 * UsageScreen — ประวัติการใช้งานและปริมาณทรัพยากรของแต่ละบัญชี (UI-only)
 *
 * แสดงเฉพาะ "ปริมาณ" ตาม Interface Contract ใน usageContract.ts:
 * วันเวลา · บริการ · API requests · ข้อมูลรับ/ส่ง · ระยะเวลาประมวลผล ·
 * Tokens/Compute · ค่าใช้จ่ายตามหน่วยบริการ
 *
 * ยังไม่มีตัวเก็บ traffic หรือ Billing Engine ในรอบนี้ — เมื่อยังไม่มีข้อมูล
 * หน้าจอแสดงสถานะว่างตามจริง (ไม่สร้างตัวเลขปลอม) และอธิบายสัญญาข้อมูลให้
 * ผู้พัฒนาต่อได้ทันที
 */
import { LockKeyhole } from "lucide-react";
import {
  USAGE_COLUMNS,
  USAGE_PRIVACY_RULES,
  emptyUsage,
  formatBytes,
  formatCompute,
  formatDuration,
  formatThb,
  formatTokens,
  summarizeUsage,
  type UsageRecord,
} from "./usageContract";

/** มาตรฐานสีชุดเดียวกับ ToolPanel: #FFFFFF / #F7F7F5 / #202020 / #626262 / #D4D4D4 */
const CSS = `
.usage-screen{--us-paper:#ffffff;--us-data:#f7f7f5;--us-head:#ececea;--us-ink:#202020;--us-muted:#626262;--us-line:#d4d4d4;
  padding:0;width:100%;min-height:0;display:flex;flex-direction:column;gap:10px;
  font-family:var(--dna-font-base,'Sarabun',Tahoma,system-ui,sans-serif);color:var(--us-ink);background:var(--us-paper)}
.usage-screen>*{flex:0 0 auto}
/* การ์ดสรุป = พื้นที่ข้อมูล (พื้นเทาอ่อน) แยกจากพื้นหลักขาวชัดเจน */
.usage-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.usage-card{border:1px solid var(--us-line);border-radius:12px;background:var(--us-data);padding:9px 12px}
.usage-card dt{font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--us-muted);margin:0 0 4px}
.usage-card dd{margin:0;font-size:20px;font-weight:700;line-height:1.25;color:var(--us-ink);font-variant-numeric:tabular-nums}
.usage-card dd small{font-size:11px;font-weight:400;color:var(--us-muted);margin-left:4px}
.usage-panel{border:1px solid var(--us-line);border-radius:12px;background:var(--us-data);overflow:hidden}
.usage-panel__head{display:flex;align-items:baseline;gap:8px;padding:8px 12px;border-bottom:1px solid var(--us-line);background:var(--us-paper)}
.usage-panel__head h2{margin:0;font-size:14px;font-weight:700;color:var(--us-ink)}
.usage-panel__head span{font-size:11px;font-weight:500;color:var(--us-muted)}
.usage-table-wrap{overflow-x:auto}
.usage-table{width:100%;border-collapse:collapse;font-size:12px;min-width:860px;background:var(--us-data)}
.usage-table th{text-align:left;font-weight:700;font-size:10.5px;letter-spacing:.03em;color:var(--us-ink);padding:7px 10px;border-bottom:2px solid var(--us-line);white-space:nowrap;background:var(--us-head)}
.usage-table th.num,.usage-table td.num{text-align:right;font-variant-numeric:tabular-nums}
.usage-table td{padding:7px 10px;border-bottom:1px solid var(--us-line);vertical-align:top;color:var(--us-ink)}
.usage-table td.num{font-weight:600}
.usage-table tbody tr:last-child td{border-bottom:0}
.usage-empty{padding:16px 14px;text-align:center;color:var(--us-muted);font-size:12.5px;line-height:1.6}
.usage-empty strong{display:block;color:var(--us-ink);font-size:13.5px;font-weight:700;margin-bottom:4px}
.usage-contract{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px 14px;padding:10px 12px}
.usage-contract div{font-size:11.5px;line-height:1.5}
.usage-contract b{display:block;font-weight:700;font-size:12px;color:var(--us-ink)}
.usage-contract span{color:var(--us-muted)}
.usage-privacy{display:flex;gap:9px;padding:10px 12px;border:1px solid var(--us-line);border-radius:12px;background:var(--us-data);font-size:12px;line-height:1.55;color:var(--us-muted)}
.usage-privacy strong{color:var(--us-ink);font-weight:700}
.usage-privacy svg{width:15px;height:15px;flex:0 0 15px;margin-top:2px;color:var(--us-muted)}
.usage-privacy ul{margin:4px 0 0;padding-left:16px}
.usage-privacy li{margin:1px 0}
`;

export function UsageScreen({
  accountId,
  records = emptyUsage(accountId),
}: {
  accountId: string;
  records?: UsageRecord[];
}) {
  const totals = summarizeUsage(records);
  const dataBytes = totals.bytesIn + totals.bytesOut;

  return (
    <div className="usage-screen" aria-label={`ประวัติการใช้งานและปริมาณทรัพยากร${accountId ? ` · บัญชี ${accountId}` : ""}`}>
      <style>{CSS}</style>

      <dl className="usage-cards">
        <div className="usage-card"><dt>API Requests</dt><dd>{totals.requests.toLocaleString("th-TH")}</dd></div>
        <div className="usage-card"><dt>ข้อมูลรับ–ส่ง</dt><dd>{formatBytes(dataBytes)}</dd></div>
        <div className="usage-card"><dt>ระยะเวลาประมวลผล</dt><dd>{formatDuration(totals.durationMs)}</dd></div>
        <div className="usage-card"><dt>Tokens</dt><dd>{formatTokens(records.length ? totals.tokens : null)}</dd></div>
        <div className="usage-card"><dt>Compute</dt><dd>{formatCompute(records.length ? totals.computeSeconds : null)}</dd></div>
        <div className="usage-card"><dt>ค่าใช้จ่ายรวม</dt><dd>{formatThb(totals.costThb)}<small>บาท</small></dd></div>
      </dl>

      <section className="usage-panel" aria-label="รายการใช้งาน">
        <div className="usage-panel__head">
          <h2>รายการใช้งาน</h2>
          <span>{records.length.toLocaleString("th-TH")} รายการ</span>
        </div>
        <div className="usage-table-wrap">
          <table className="usage-table">
            <thead>
              <tr>
                {USAGE_COLUMNS.map((col) => (
                  <th key={col.key} className={col.align === "right" ? "num" : undefined} title={col.hint}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={USAGE_COLUMNS.length}>
                    <div className="usage-empty">
                      <strong>ยังไม่มีข้อมูลการใช้งาน</strong>
                      ระบบยังไม่เริ่มเก็บ traffic และยังไม่มี Billing Engine ในรอบนี้ —
                      ตารางนี้พร้อมรับข้อมูลตามสัญญาด้านล่างทันทีเมื่อตัวเก็บข้อมูลเริ่มทำงาน
                    </div>
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.id}>
                    <td>{new Date(r.occurredAt).toLocaleString("th-TH")}</td>
                    <td>{r.serviceLabel}</td>
                    <td className="num">{r.requests.toLocaleString("th-TH")}</td>
                    <td className="num">{formatBytes(r.bytesIn)}</td>
                    <td className="num">{formatBytes(r.bytesOut)}</td>
                    <td className="num">{formatDuration(r.durationMs)}</td>
                    <td className="num">{formatTokens(r.tokens)}</td>
                    <td className="num">{formatCompute(r.computeSeconds)}</td>
                    <td>{r.unit}</td>
                    <td className="num">{formatThb(r.costThb)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="usage-panel" aria-label="สัญญาข้อมูลการใช้งาน">
        <div className="usage-panel__head">
          <h2>Interface Contract</h2>
          <span>ฟิลด์ที่ UI นี้รองรับ</span>
        </div>
        <div className="usage-contract">
          {USAGE_COLUMNS.map((col) => (
            <div key={col.key}>
              <b>{col.label}</b>
              <span>{col.hint}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="usage-privacy">
        <LockKeyhole aria-hidden="true" />
        <div>
          <strong>ทะเบียนนี้วัดปริมาณการใช้ทรัพยากร ไม่ได้ติดตามพฤติกรรมมนุษย์</strong>
          <ul>
            {USAGE_PRIVACY_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
