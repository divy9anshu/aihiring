"use client";

import { motion } from "framer-motion";
import { BrainCircuit, Search, Zap, CheckCircle2 } from "lucide-react";
import Link from "next/link";

function FeatureCard({ icon, title, desc, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/50 p-8 shadow-2xl backdrop-blur-md transition-all hover:-translate-y-2 hover:border-emerald-500/50"
    >
      <div>
        <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          {icon}
        </div>
        <h3 className="mb-3 text-2xl font-bold text-white">{title}</h3>
        <p className="text-sm leading-relaxed text-slate-400">{desc}</p>
      </div>
      {children}
    </motion.div>
  );
}

export default function FeaturesSection() {
  return (
    <section className="relative w-full bg-slate-950 px-6 py-32 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-20 text-center"
        >
          <h2 className="mb-6 text-4xl font-extrabold text-white md:text-5xl lg:text-6xl">
            Precision <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">Intelligence</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-slate-400">
            We replaced generic filters with editorial intelligence. Our AI reads
            between the lines to find your next top performer, instantly.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 shadow-2xl backdrop-blur-xl transition-all hover:border-slate-700 lg:col-span-2 group"
          >
            <div className="flex flex-col gap-10 md:flex-row">
              <div className="flex-1">
                <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <BrainCircuit className="w-6 h-6" />
                </div>

                <h3 className="mb-4 text-3xl font-bold text-white">
                  Semantic Resume Parsing
                </h3>

                <p className="mb-8 text-slate-400 leading-relaxed">
                  Go beyond keywords. Our advanced NLP models understand professional context,
                  career progression, and nuanced experience levels.
                </p>

                <ul className="space-y-4 text-sm text-slate-300">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Multi-language semantic search
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Automated career path prediction
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Zero-bias mitigation algorithms
                  </li>
                </ul>
              </div>

              <div className="w-full flex-1">
                <div className="relative h-full min-h-[250px] rounded-xl border border-slate-800 bg-slate-950 p-6 overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Search className="w-24 h-24" />
                  </div>
                  <div className="space-y-4 relative z-10">
                    <motion.div
                      className="h-4 w-3/4 rounded-md bg-slate-800"
                      animate={{ opacity: [0.3, 0.7, 0.3] }}
                      transition={{ duration: 2.5, repeat: Infinity }}
                    />
                    <motion.div
                      className="h-4 w-full rounded-md bg-slate-800"
                      animate={{ opacity: [0.3, 0.7, 0.3] }}
                      transition={{ duration: 2.5, repeat: Infinity, delay: 0.4 }}
                    />
                    <motion.div
                      className="h-4 w-2/3 rounded-md bg-slate-800"
                      animate={{ opacity: [0.3, 0.7, 0.3] }}
                      transition={{ duration: 2.5, repeat: Infinity, delay: 0.8 }}
                    />
                    <motion.div
                      className="mt-6 flex h-12 items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-medium"
                      animate={{ opacity: [0, 1, 1, 0] }}
                      transition={{ duration: 4, repeat: Infinity, times: [0, 0.2, 0.8, 1] }}
                    >
                      Context Analysed
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <FeatureCard
            icon={<Zap className="w-6 h-6" />}
            title="Deep Skill Extraction"
            desc="Automatically map candidate capabilities to your job requirements with precision."
          >
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-400">
                AI GENERATED
              </span>
              <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-indigo-400">
                PYTHON EXPERT
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-800 px-4 py-1.5 text-xs font-semibold tracking-wide text-slate-300">
                ARCHITECTURE
              </span>
            </div>
          </FeatureCard>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mt-16 flex flex-col items-center justify-between gap-12 rounded-3xl border border-slate-800 bg-slate-900/40 p-12 lg:flex-row relative overflow-hidden backdrop-blur-xl"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent pointer-events-none" />
          
          <div className="max-w-xl relative z-10">
            <h3 className="mb-6 text-4xl font-bold tracking-tight text-white">Predictive Match Scoring</h3>
            <p className="mb-10 text-lg leading-relaxed text-slate-400">
              Our AI predicts success by analyzing team fit, technical depth, and
              salary alignment. We don&apos;t just match keywords, we match potential.
            </p>

            <Link href="/jobs" className="inline-flex rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-8 py-4 font-semibold text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-all hover:bg-emerald-500 hover:text-slate-950 hover:shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              See Live Scoring
            </Link>
          </div>

          <div className="relative flex h-64 w-64 items-center justify-center shrink-0">
            <div className="absolute inset-0 bg-emerald-500/10 rounded-full blur-[40px] animate-pulse" />
            <svg className="absolute h-full w-full rotate-[-90deg]">
              <circle
                cx="128"
                cy="128"
                r="110"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="16"
                fill="transparent"
              />
              <motion.circle
                cx="128"
                cy="128"
                r="110"
                stroke="url(#gradient)"
                strokeWidth="16"
                fill="transparent"
                strokeDasharray="690"
                strokeDashoffset="69"
                strokeLinecap="round"
                initial={{ strokeDashoffset: 690 }}
                whileInView={{ strokeDashoffset: 69 }}
                transition={{ duration: 2, ease: "easeOut", delay: 0.2 }}
                viewport={{ once: true }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute flex flex-col items-center justify-center text-center">
              <motion.div 
                initial={{ scale: 0.5, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 1.5 }}
                className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200"
              >
                92
              </motion.div>
              <div className="mt-2 text-sm font-bold tracking-widest text-slate-500">MATCH SCORE</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
