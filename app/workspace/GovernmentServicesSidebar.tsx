"use client";

import { X } from "lucide-react";
import { GovernmentServicesScreen } from "./government-services/GovernmentServicesScreen";

export function GovernmentServicesSidebar({ onClose, preview = false }: { onClose: () => void; preview?: boolean }) {
  return (
    <aside className="workspace-sidebar gov-services-sidebar" aria-label="บริการภาครัฐ">
      <div className="sb-head">
        <div>
          <div className="sb-title">บริการภาครัฐ</div>
        </div>
        <button
          type="button"
          className="sb-close"
          onClick={onClose}
          aria-label="ปิดบริการภาครัฐ"
          data-tooltip="ปิด"
          data-tooltip-pos="bottom"
        >
          <X />
        </button>
      </div>
      <div className="sb-body" style={{ overflow: "auto" }}>
        <GovernmentServicesScreen preview={preview} />
      </div>
    </aside>
  );
}
