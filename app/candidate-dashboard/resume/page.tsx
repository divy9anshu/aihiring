"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CandidateSidebar from "@/components/CandidateSidebar";
import { apiFetch } from "@/lib/apiClient";
import { requireRole } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

type ResumeResponse = {
  credits: {
    balance: number;
    totalPurchased: number;
    totalSpent: number;
    trialCredits: number;
  } | null;
  latestResume: {
    id?: string;
    file_name: string;
    file_size: number;
    parsing_status: string;
    uploaded_at: string;
  } | null;
  model?: {
    accuracy?: number;
    kaggle_source?: string;
    modelVersion?: string;
    record_count?: number;
  } | null;
  parsingResult: {
    certifications?: string[];
    education?: string[];
    experience?: string[];
    projects?: string[];
    skills?: string[];
    suggestions?: string[];
    summary?: string;
  } | null;
  recommendedJobs: Array<{
    company: string;
    jobId: string;
    matchedSkills: string[];
    score: number;
    title: string;
  }>;
  resumeHistory: Array<{
    file_name: string;
    id: string;
    parsing_status: string;
    uploaded_at: string;
  }>;
};

export default function ResumePage() {
  const router = useRouter();
  const loginHref = "/candidate-login?redirect=/candidate-dashboard/resume";
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [credits, setCredits] = useState<ResumeResponse["credits"]>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [latestResume, setLatestResume] = useState<ResumeResponse["latestResume"]>(null);
  const [modelMeta, setModelMeta] = useState<ResumeResponse["model"]>(null);
  const [parsingResult, setParsingResult] = useState<ResumeResponse["parsingResult"]>(
    null
  );
  const [recommendedJobs, setRecommendedJobs] = useState<
    ResumeResponse["recommendedJobs"]
  >([]);
  const [resumeHistory, setResumeHistory] = useState<ResumeResponse["resumeHistory"]>(
    []
  );

  const extractedSections = [
    { items: parsingResult?.experience ?? [], label: "Experience" },
    { items: parsingResult?.education ?? [], label: "Education" },
    { items: parsingResult?.projects ?? [], label: "Projects" },
    { items: parsingResult?.certifications ?? [], label: "Certifications" },
  ];

  const loadResumePage = async () => {
    const response = await apiFetch<ResumeResponse>("/api/candidate/resume");
    setCredits(response.credits ?? null);
    setLatestResume(response.latestResume);
    setModelMeta(response.model ?? null);
    setParsingResult(response.parsingResult);
    setRecommendedJobs(response.recommendedJobs ?? []);
    setResumeHistory(response.resumeHistory ?? []);
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        await requireRole("candidate");
      } catch {
        void supabase.auth.signOut().catch((error) => {
          console.warn("Candidate sign-out before resume redirect failed:", error);
        });
        router.replace(loginHref);
        return;
      }

      if (!active) return;

      try {
        await loadResumePage();
      } catch (error) {
        console.error("Failed to load resume workspace:", error);
        setStatusMessage(
          error instanceof Error
            ? error.message
            : "Failed to load resume data. Please try again."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    initialize();

    return () => {
      active = false;
    };
  }, [loginHref, router]);

  const handleUpload = async () => {
    if (!selectedFile) {
      setStatusMessage("Choose a resume file before uploading.");
      return;
    }

    setUploading(true);
    setStatusMessage("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      const response = await apiFetch<ResumeResponse & { message?: string }>(
        "/api/candidate/resume",
        {
          body: formData,
          method: "POST",
        }
      );

      setCredits(response.credits ?? null);
      setLatestResume(response.latestResume);
      setModelMeta(response.model ?? null);
      setParsingResult(response.parsingResult);
      setRecommendedJobs(response.recommendedJobs ?? []);
      setResumeHistory(response.resumeHistory ?? []);
      setSelectedFile(null);
      setStatusMessage(response.message ?? "Resume uploaded and parsed.");
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Resume upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 pt-32 text-center">
        <p className="font-semibold text-gray-700">Loading resume workspace...</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <CandidateSidebar completion={latestResume ? 100 : 55} />

      <main className="px-4 pb-10 pt-24 sm:px-6 lg:ml-64 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Resume management
                </p>
                <h1 className="mt-3 text-3xl font-bold text-gray-950 sm:text-4xl">
                  Keep your resume ready for automation
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600 sm:text-base">
                  Upload a new version whenever your experience changes. The backend
                  stores the file, parses the content, and refreshes job match
                  scores automatically.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                    Credits left
                  </p>
                  <p className="mt-2 text-lg font-bold text-emerald-900">
                    {credits?.balance ?? 0}
                  </p>
                </div>
                <button
                  onClick={() => router.push("/pricing")}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
                >
                  Buy more credits
                </button>
              </div>
            </div>
          </div>

          {statusMessage && (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {statusMessage}
            </div>
          )}

          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <div className="space-y-6">
              <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-950">
                      Current resume
                    </h2>
                    <p className="mt-2 text-sm text-gray-500">
                      {latestResume?.file_name ?? "No resume uploaded yet"}
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Last updated{" "}
                      {latestResume?.uploaded_at
                        ? new Date(latestResume.uploaded_at).toLocaleString()
                        : "not available"}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100">
                      Choose file
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.docx,.txt"
                        onChange={(event) =>
                          setSelectedFile(event.target.files?.[0] ?? null)
                        }
                      />
                    </label>

                    <button
                      onClick={handleUpload}
                      className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                    >
                      {uploading ? "Uploading..." : "Upload new version"}
                    </button>
                  </div>
                </div>

                {selectedFile && (
                  <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700">
                    Ready to upload: {selectedFile.name}
                  </div>
                )}

                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl bg-emerald-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                      Upload cost
                    </p>
                    <p className="mt-2 text-sm font-semibold text-emerald-900">
                      15 credits per scan
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      Trial allocation
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {credits?.trialCredits ?? 100} credits
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      ML model
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {modelMeta?.modelVersion ?? "resume-ml-v1"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl bg-gray-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                      Parse status
                    </p>
                    <p className="mt-2 text-sm font-semibold text-gray-900">
                      {latestResume?.parsing_status ?? "Not started"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-gray-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                      File size
                    </p>
                    <p className="mt-2 text-sm font-semibold text-gray-900">
                      {latestResume?.file_size
                        ? `${Math.max(1, Math.round(latestResume.file_size / 1024))} KB`
                        : "Not available"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-gray-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                      Versions saved
                    </p>
                    <p className="mt-2 text-sm font-semibold text-gray-900">
                      {resumeHistory.length}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                <h2 className="text-xl font-semibold text-gray-950">AI summary</h2>
                <p className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm leading-6 text-emerald-700">
                  {parsingResult?.summary ??
                    "Upload a resume to generate an automated summary."}
                </p>

                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                      Core skills
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(parsingResult?.skills ?? []).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                        >
                          {skill}
                        </span>
                      ))}
                      {(parsingResult?.skills ?? []).length === 0 && (
                        <span className="text-sm text-gray-500">
                          Skills appear here after parsing.
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                      Optimization insights
                    </p>
                    <div className="mt-3 space-y-3">
                      {(parsingResult?.suggestions ?? []).map((item) => (
                        <div key={item} className="rounded-2xl bg-gray-50 p-3 text-sm text-gray-600">
                          {item}
                        </div>
                      ))}
                      {(parsingResult?.suggestions ?? []).length === 0 && (
                        <div className="rounded-2xl bg-gray-50 p-3 text-sm text-gray-600">
                          More guidance will appear after your resume is parsed.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                    Training dataset
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {modelMeta?.kaggle_source ?? "Kaggle Updated Resume Dataset"}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Accuracy:{" "}
                    {modelMeta?.accuracy
                      ? `${Math.round(modelMeta.accuracy * 100)}%`
                      : "pending"}
                    {" · "}
                    Samples: {modelMeta?.record_count ?? "--"}
                  </p>
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                <h2 className="text-xl font-semibold text-gray-950">
                  Extracted sections
                </h2>
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {extractedSections.map((section) => (
                    <div key={section.label} className="rounded-2xl bg-gray-50 p-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {section.label}
                      </p>
                      <div className="mt-3 space-y-2">
                        {section.items.length === 0 ? (
                          <p className="text-sm text-gray-500">
                            No structured {section.label.toLowerCase()} detected yet.
                          </p>
                        ) : (
                          section.items.map((item) => (
                            <p key={item} className="text-sm leading-6 text-gray-600">
                              {item}
                            </p>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="space-y-6">
              <section className="rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-950">
                  Version history
                </h2>
                <div className="mt-4 space-y-3">
                  {resumeHistory.length === 0 ? (
                    <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                      Resume uploads will appear here.
                    </div>
                  ) : (
                    resumeHistory.map((resume) => (
                      <div key={resume.id} className="rounded-2xl border border-gray-100 p-4">
                        <p className="font-semibold text-gray-950">{resume.file_name}</p>
                        <p className="mt-1 text-sm text-gray-500">
                          {new Date(resume.uploaded_at).toLocaleString()}
                        </p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                          {resume.parsing_status}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-gray-950">
                    Best role matches
                  </h2>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                    {recommendedJobs.length}
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {recommendedJobs.length === 0 ? (
                    <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                      Match results appear here after parsing.
                    </div>
                  ) : (
                    recommendedJobs.map((job) => (
                      <div key={job.jobId} className="rounded-2xl border border-gray-100 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold text-gray-950">{job.title}</p>
                            <p className="mt-1 text-sm text-gray-500">{job.company}</p>
                          </div>
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            {job.score}%
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {job.matchedSkills.map((skill) => (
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
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
