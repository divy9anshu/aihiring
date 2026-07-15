"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  assignMissingUserRole,
  AuthRole,
  destinationAfterLogin,
  getRequestedRedirect,
  getUserRole,
} from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

type LoginRole = Extract<AuthRole, "candidate" | "recruiter">;

const copy = {
  candidate: {
    eyebrow: "Candidate access",
    title: "Candidate login",
    subtitle: "Sign in to manage your profile, resume, and applications.",
    button: "Sign in as candidate",
    image:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Candidate preparing for an interview",
    registerText: "Create candidate account",
  },
  recruiter: {
    eyebrow: "Recruiter access",
    title: "Recruiter login",
    subtitle: "Sign in to review candidates, roles, and hiring activity.",
    button: "Sign in as recruiter",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Recruiters reviewing applications together",
    registerText: "Create recruiter account",
  },
};

export default function RoleLoginForm({ initialRole = "candidate" }: { initialRole?: LoginRole }) {
  const router = useRouter();
  const [role, setRole] = useState<LoginRole>(initialRole);
  const details = copy[role];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success" | "">("");

  const showMessage = (text: string, type: "error" | "success" | "" = "") => {
    setMessage(text);
    setMessageType(type);
  };

  const readRequestedRedirect = () => {
    if (typeof window === "undefined") return null;

    return getRequestedRedirect(new URLSearchParams(window.location.search));
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    showMessage("Checking your account...");

    await supabase.auth.signOut();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      setLoading(false);
      showMessage(error?.message ?? "Login failed. Please try again.", "error");
      return;
    }

    let actualRole = await getUserRole(data.user);

    if (!actualRole) {
      const roleResult = await assignMissingUserRole(data.user, role);
      actualRole = roleResult.role;

      if (!actualRole) {
        await supabase.auth.signOut();
        setLoading(false);
        showMessage(
          roleResult.error ?? "Could not save a role for this account.",
          "error"
        );
        return;
      }
    }

    if (actualRole !== role) {
      await supabase.auth.signOut();
      setLoading(false);
      showMessage(`Please use the ${actualRole} login page for this account.`, "error");
      return;
    }

    showMessage("Login successful. Redirecting...", "success");
    router.replace(destinationAfterLogin(actualRole, readRequestedRedirect()));
  };

  return (
    <main className="min-h-screen pt-20 bg-[#f6f8f4] text-gray-950">
      <section className="grid min-h-[calc(100vh-5rem)] grid-cols-1 lg:grid-cols-[1fr_1.05fr]">
        <div className="flex items-center px-6 py-10 sm:px-10 lg:px-16">
          <div className="w-full max-w-md">
            <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
              {details.eyebrow}
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight text-gray-950">
              {details.title}
            </h1>
            <p className="mt-3 text-base leading-7 text-gray-600">
              {details.subtitle}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1">
              {(["candidate", "recruiter"] as LoginRole[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setRole(item);
                    setMessage("");
                  }}
                  className={`rounded-lg px-4 py-3 text-sm font-bold capitalize transition ${
                    role === item
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <form onSubmit={handleLogin} className="mt-8 space-y-4">
              <label className="block">
                <span className="text-sm font-semibold text-gray-800">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                  placeholder="you@example.com"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-gray-800">Password</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                  placeholder="Your password"
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-emerald-700 px-5 py-3 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : details.button}
              </button>
            </form>

            {message && (
              <p
                className={`mt-5 rounded-lg px-4 py-3 text-sm ${
                  messageType === "error"
                    ? "bg-red-50 text-red-700"
                    : messageType === "success"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-gray-100 text-gray-700"
                }`}
                role="status"
              >
                {message}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-2 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between">
              <Link href={`/register?role=${role}`} className="font-semibold text-emerald-700">
                {details.registerText}
              </Link>
            </div>
          </div>
        </div>

        <div className="relative min-h-[340px] lg:min-h-full">
          <Image
            src={details.image}
            alt={details.imageAlt}
            fill
            className="object-cover"
          />
        </div>
      </section>
    </main>
  );
}
