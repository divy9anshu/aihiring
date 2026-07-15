"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/apiClient";
import { supabase } from "@/lib/supabaseClient";

const initialForm = {
  companyName: "",
  email: "",
  message: "",
  name: "",
  teamSize: "",
};

function ConsultationPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const consultationRequested = searchParams.get("requested") === "1";
  const sourcePage = searchParams.get("source") || "/";
  const [form, setForm] = useState(initialForm);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    consultationRequested
      ? "Consultation request received. Our team will contact you soon."
      : ""
  );
  const [submitted, setSubmitted] = useState(consultationRequested);

  useEffect(() => {
    let active = true;

    const prefill = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const user = session?.user ?? null;
        const metadata = user?.user_metadata ?? {};

        if (!active || !user) {
          return;
        }

        setForm((current) => ({
          ...current,
          companyName:
            current.companyName ||
            metadata.company_name ||
            metadata.company ||
            "",
          email: current.email || user.email || "",
          name:
            current.name ||
            metadata.full_name ||
            metadata.name ||
            "",
        }));
      } finally {
        if (active) {
          setLoadingProfile(false);
        }
      }
    };

    prefill();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatusMessage("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        router.push(
          `/register?role=recruiter&redirect=${encodeURIComponent(
            `/consultation?source=${encodeURIComponent(sourcePage)}`
          )}`
        );
        return;
      }

      const response = await apiFetch("/api/consultations/request", {
        body: JSON.stringify({
          ...form,
          sourcePage,
        }),
        method: "POST",
      });

      setSubmitted(true);
      setStatusMessage(
        response.message ||
          "Consultation request received. Our team will contact you soon."
      );
      setForm((current) => ({
        ...current,
        message: "",
        teamSize: "",
      }));
    } catch (error) {
      setStatusMessage(
        error instanceof Error
          ? error.message
          : "Unable to send your consultation request."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 pb-16 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[2rem] bg-slate-950 p-8 text-white shadow-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">
            Expert consultation
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
            Book a hiring strategy session with the AI Hiring team
          </h1>
          <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
            Share your team size, hiring goals, and the workflows you want to
            automate. We will review your request and reach out with the next
            available consultation slot.
          </p>

          <div className="mt-8 space-y-4">
            {[
              "Guided recruiter onboarding",
              "Credit and automation planning",
              "Resume matching workflow review",
            ].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200"
              >
                {item}
              </div>
            ))}
          </div>

          <p className="mt-8 text-xs uppercase tracking-[0.24em] text-slate-500">
            Request source
          </p>
          <p className="mt-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
            {sourcePage}
          </p>
        </section>

        <section className="rounded-[2rem] bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">
                Consultation request
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                This form stores your request in the backend after you sign in,
                so the team can follow up from your saved account record.
              </p>
            </div>
            <Link
              href="/pricing"
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Back to pricing
            </Link>
          </div>

          {statusMessage && (
            <div
              className={`mt-6 rounded-2xl px-4 py-3 text-sm ${
                submitted
                  ? "border border-emerald-100 bg-emerald-50 text-emerald-700"
                  : "border border-amber-100 bg-amber-50 text-amber-700"
              }`}
            >
              {statusMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-900">
                  Full name
                </span>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Divyanshu Kumar"
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-900">
                  Work email
                </span>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="team@company.com"
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-900">
                  Company name
                </span>
                <input
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="DrenzaAI"
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-900">
                  Team size
                </span>
                <input
                  name="teamSize"
                  value={form.teamSize}
                  onChange={handleChange}
                  placeholder="10-25 recruiters"
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-semibold text-slate-900">
                What do you want help with?
              </span>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="We want to automate shortlist review, recruiter workflows, and job publishing for our hiring team."
                className="mt-2 min-h-[180px] w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />
            </label>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                {loadingProfile
                  ? "Checking your profile for saved details..."
                  : "Sign in before sending so we can save your consultation request."}
              </p>
              <button
                type="submit"
                disabled={saving}
                className="rounded-2xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400"
              >
                {saving ? "Sending request..." : "Send consultation request"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

export default function ConsultationPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f8fc] px-4 pb-16 pt-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-[2rem] bg-white p-8 text-center shadow-sm">
            Loading consultation form...
          </div>
        </main>
      }
    >
      <ConsultationPageContent />
    </Suspense>
  );
}
