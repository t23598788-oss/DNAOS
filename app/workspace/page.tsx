import { getAuthedUser } from "@/core/auth/session";
import { WorkspaceFrame } from "./WorkspaceFrame";
import { supabaseAdmin } from "@/services/supabase/queries";

export default async function WorkspacePage() {
  const user = await getAuthedUser();

  if (!user || user.emailConfirmed !== true || user.canonicalProfileId !== user.id) {
    return <WorkspaceFrame accountProfile={null} />;
  }

  const { data: identity, error } = await supabaseAdmin()
    .from("identities")
    .select("display_name")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  return (
    <WorkspaceFrame
      accountProfile={{
        email: user.email,
        emailConfirmed: user.emailConfirmed,
        displayName: identity?.display_name ?? null,
        displayNameUnavailable: Boolean(error),
      }}
    />
  );
}
