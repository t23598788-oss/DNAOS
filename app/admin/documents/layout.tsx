/**
 * OWNER LOCK — VERIFIED UI
 * Approved: 2026-12-08
 * Status: OWNER VERIFIED
 *
 * DO NOT MODIFY, DELETE, REPLACE OR REFACTOR.
 * ห้าม AI หรือ Agent แก้ไข Layout นี้
 * เว้นแต่ได้รับคำสั่งโดยตรงจากเจ้าของระบบ
 */

import type { ReactNode } from "react";

export default function DocumentsLayout({
  children,
}: { children: ReactNode }) {
  return (
    <div data-documents-view>
      <style>{`
        .dna-admin-shell:has([data-documents-view])
        > .dna-tool-access {
          display: none !important;
        }
        .dna-admin-shell:has([data-documents-view]) {
          grid-template-columns: minmax(0, 1fr) !important;
        }
        .dna-admin-shell:has([data-documents-view])
        > .dna-admin-content {
          grid-column: 1 / -1 !important;
          width: 100%;
          min-width: 0;
        }
      `}</style>
      {children}
    </div>
  );
}
