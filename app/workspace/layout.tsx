import type { ReactNode } from "react";
import { WorkspaceHost } from "./WorkspaceHost";

export default function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <WorkspaceHost />
      {children}
    </>
  );
}
