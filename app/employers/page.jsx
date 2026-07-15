"use client";

import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import EmployerFeatures from "@/components/EmployerFeatures";
import EmployerPricing from "@/components/EmployerPricing";
import CTASection from "@/components/CTASection";

export default function EmployersPage() {
  return (
    <div className="bg-gray-50">
      <div className="flex min-h-screen items-center px-6 pb-16 pt-24 md:px-16">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-600">
              EXECUTIVE SEARCH REDEFINED
            </span>

            <h1 className="text-4xl font-bold leading-tight text-gray-900 md:text-5xl">
              Hire Smarter, Faster <br /> with AI.
            </h1>

            <p className="max-w-lg text-lg text-gray-600">
              Experience a modern recruitment ecosystem powered by AI. Find
              high-impact talent with precision and speed.
            </p>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Link href="/pricing" className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-white shadow-md transition hover:scale-[1.03] text-center">
                Schedule a Demo
              </Link>

              <Link href="/register?redirect=/pricing" className="rounded-xl border border-gray-300 px-6 py-3 transition hover:bg-gray-100 text-center">
                Start Free Trial
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative pb-16 sm:pb-0"
          >
            <div className="flex h-[320px] items-center justify-center rounded-2xl bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-center text-2xl font-bold tracking-wide text-white shadow-2xl sm:h-[420px] sm:text-3xl">
              EXECUTIVE AI
            </div>

            <div className="absolute -bottom-6 left-4 right-4 flex items-center gap-3 rounded-xl bg-white/90 p-4 shadow-xl backdrop-blur-md animate-fadeIn sm:left-6 sm:right-auto">
              <div className="rounded-lg bg-indigo-600 p-2 text-white">
                <Sparkles size={18} />
              </div>
              <div>
                <p className="text-xs text-gray-500">AI INSIGHT</p>
                <p className="text-sm font-semibold">98% Candidate Match Found</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <EmployerFeatures />
      <EmployerPricing />
      <CTASection />
    </div>
  );
}
