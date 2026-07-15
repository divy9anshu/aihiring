"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import JobWizardSidebar from "@/components/JobWizardSidebar";
import { apiFetch } from "@/lib/apiClient";
import { requireRole } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

const categories = [
  "Engineering",
  "Design",
  "Marketing",
  "Sales",
  "Customer Success",
  "Data",
];

const categoryKeywords = {
  "Customer Success": ["customer", "support", "success"],
  Data: ["data", "analytics", "sql", "machine learning", "analysis"],
  Design: ["design", "ux", "ui", "figma", "visual"],
  Engineering: ["engineer", "developer", "frontend", "backend", "software"],
  Marketing: ["marketing", "seo", "content", "growth", "brand"],
  Sales: ["sales", "account executive", "pipeline", "revenue"],
};

function predictCategory(form) {
  const text = `${form.title} ${form.description}`.toLowerCase();
  const scores = categories.map((category) => ({
    category,
    score: categoryKeywords[category].reduce(
      (count, keyword) => count + (text.includes(keyword) ? 1 : 0),
      0
    ),
  }));

  const best = scores.sort((a, b) => b.score - a.score)[0];

  return {
    confidence: best.score > 0 ? Math.min(0.95, 0.4 + best.score * 0.18) : 0.42,
    label: best.score > 0 ? best.category : "Engineering",
  };
}

const initialForm = {
  category: "",
  description: "",
  employmentType: "Full-time",
  location: "",
  salaryMax: "",
  salaryMin: "",
  title: "",
};

