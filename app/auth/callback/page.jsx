"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  assignMissingUserRole,
  destinationAfterLogin,
  getRequestedRedirect,
  getUserRole,
  normalizeRole,
} from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

export default function CallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Completing sign in...");
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const handleUser = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.slice(1));
        const urlRole = normalizeRole(params.get("role"));
        const urlRedirect = getRequestedRedirect(params);
        const authCode = params.get("code");
        const authError =
          params.get("error_description") ||
          params.get("error") ||
          hashParams.get("error_description") ||
          hashParams.get("error");
        const hashAccessToken = hashParams.get("access_token");
        const hashRefreshToken = hashParams.get("refresh_token");

        const requestedRole = urlRole ?? "candidate";
        const requestedRedirect = urlRedirect;

        if (authError) {
          throw new Error(decodeURIComponent(authError));
        }

        let user = null;

        if (authCode) {
          setMessage("Finalizing sign in...");
          const { data, error } = await supabase.auth.exchangeCodeForSession(authCode);

          if (error) {
            throw error;
          }

          user = data.session?.user ?? null;
        }

        if (!user && hashAccessToken && hashRefreshToken) {
          setMessage("Restoring session...");
          const { data, error } = await supabase.auth.setSession({
            access_token: hashAccessToken,
            refresh_token: hashRefreshToken,
          });

          if (error) {
            throw error;
          }

          user = data.user ?? data.session?.user ?? null;
        }

        if (!user) {
          const { data, error } = await supabase.auth.getUser();

          if (error) {
            throw error;
          }

          user = data.user;
        }

        if (!user) {
          setMessage("Session expired. Please sign in again.");
          router.replace("/login");
          return;
        }

        if (window.location.hash || authCode) {
          window.history.replaceState(null, "", window.location.pathname);
        }

        let role = await getUserRole(user);

        if (!role) {
          const result = await assignMissingUserRole(user, requestedRole);
          role = result.role;
        }

        if (!role) {
          setMessage("Role missing. Contact support.");
          window.setTimeout(() => {
            router.replace("/login");
          }, 1200);
          return;
        }

        router.replace(destinationAfterLogin(role, requestedRedirect));
      } catch (error) {
        console.error(error);
        setMessage(error instanceof Error ? error.message : "Login failed. Try again.");
        window.setTimeout(() => {
          router.replace("/login");
        }, 1500);
      }
    };

    handleUser();
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <p className="text-center text-lg font-semibold">{message}</p>
    </main>
  );
}
