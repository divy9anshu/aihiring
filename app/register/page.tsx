"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AuthRole,
  destinationAfterLogin,
  getRequestedRedirect,
  normalizeRole,
  saveUserRole,
} from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

type RegisterRole = Extract<AuthRole, "candidate" | "recruiter">;

const roles: RegisterRole[] = ["candidate", "recruiter"];

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlRoleRaw = searchParams.get("role");
  const requestedRedirect = getRequestedRedirect(searchParams);
  const loginHref = requestedRedirect
    ? `/login?redirect=${encodeURIComponent(requestedRedirect)}`
    : "/login";
  
  const [role, setRole] = useState<RegisterRole>(() => {
    const urlRole = normalizeRole(urlRoleRaw);
    return urlRole === "candidate" || urlRole === "recruiter" ? urlRole : "candidate";
  });
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success" | "">("");

  const showMessage = (text: string, type: "error" | "success" | "" = "") => {
    setMessage(text);
    setMessageType(type);
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password.length < 6) {
      showMessage("Password must be at least 6 characters.", "error");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Passwords do not match.", "error");
      return;
    }

    setLoading(true);
    showMessage("Creating your account...");

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role,
        },
        emailRedirectTo: (() => {
          const callbackParams = new URLSearchParams({ role });
          if (requestedRedirect) {
            callbackParams.set("redirect", requestedRedirect);
          }
          return `${window.location.origin}/auth/callback?${callbackParams.toString()}`;
        })(),
      },
    });

    if (error) {
      setLoading(false);
      showMessage(error.message, "error");
      return;
    }

    if (data.user?.email) {
      await saveUserRole(data.user.email, role);
    }

    setLoading(false);

    if (data.session) {
      router.replace(destinationAfterLogin(role, requestedRedirect));
      return;
    }

    showMessage(
      "Account created. Check your email to confirm your account, then sign in.",
      "success"
    );
  };

  return (
    <main className="min-h-screen bg-[#f6f8f4] px-6 pb-14 pt-28 text-gray-950">
      <section className="mx-auto grid max-w-6xl overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm lg:grid-cols-[0.95fr_1.05fr]">
        <div className="p-6 sm:p-10">
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
            Create account
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-tight">
            Start with the right role
          </h1>
          <p className="mt-3 text-gray-600">
            Your selected role is saved in Supabase and used by the login pages.
          </p>

          <form onSubmit={handleRegister} className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1">
              {roles.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRole(item)}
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

            <label className="block">
              <span className="text-sm font-semibold text-gray-800">Full name</span>
              <input
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                placeholder="Your name"
              />
            </label>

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
                placeholder="At least 6 characters"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-gray-800">
                Confirm password
              </span>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                placeholder="Repeat password"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-700 px-5 py-3 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating..." : `Create ${role} account`}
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

          <p className="mt-6 text-sm text-gray-600">
            Already have an account?{" "}
            <Link href={loginHref} className="font-semibold text-emerald-700">
              Go to login
            </Link>
          </p>
        </div>

        <div className="relative hidden min-h-[720px] lg:block">
          <Image
            src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=80"
            alt="Modern hiring workspace"
            fill
            sizes="50vw"
            className="object-cover"
          />
        </div>
      </section>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f6f8f4] flex items-center justify-center">Loading...</div>}>
      <RegisterContent />
    </Suspense>
  );
}
