"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { createBrowserSupabase } from "@/services/supabase/browser";

import {
  clearWorkspaceAvatarCache,
  retainWorkspaceAvatarAccount,
  resolveWorkspaceAvatar,
} from "@/core/runtime/accountAvatarCache";

import { loadWorkspaceAccountLifecycle } from "./workspace/loadWorkspaceProfile";
import type { WorkspaceAccountProfile } from "./workspace/SettingsSidebar";

type AccountLifecycleState = {
  profile: WorkspaceAccountProfile | null;
  checking: boolean;
  failed: boolean;
  generation: number;
  avatar: { email: string; path: string; url: string } | null;
};

const AccountLifecycleContext =
  createContext<AccountLifecycleState | null>(null);

export function useAccountLifecycle() {
  const context = useContext(AccountLifecycleContext);

  if (!context) {
    throw new Error("Account lifecycle provider is missing");
  }

  return context;
}

export function AccountAvatarLifecycle({
  children,
}: {
  children: ReactNode;
}) {
  const [profile, setProfile] =
    useState<WorkspaceAccountProfile | null>(null);
  const [checking, setChecking] = useState(true);
  const [failed, setFailed] = useState(false);

  const [generation, setGeneration] = useState(0);
  const [avatar, setAvatar] = useState<{
    email: string;
    path: string;
    url: string;
  } | null>(null);

  useEffect(() => {


    let active = true;
    let revision = 0;
    let accountId: string | null | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let loggingOut = false;

    function resetAccount() {
      revision++;
      setAvatar(null);
      setProfile(null);
      setChecking(true);
      setFailed(false);
      setGeneration(value => value + 1);
    }

    async function verifyAccount() {
      const request = ++revision;

      try {
        const result = await loadWorkspaceAccountLifecycle();
        if (!active || request !== revision) return;

        if (!result) {
          clearWorkspaceAvatarCache();
          setAvatar(null);
          setProfile(null);
          setChecking(false);
          setFailed(false);
          return;
        }

        const { email, path } = result.avatar;

        if (email && path) {
          void resolveWorkspaceAvatar(email, path).then(entry => {
            if (!active || request !== revision || !entry) return;
            setAvatar({ email, path, url: entry.url });
          });
        }

        const profile = await result.profile;
        if (!active || request !== revision) return;
        setProfile(profile);
        setChecking(false);
        setFailed(false);
      } catch {
        if (!active || request !== revision) return;
        resetAccount();
        setFailed(true);
      }
    }

    const supabase = createBrowserSupabase();

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        if (!active || loggingOut) return;


        const nextId = session?.user.id ?? null;

        if (accountId === nextId &&
            event !== "USER_UPDATED" &&
            event !== "SIGNED_OUT") return;

        if (accountId !== undefined && accountId !== nextId) {
          clearWorkspaceAvatarCache();
        }

        accountId = nextId;
        resetAccount();

        if (session?.user.email) {
          retainWorkspaceAvatarAccount(session.user.email);
        } else {
          clearWorkspaceAvatarCache();
        }

        if (timer !== undefined) clearTimeout(timer);

        if (event === "SIGNED_OUT") {
          setChecking(false);
          return;
        }

        timer = setTimeout(() => {
          if (active && !loggingOut) void verifyAccount();
        }, 0);
      });

    function handleLogout() {
      loggingOut = true;
      clearWorkspaceAvatarCache();
      if (timer !== undefined) clearTimeout(timer);
      resetAccount();
    }

    window.addEventListener("dna:logout-start", handleLogout);

    return () => {
      active = false;
      revision++;
      if (timer !== undefined) clearTimeout(timer);
      subscription.unsubscribe();
      window.removeEventListener("dna:logout-start", handleLogout);
    };
  }, []);


  return (
    <AccountLifecycleContext.Provider
      value={{ profile, checking, failed, generation, avatar }}
    >
      {children}
    </AccountLifecycleContext.Provider>
  );
}