export default function PostJobPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [saving, setSaving] = useState(false);
  const [credits, setCredits] = useState(null);
  const [savedJobs, setSavedJobs] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);

  const loadJobs = async () => {
    const response = await apiFetch("/api/recruiter/jobs");
    setCredits(response.credits ?? null);
    setSavedJobs(response.jobs ?? []);
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        await requireRole("recruiter");
        if (!active) return;
        await loadJobs();
        if (!active) return;
        setReady(true);
      } catch {
        await supabase.auth.signOut();
        router.replace("/recruiter-login");
      }
    };

    initialize();

    return () => {
      active = false;
    };
  }, [router]);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handlePredictCategory = () => {
    if (!form.title || !form.description) {
      setStatusMessage("Add a title and description first.");
      return;
    }

    const result = predictCategory(form);
    setPrediction(result);
    setForm((current) => ({ ...current, category: result.label }));
    setStatusMessage("AI category suggestion updated.");
  };

  const handleSaveJob = async (status) => {
    if (!form.title || !form.description) {
      setStatusMessage("Title and description are required.");
      return;
    }

    setSaving(true);
    setStatusMessage("");

    try {
      const payload = {
        ...form,
        status,
      };

      const response = await apiFetch("/api/recruiter/jobs", {
        body: JSON.stringify(payload),
        method: "POST",
      });

      setCredits(response.credits ?? null);
      setSavedJobs(response.jobs ?? []);
      setStep(2);
      setForm(initialForm);
      setPrediction(null);
      setStatusMessage(response.message ?? "Job saved.");
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Unable to save job."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        Loading recruiter tools...
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <JobWizardSidebar step={step} />

      <main className="px-4 pb-10 pt-24 sm:px-6 md:pl-80 md:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/70 p-6 text-white shadow-2xl sm:p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-400">
                  Recruiter editor
                </p>
                <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
                  Create a job that feeds the automation pipeline
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
                  Posting here writes directly to the backend, stores skills for
                  ranking, and refreshes recruiter candidate matches
                  automatically.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">
                    Credits left
                  </p>
                  <p className="mt-2 text-lg font-bold text-white">
                    {credits?.balance ?? 0}
                  </p>
                </div>
                <button
                  onClick={() => router.push("/pricing")}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-700"
                >
                  Buy credits
                </button>
                <button
                  onClick={() => router.push("/recruiter-dashboard")}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-700"
                >
                  Back to dashboard
                </button>
              </div>
            </div>
          </div>

          {statusMessage && (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {statusMessage}
            </div>
          )}

          {step === 1 && (
            <section className="rounded-[2rem] border border-slate-800 bg-slate-900/70 p-6 text-white shadow-2xl sm:p-8">
              <div className="mb-5 grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">
                    Active publish cost
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    25 credits per active job
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                    Draft jobs
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    Saved without spending credits
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                    Trial balance
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {credits?.trialCredits ?? 100} demo credits
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-semibold text-slate-200">
                    Job title
                  </span>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Senior Product Designer"
                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-slate-200">
                    Category
                  </span>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-slate-200">
                    Location
                  </span>
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Remote or Bengaluru, IN"
                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-slate-200">
                    Employment type
                  </span>
                  <select
                    name="employmentType"
                    value={form.employmentType}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  >
                    {["Full-time", "Contract", "Remote", "Part-time"].map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-slate-200">
                    Minimum salary
                  </span>
                  <input
                    name="salaryMin"
                    value={form.salaryMin}
                    onChange={handleChange}
                    placeholder="120000"
                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-slate-200">
                    Maximum salary
                  </span>
                  <input
                    name="salaryMax"
                    value={form.salaryMax}
                    onChange={handleChange}
                    placeholder="160000"
                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </label>
              </div>

              <label className="mt-4 block">
                <span className="text-sm font-semibold text-slate-200">
                  Description
                </span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe responsibilities, success metrics, and the candidate profile you want."
                  className="mt-2 min-h-[220px] w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
              </label>

              <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto]">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                    AI category suggestion
                  </p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {prediction?.label ?? "No prediction yet"}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Confidence:{" "}
                    {prediction ? `${Math.round(prediction.confidence * 100)}%` : "--"}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <button
                    onClick={handlePredictCategory}
                    className="rounded-xl border border-yellow-400/30 bg-yellow-500/10 px-5 py-3 text-sm font-semibold text-yellow-200 transition hover:bg-yellow-500/20"
                  >
                    Predict category
                  </button>
                  <button
                    onClick={() => handleSaveJob("draft")}
                    className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                  >
                    {saving ? "Saving..." : "Save draft"}
                  </button>
                  <button
                    onClick={() => handleSaveJob("active")}
                    className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                  >
                    {saving ? "Publishing..." : "Publish job"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="rounded-[2rem] border border-slate-800 bg-slate-900/70 p-6 text-white shadow-2xl sm:p-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Saved jobs</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    These records are now stored in the backend and tied into
                    recruiter automation.
                  </p>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-700"
                >
                  Create another job
                </button>
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {savedJobs.length === 0 ? (
                  <p className="text-slate-400">No jobs saved yet.</p>
                ) : (
                  savedJobs.map((job) => (
                    <div
                      key={job.id}
                      className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold">{job.title}</h3>
                          <p className="mt-1 text-sm text-slate-400">
                            {job.category || "Uncategorized"} ·{" "}
                            {job.location || "Location not set"}
                          </p>
                        </div>
                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                          {job.status}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-6 text-slate-300">
                        {job.description}
                      </p>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl bg-slate-900 p-3">
                          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                            Applicants
                          </p>
                          <p className="mt-2 text-lg font-semibold">
                            {job.applicantCount ?? 0}
                          </p>
                        </div>
                        <div className="rounded-2xl bg-slate-900 p-3">
                          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                            Top AI match
                          </p>
                          <p className="mt-2 text-lg font-semibold">
                            {job.topMatchScore ?? 0}%
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3">
                        {job.google_search_url ? (
                          <a
                            href={job.google_search_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
                          >
                            Search on Google Jobs
                          </a>
                        ) : null}
                        {job.linkedin_search_url ? (
                          <a
                            href={job.linkedin_search_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
                          >
                            Search similar jobs on LinkedIn
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
