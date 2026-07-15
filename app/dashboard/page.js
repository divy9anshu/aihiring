"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dashboardForRole, getUserRole } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Checking your session...");

  useEffect(() => {
    const initialize = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/login");
        return;
      }

      if (typeof window !== "undefined" && window.location.hash) {
        window.history.replaceState(null, "", "/dashboard");
      }

      const role = getUserRole(user) ?? "candidate";
      setMessage("Redirecting to your dashboard...");
      router.replace(dashboardForRole(role));
    };

    initialize();
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f8f4] px-6 text-center">
      <p className="text-lg font-semibold text-gray-700">{message}</p>
    </main>
  );
}
