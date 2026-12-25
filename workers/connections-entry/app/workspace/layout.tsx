import type { ReactNode } from "react";

/**
 * Connections is an independent service. Its presentation must never inherit the
 * Workspace shell (inbox, account/org controls or command composer),
 * even when the visitor is authenticated.
 */
export default function ConnectionsWorkspaceLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
