"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { apiFetch } from "@/lib/apiClient";
import { supabase } from "@/lib/supabaseClient";

async function getSessionWithTimeout(timeoutMs = 2500) {
  let timer;

  try {
    return await Promise.race([
      supabase.auth.getSession(),
      new Promise((resolve) => {
        timer = setTimeout(
          () => resolve({ data: { session: null } }),
          timeoutMs
        );
      }),
    ]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

function formatSalary(value) {
  if (!value) {
    return null;
  }

  if (value >= 1000000) {
    const lakhs = value / 100000;
    const formatted = Number.isInteger(lakhs) ? lakhs.toFixed(0) : lakhs.toFixed(1);
    return `INR ${formatted}L`;
  }

  return `$${Math.round(value / 1000)}k`;
}

export default function JobsPage() {
  const router = useRouter();
  const [applyingJobId, setApplyingJobId] = useState("");
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([
    "Full-time",
    "Contract",
    "Remote",
  ]);
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [session, setSession] = useState(null);
  const [salary, setSalary] = useState(250);
  const [search, setSearch] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [locationSearch, setLocationSearch] = useState("");

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const [sessionResult, jobsResult] = await Promise.allSettled([
          getSessionWithTimeout(),
          apiFetch("/api/jobs"),
        ]);
        const activeSession =
          sessionResult.status === "fulfilled"
            ? sessionResult.value?.data?.session ?? null
            : null;

        setSession(activeSession ?? null);

        if (jobsResult.status === "fulfilled") {
          setJobs(jobsResult.value.jobs ?? []);
        } else {
          setJobs([]);
          setStatusMessage(
            jobsResult.reason instanceof Error
              ? jobsResult.reason.message
              : "Unable to load jobs right now."
          );
        }

        if (activeSession?.user?.user_metadata?.role === "candidate") {
          void (async () => {
            try {
              const applications = await apiFetch("/api/candidate/applications");
              setAppliedJobIds(
                (applications.applications ?? []).map((application) => application.job_id)
              );
            } catch {
              setAppliedJobIds([]);
            }
          })();
        }
      } catch (error) {
        setJobs([]);
        setStatusMessage(
          error instanceof Error
            ? error.message
            : "Unable to load jobs right now."
        );
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, []);

  const handleApply = async (jobId) => {
    if (!session?.access_token || session?.user?.user_metadata?.role !== "candidate") {
      router.push("/candidate-login?redirect=/jobs");
      return;
    }

    setApplyingJobId(jobId);
    setStatusMessage("");

    try {
      const response = await apiFetch("/api/candidate/applications", {
        body: JSON.stringify({ jobId }),
        method: "POST",
      });
      setAppliedJobIds((current) =>
        current.includes(jobId) ? current : [...current, jobId]
      );
      setStatusMessage(response.message ?? "Application submitted successfully.");
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Unable to submit your application."
      );
    } finally {
      setApplyingJobId("");
    }
  };

  const handleTypeChange = (type) => {
    setSelectedTypes((current) =>
      current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type]
    );
  };

  const filteredJobs = jobs
    .filter((job) => {
      const title = (job.title || "").toLowerCase();
      const description = (job.description || "").toLowerCase();
      const location = (job.location || "").toLowerCase();
      const typeMatches =
        selectedTypes.length === 0 ||
        selectedTypes.includes(job.employment_type || "Full-time");
      const searchMatches =
        !search ||
        title.includes(search.toLowerCase()) ||
        description.includes(search.toLowerCase());
      const locationMatches =
        !locationSearch ||
        location.includes(locationSearch.toLowerCase());
      const salaryLimit =
        Number(salary) *
        ((job.salary_max ?? job.salary_min ?? 0) >= 1000000 ? 10000 : 1000);
      const salaryMatches =
        !job.salary_max || job.salary_max <= salaryLimit;
      const levelMatches =
        selectedLevel === "All" ||
        title.includes(selectedLevel.toLowerCase());

      return (
        typeMatches &&
        searchMatches &&
        locationMatches &&
        salaryMatches &&
        levelMatches
      );
    })
    .sort(
      (left, right) =>
        new Date(right.created_at || 0).getTime() -
        new Date(left.created_at || 0).getTime()
    );

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-24 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
            Job discovery
          </p>
          <h1 className="mt-3 text-3xl font-bold text-gray-950 sm:text-4xl">
            Recent live opportunities
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
            Browse the newest active jobs posted by recruiters and filter roles
            by title, location, employment type, and salary range.
          </p>
        </div>

        <div className="mb-8 grid gap-3 rounded-[2rem] bg-white p-4 shadow-sm lg:grid-cols-[1fr_1fr_auto]">
          <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-3">
            <Search size={18} className="text-gray-500" />
            <input
              placeholder="Job title or keyword"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-3">
            <MapPin size={18} className="text-gray-500" />
            <input
              placeholder="Location"
              value={locationSearch}
              onChange={(event) => setLocationSearch(event.target.value)}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <button
            onClick={() =>
              setStatusMessage(`Showing ${filteredJobs.length} job${filteredJobs.length === 1 ? "" : "s"} with the current filters.`)
            }
            className="rounded-2xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Search jobs
          </button>
        </div>

        {statusMessage && (
          <div className="mb-6 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {statusMessage}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
          <div className="space-y-6">
            <div className="rounded-[2rem] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">
                Refine selection
              </h2>

              <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                Job type
              </p>
              <div className="space-y-2 text-sm text-gray-700">
                {["Full-time", "Contract", "Remote", "Part-time"].map((type) => (
                  <label key={type} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(type)}
                      onChange={() => handleTypeChange(type)}
                    />
                    {type}
                  </label>
                ))}
              </div>

              <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                Salary range
              </p>
              <input
                type="range"
                min="80"
                max="250"
                value={salary}
                onChange={(event) => setSalary(event.target.value)}
                className="w-full accent-emerald-600"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>$80k</span>
                <span>$250k+</span>
              </div>

              <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                Experience level
              </p>
              <div className="flex flex-wrap gap-2">
                {["All", "Entry", "Senior", "Lead", "Director"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setSelectedLevel(item)}
                    className={`rounded-full px-3 py-1 text-sm transition ${
                      selectedLevel === item
                        ? "bg-emerald-700 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-emerald-100 bg-emerald-50 p-5 shadow-sm">
              <p className="font-semibold text-emerald-700">AI recommendation</p>
              <p className="mt-2 text-sm leading-6 text-emerald-800">
                Refresh your candidate profile and resume to improve personalized
                match scores across these roles.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-2xl font-semibold text-gray-950">
                Live opportunities
              </h2>
              <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-gray-600 shadow-sm">
                {filteredJobs.length} jobs
              </span>
            </div>

            {loading ? (
              <div className="rounded-[2rem] bg-white p-10 text-center text-gray-500 shadow-sm">
                Loading jobs...
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="rounded-[2rem] bg-white p-10 text-center text-gray-500 shadow-sm">
                No jobs match the current filters.
              </div>
            ) : (
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-[2rem] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-emerald-700">
                          {job.category || "General"}
                        </p>
                        <h3 className="mt-2 text-xl font-semibold text-gray-950">
                          {job.title}
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">
                          {job.company_name} · {job.location || "Location not specified"}
                        </p>
                      </div>
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                        {job.employment_type || "Full-time"}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-gray-600">
                      {(job.description || "").length > 180
                        ? `${job.description.slice(0, 180)}...`
                        : job.description || ""}
                    </p>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm font-semibold text-gray-900">
                        {job.salary_min && job.salary_max
                          ? `${formatSalary(job.salary_min)} - ${formatSalary(
                              job.salary_max
                            )}`
                          : "Compensation shared in interview"}
                      </p>
                      <span className="text-xs uppercase tracking-[0.24em] text-gray-400">
                        Posted {new Date(job.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <button
                        onClick={() => handleApply(job.id)}
                        disabled={applyingJobId === job.id || appliedJobIds.includes(job.id)}
                        className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                          appliedJobIds.includes(job.id)
                            ? "cursor-not-allowed bg-slate-100 text-slate-500"
                            : "bg-emerald-700 text-white hover:bg-emerald-800"
                        }`}
                      >
                        {appliedJobIds.includes(job.id)
                          ? "Already applied"
                          : applyingJobId === job.id
                            ? "Applying..."
                            : "Apply with latest resume"}
                      </button>

                      {job.google_search_url ? (
                        <a
                          href={job.google_search_url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-2xl border border-gray-200 px-4 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                        >
                          Search on Google Jobs
                        </a>
                      ) : null}

                      {job.linkedin_search_url ? (
                        <a
                          href={job.linkedin_search_url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-2xl border border-gray-200 px-4 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                        >
                          Search on LinkedIn
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
