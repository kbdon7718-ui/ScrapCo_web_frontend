"use client";

import { useEffect, useState } from "react";

import { getSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";

export type CustomerSession = {
  ready: boolean;
  token: string;
  userId: string;
  email: string;
};

const RECOVERY_FLAG = "scrapco_password_recovery";

/** Current Supabase customer session, kept in sync with sign-in / sign-out. */
export function useCustomerSession(): CustomerSession {
  const [session, setSession] = useState<CustomerSession>({ ready: false, token: "", userId: "", email: "" });

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    try {
      const supabase = getSupabaseBrowserClient();
      supabase.auth.getSession().then(({ data }) => {
        if (cancelled) return;
        const s = data.session;
        setSession({ ready: true, token: s?.access_token ?? "", userId: s?.user?.id ?? "", email: s?.user?.email ?? "" });
      });
      const { data } = supabase.auth.onAuthStateChange((event, s) => {
        if (event === "PASSWORD_RECOVERY") markPasswordRecovery();
        setSession({ ready: true, token: s?.access_token ?? "", userId: s?.user?.id ?? "", email: s?.user?.email ?? "" });
      });
      unsubscribe = () => data.subscription.unsubscribe();
    } catch {
      setSession((prev) => ({ ...prev, ready: true }));
    }

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  return session;
}

export function markPasswordRecovery() {
  try {
    window.sessionStorage.setItem(RECOVERY_FLAG, "1");
  } catch {
    // ignore
  }
}

export function isPasswordRecovery() {
  try {
    return window.sessionStorage.getItem(RECOVERY_FLAG) === "1";
  } catch {
    return false;
  }
}

export function clearPasswordRecovery() {
  try {
    window.sessionStorage.removeItem(RECOVERY_FLAG);
  } catch {
    // ignore
  }
}

export async function signOutCustomer() {
  try {
    await getSupabaseBrowserClient().auth.signOut();
  } catch {
    // ignore
  }
}
