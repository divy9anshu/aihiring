"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { dashboardForRole, getUserRole } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("Checking admin access...");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      setLoading(false);
      setMessage(error?.message ?? "Login failed.");
      return;
    }

    const role = await getUserRole(data.user);

    if (role !== "admin") {
      await supabase.auth.signOut();
      setLoading(false);
      setMessage("This page is only for admin accounts.");
      return;
    }

    router.push(dashboardForRole(role));
  };

  return (
    <main className="min-h-screen bg-[#f6f8f4] px-6 pt-28 text-gray-950">
      <section className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
          Admin access
        </p>
        <h1 className="mt-3 text-3xl font-bold">Admin login</h1>

        <form onSubmit={login} className="mt-8 space-y-4">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
          />
          <button
            disabled={loading}
            className="w-full rounded-lg bg-emerald-700 px-5 py-3 font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-gray-600">{message}</p>}
      </section>
    </main>
  );
}
