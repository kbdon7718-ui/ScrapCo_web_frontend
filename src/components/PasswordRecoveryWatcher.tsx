"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";
import { markPasswordRecovery } from "@/lib/useCustomerSession";

/**
 * A password-reset e-mail link can land on any page (Supabase falls back to
 * the site URL). When the recovery session is detected, send the customer to
 * the page that lets them choose a new password.
 */
export default function PasswordRecoveryWatcher() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const search = typeof window !== "undefined" ? window.location.search : "";
    // Only start Supabase on pages that actually carry an auth callback.
    if (!/type=recovery|access_token|code=/.test(hash + search)) return undefined;

    let unsubscribe: (() => void) | null = null;
    try {
      const { data } = getSupabaseBrowserClient().auth.onAuthStateChange((event) => {
        if (event !== "PASSWORD_RECOVERY") return;
        markPasswordRecovery();
        if (pathname !== "/my-pickups") router.replace("/my-pickups");
      });
      unsubscribe = () => data.subscription.unsubscribe();
    } catch {
      // Supabase not configured
    }
    return () => unsubscribe?.();
  }, [pathname, router]);

  return null;
}
