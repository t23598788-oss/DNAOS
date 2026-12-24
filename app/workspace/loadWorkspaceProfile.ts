"use server";

import { getAuthedUser } from "@/core/auth/session";
import { supabaseAdmin } from "@/services/supabase/queries";
import type { WorkspaceAccountProfile } from "./SettingsSidebar";

export async function loadWorkspaceProfile():
  Promise<WorkspaceAccountProfile | null> {
  const user = await getAuthedUser();

  if (!user || user.emailConfirmed !== true ||
      user.canonicalProfileId !== user.id) {
    return null;
  }

  const { data: identity, error } = await supabaseAdmin()
    .from("identities")
    .select("display_name")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  return {
    email: user.email,
    avatarPath: user.avatarPath ?? null,
    emailConfirmed: user.emailConfirmed,
    displayName: identity?.display_name ?? null,
    displayNameUnavailable: Boolean(error),
  };
}
