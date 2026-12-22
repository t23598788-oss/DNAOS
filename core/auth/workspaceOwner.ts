/** Workspace owner predicate: checks the env-provided owner profile id against the authenticated user. */

import { SUPER_ADMIN_ONLY, type AuthedUser } from "./session";

export function isWorkspaceOwner(user: AuthedUser): boolean {
  const ownerProfileId = process.env.WORKSPACE_OWNER_PROFILE_ID;
  return Boolean(ownerProfileId) &&
    SUPER_ADMIN_ONLY.includes(user.role) &&
    user.resolvedBy === "id" &&
    user.canonicalProfileId === user.id &&
    user.id === ownerProfileId &&
    user.emailConfirmed === true;
}
