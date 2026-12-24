"use client";

import { useAccountLifecycle } from "../AccountAvatarLifecycle";

import { usePathname } from "next/navigation";

import { WorkspaceFrame } from "./WorkspaceFrame";

export function WorkspaceHost() {
  const pathname = usePathname();
  const visible = pathname === "/workspace" ||
    pathname === "/workspace/";

  const { profile, checking, failed, generation } =
    useAccountLifecycle();

  return (
    <div hidden={!visible}>
      <WorkspaceFrame
        key={generation}
        accountProfile={profile}
        accountChecking={checking}
      />
      {failed && (
        <div role="alert" style={{
          position: "fixed",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 100
        }}>
          ตรวจสอบบัญชีไม่สำเร็จ
          <button onClick={() => window.location.reload()}>
            ลองใหม่
          </button>
        </div>
      )}
    </div>
  );
}
