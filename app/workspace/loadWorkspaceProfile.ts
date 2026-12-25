"use server";

import { getAuthedUser } from "@/core/auth/session";
import { supabaseAdmin } from "@/services/supabase/queries";
import type { WorkspaceAccountProfile } from "./SettingsSidebar";

async function resolveVerifiedAccount() {
  const user = await getAuthedUser();

  if (!user || user.emailConfirmed !== true ||
      user.canonicalProfileId !== user.id) {
    return null;
  }

  return user;
}

export async function loadWorkspaceProfile():
  Promise<WorkspaceAccountProfile | null> {
  const user = await resolveVerifiedAccount();
  if (!user) return null;

  return loadProfileDetails(user);
}

async function loadProfileDetails(
  user: NonNullable<Awaited<ReturnType<typeof resolveVerifiedAccount>>>,
): Promise<WorkspaceAccountProfile> {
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

export async function loadWorkspaceAccountLifecycle() {
  const user = await resolveVerifiedAccount();
  if (!user) return null;

  return {
    avatar: {
      email: user.email,
      path: user.avatarPath ?? null,
    },
    profile: loadProfileDetails(user),
  };
}
