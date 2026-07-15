"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/apiClient";
import { requireRole } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

export default function RecruiterDashboard() {
  const router = useRouter();
  const loginHref = "/recruiter-login?redirect=/recruiter-dashboard";
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [dashboard, setDashboard] = useState({
    credits: null,
    jobs: [],
    recentJobs: [],
    shortlist: [],
    stats: {
      interviews: 0,
      newCandidates: 0,
      openRoles: 0,
    },
    user: {
      email: "",
      name: "",
    },
  });

  const loadDashboard = async () => {
    const response = await apiFetch("/api/recruiter/dashboard");
    setDashboard(response);
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        await requireRole("recruiter");
      } catch {
        void supabase.auth.signOut().catch((error) => {
          console.warn("Recruiter sign-out before redirect failed:", error);
        });
        router.replace(loginHref);
        return;
      }

      if (!active) return;

      try {
        await loadDashboard();
      } catch (error) {
        console.error("Failed to load dashboard:", error);
        setStatusMessage(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard data. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    initialize();

    return () => {
      active = false;
    };
  }, [loginHref, router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/recruiter-login");
  };

  const handleRefreshMatches = async () => {
    setRefreshing(true);
    setStatusMessage("");

    try {
      const response = await apiFetch("/api/automation/recompute", {
        body: JSON.stringify({ scope: "all" }),
        method: "POST",
      });
      await loadDashboard();
      setStatusMessage(response.message ?? "AI matching refreshed.");
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Unable to refresh matches."
      );
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f6f8f4] px-6 pt-32 text-center">
        <p className="font-semibold text-gray-700">
          Loading recruiter dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f8f4] px-4 pb-14 pt-24 text-gray-950 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
                Recruiter workspace
              </p>
              <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
                Hiring dashboard
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
                Manage real jobs, monitor automated candidate ranking, and keep
                your shortlist updated without manual spreadsheet work.
              </p>
              <p className="mt-3 text-sm text-gray-500">
                Signed in as {dashboard.user.email}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Credits left
                </p>
                <p className="mt-2 text-lg font-bold text-emerald-900">
                  {dashboard.credits?.balance ?? 0}
                </p>
              </div>
              <button
                onClick={handleRefreshMatches}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
              >
                {refreshing ? "Refreshing..." : "Refresh AI matches"}
              </button>
              <button
                onClick={() => router.push("/post-job")}
                className="rounded-xl bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-black"
              >
                Post a job
              </button>
              <button
                onClick={() => router.push("/pricing")}
                className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Buy credits
              </button>
              <button
                onClick={handleSignOut}
                className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>

        {statusMessage && (
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {statusMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            { label: "Open roles", value: dashboard.stats.openRoles },
            { label: "Candidates in pipeline", value: dashboard.stats.newCandidates },
            { label: "Interviews", value: dashboard.stats.interviews },
          ].map((item) => (
            <article
              key={item.label}
              className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-3 text-3xl font-bold">{item.value}</p>
            </article>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold">Candidate shortlist</h2>
                <p className="mt-1 text-gray-600">
                  Ranked automatically from live jobs and candidate data.
                </p>
              </div>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                {dashboard.shortlist.length} candidates
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {dashboard.shortlist.length === 0 ? (
                <div className="rounded-2xl bg-gray-50 p-5 text-sm text-gray-600">
                  Publish a job and candidate matches will appear here after the
                  automation runs.
                </div>
              ) : (
                dashboard.shortlist.map((candidate) => (
                  <div
                    key={`${candidate.candidateId}-${candidate.targetRole}`}
                    className="rounded-2xl border border-gray-100 p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <p className="text-lg font-semibold text-gray-950">
                          {candidate.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {candidate.headline} · {candidate.location}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          Target role: {candidate.targetRole}
                        </p>
                        <p className="mt-3 text-sm leading-6 text-gray-600">
                          {candidate.reasonSummary}
                        </p>
                      </div>
                      <div className="shrink-0 rounded-2xl bg-emerald-50 px-4 py-3 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                          Match score
                        </p>
                        <p className="mt-2 text-2xl font-bold text-emerald-800">
                          {candidate.score}%
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {(candidate.matchedSkills ?? []).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold">Your posted jobs</h2>
                  <p className="mt-1 text-gray-600">
                    Every published role you create appears here.
                  </p>
                </div>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                  {dashboard.jobs.length} jobs
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {dashboard.jobs.length === 0 ? (
                  <div className="rounded-2xl bg-gray-50 p-5 text-sm text-gray-600">
                    No jobs posted yet.
                  </div>
                ) : (
                  dashboard.jobs.map((job) => (
                    <div key={job.id} className="rounded-2xl border border-gray-100 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-gray-950">{job.title}</p>
                          <p className="mt-1 text-sm text-gray-500">
                            {job.location || "Location not specified"} ·{" "}
                            {job.employment_type || "Full-time"}
                          </p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                          {job.status}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl bg-gray-50 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                            Applicants
                          </p>
                          <p className="mt-2 text-lg font-semibold text-gray-900">
                            {job.applicantCount}
                          </p>
                        </div>
                        <div className="rounded-2xl bg-gray-50 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                            Top AI match
                          </p>
                          <p className="mt-2 text-lg font-semibold text-gray-900">
                            {job.topMatchScore}%
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3">
                        {job.google_search_url ? (
                          <a
                            href={job.google_search_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                          >
                            Search on Google Jobs
                          </a>
                        ) : null}
                        {job.linkedin_search_url ? (
                          <a
                            href={job.linkedin_search_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                          >
                            View similar jobs on LinkedIn
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold">Recent live jobs</h2>
                  <p className="mt-1 text-gray-600">
                    Any recruiter can review the newest active jobs from across the platform here.
                  </p>
                </div>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                  {dashboard.recentJobs.length} jobs
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {dashboard.recentJobs.length === 0 ? (
                  <div className="rounded-2xl bg-gray-50 p-5 text-sm text-gray-600">
                    No live jobs are available yet.
                  </div>
                ) : (
                  dashboard.recentJobs.map((job) => (
                    <div key={`recent-${job.id}`} className="rounded-2xl border border-gray-100 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-gray-950">{job.title}</p>
                          <p className="mt-1 text-sm text-gray-500">
                            {job.company_name || "Hiring team"} · {job.location || "Location not specified"}
                          </p>
                        </div>
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          {job.employment_type || "Full-time"}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-6 text-gray-600">
                        {job.description?.length > 160
                          ? `${job.description.slice(0, 160)}...`
                          : job.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs uppercase tracking-[0.24em] text-gray-400">
                          Posted {new Date(job.created_at).toLocaleDateString()}
                        </span>
                        <div className="flex flex-wrap gap-3">
                          {job.google_search_url ? (
                            <a
                              href={job.google_search_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                            >
                              Search on Google Jobs
                            </a>
                          ) : null}
                          {job.linkedin_search_url ? (
                            <a
                              href={job.linkedin_search_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                            >
                              View on LinkedIn
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">
                Automation status
              </p>
              <p className="mt-3 text-sm leading-6 text-emerald-800">
                Every new job post recomputes candidate match scores so the
                shortlist stays current without manual refreshes.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/70 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-emerald-700">
                    Publish cost
                  </p>
                  <p className="mt-2 text-sm font-semibold text-emerald-900">
                    25 credits per active job
                  </p>
                </div>
                <div className="rounded-2xl bg-white/70 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-emerald-700">
                    Refresh cost
                  </p>
                  <p className="mt-2 text-sm font-semibold text-emerald-900">
                    8 credits for full dashboard refresh
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
