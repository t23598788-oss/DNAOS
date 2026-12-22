/**
 * OWNER LOCK — VERIFIED UI
 * Approved: 2026-12-08
 * Status: OWNER VERIFIED
 *
 * DO NOT MODIFY, DELETE, REPLACE OR REFACTOR.
 * DO NOT RESTORE SIDEBAR OR dna-tool-access.
 * KEEP FULL-WIDTH LAYOUT.
 * OWNER APPROVAL REQUIRED FOR ANY CHANGE.
 */

import type { ReactNode } from "react";

export default function PitsLayout({
  children
}: { children: ReactNode }) {
  return (
    <div data-pits-view>
      <style>{`
        .dna-admin-shell:has([data-pits-view])
        > .dna-tool-access {
          display: none !important;
        }

        .dna-admin-shell:has([data-pits-view]) {
          grid-template-columns: minmax(0, 1fr) !important;
        }

        .dna-admin-shell:has([data-pits-view])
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
