/** Admin finance layout (Next.js layout with CSS scope rules). */

import type { ReactNode } from "react";

export default function FinanceLayout({
  children
}: { children: ReactNode }) {
  return (
    <div data-finance-view>
      <style>{`
        .dna-admin-shell:has([data-finance-view])
        > .dna-tool-access {
          display: none !important;
        }
        .dna-admin-shell:has([data-finance-view]) {
          grid-template-columns: minmax(0, 1fr) !important;
        }
        .dna-admin-shell:has([data-finance-view])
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
