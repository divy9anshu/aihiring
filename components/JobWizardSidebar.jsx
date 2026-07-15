"use client";

import { motion } from "framer-motion";
import { Brain, Eye, FileText, Sparkles, User } from "lucide-react";
import clsx from "clsx";

const steps = [
  { id: 1, label: "Job Details", icon: FileText },
  { id: 2, label: "Candidate Matches", icon: User },
  { id: 3, label: "AI Requirements", icon: Brain },
  { id: 4, label: "Publish Review", icon: Eye },
];

export default function JobWizardSidebar({ step = 1 }) {
  return (
    <>
      <div className="sticky top-16 z-20 border-b border-slate-800 bg-slate-950/95 backdrop-blur md:hidden">
        <div className="px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-400">
            Job editor
          </p>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {steps.map((item) => {
              const isActive = step === item.id;
              const isCompleted = step > item.id;

              return (
                <div
                  key={item.id}
                  className={clsx(
                    "shrink-0 rounded-full border px-4 py-2 text-sm",
                    isActive
                      ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
                      : isCompleted
                        ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                        : "border-slate-700 bg-slate-900 text-slate-400"
                  )}
                >
                  {item.label}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="fixed left-0 top-0 z-40 hidden h-[calc(100vh-76px)] w-72 flex-col justify-between border-r border-slate-800 bg-slate-900/50 p-6 pt-24 backdrop-blur-xl md:flex">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-white">Job editor</h2>
          <p className="mb-8 mt-1 text-xs font-medium uppercase tracking-widest text-slate-500">
            Step {step} of 4
          </p>

          <div className="space-y-3">
            {steps.map((item) => {
              const Icon = item.icon;
              const isActive = step === item.id;
              const isCompleted = step > item.id;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: item.id * 0.05 }}
                  className={clsx(
                    "flex items-center gap-3 rounded-xl border p-3.5 text-sm font-medium transition-all",
                    isActive
                      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                      : isCompleted
                        ? "border-transparent text-emerald-500/60"
                        : "border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  )}
                >
                  <Icon
                    size={18}
                    className={clsx(
                      isActive
                        ? "text-emerald-400"
                        : isCompleted
                          ? "text-emerald-500/60"
                          : "text-slate-500"
                    )}
                  />
                  <span>{item.label}</span>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-b from-indigo-500/10 to-indigo-500/5 p-5">
          <div className="mb-3 flex items-center gap-2 text-indigo-400">
            <Sparkles size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">
              AI Guidance
            </span>
          </div>
          <p className="text-sm leading-relaxed text-indigo-200/70">
            New jobs trigger the automation pipeline immediately, so candidate
            match scores stay fresh as soon as a recruiter publishes a role.
          </p>
        </div>
      </div>
    </>
  );
}
