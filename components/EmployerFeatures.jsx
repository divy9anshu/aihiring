"use client";

import { motion } from "framer-motion";
import { FileText, BarChart3, Users } from "lucide-react";

export default function EmployerFeatures() {
  return (
    <div className="bg-gray-50 px-6 py-20 md:px-16">
      <div className="grid gap-6 md:grid-cols-3">
        <motion.div
          whileHover={{ y: -5 }}
          className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-xl"
        >
          <FileText className="mb-4 text-indigo-600" />

          <h3 className="text-lg font-semibold">Semantic Resume Parsing</h3>

          <p className="mt-2 text-sm text-gray-500">
            Our AI understands career paths, project complexity, and cultural
            alignment.
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.03 }}
          className="flex items-center justify-center rounded-2xl bg-gray-200 text-gray-500"
        >
          AI Preview
        </motion.div>

        <motion.div
          whileHover={{ y: -5 }}
          className="rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 p-6 text-white shadow-xl"
        >
          <BarChart3 className="mb-4" />

          <h3 className="text-lg font-semibold">Predictive Match Scoring</h3>

          <p className="mt-2 text-sm opacity-90">
            Identify candidate success probability with high accuracy.
          </p>

          <div className="mt-8">
            <h2 className="text-3xl font-bold">94%</h2>
            <p className="text-xs opacity-80">SUCCESS ACCURACY</p>
          </div>
        </motion.div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <motion.div
          whileHover={{ y: -5 }}
          className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-xl"
        >
          <Users className="mb-4 text-indigo-600" />

          <h3 className="text-lg font-semibold">AI-Driven Interview Guides</h3>

          <p className="mt-2 text-sm text-gray-500">
            Generate tailored questions based on candidate skill gaps.
          </p>

          <p className="mt-4 cursor-pointer text-sm text-indigo-600">
            Explore dynamic guides -&gt;
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="md:col-span-2 flex flex-col items-start gap-6 rounded-2xl bg-[#065f46] p-8 text-white shadow-xl sm:flex-row sm:items-center sm:gap-8"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/30 text-2xl font-bold">
            -40%
          </div>

          <div>
            <h3 className="text-xl font-semibold">Drastically reduce time-to-hire</h3>

            <p className="mt-2 max-w-md text-sm opacity-90">
              DrenzaAI automates manual screening, allowing HR teams to
              focus on closing elite talent instead of chasing leads.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
