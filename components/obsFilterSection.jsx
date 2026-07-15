"use client";

import { motion } from "framer-motion";
import { FileText, BarChart3 } from "lucide-react";

export default function RecruiterFeatures() {
    return (
        <div className="bg-gray-50 py-20 px-6 md:px-16">

            {/* HEADER */}
            <div className="text-center max-w-2xl mx-auto mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                    Designed for the Modern Recruiter
                </h2>
                <p className="text-gray-500 mt-4">
                    Stop sorting through noise. Let our AI surface the exact talent your team needs.
                </p>
            </div>

            {/* GRID */}
            <div className="grid md:grid-cols-3 gap-8">

                {/* LEFT CARD */}
                <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition"
                >
                    <div className="bg-indigo-100 w-12 h-12 flex items-center justify-center rounded-lg mb-6">
                        <FileText className="text-indigo-600" />
                    </div>

                    <h3 className="text-xl font-semibold text-gray-900">
                        Semantic Resume Parsing
                    </h3>

                    <p className="text-gray-500 mt-3 text-sm leading-relaxed">
                        Our AI goes beyond keywords. It understands career paths,
                        project complexity, and cultural alignment.
                    </p>
                </motion.div>

                {/* MIDDLE VISUAL CARD */}
                <motion.div
                    whileHover={{ scale: 1.03 }}
                    className="bg-gradient-to-br from-gray-900 to-gray-700 rounded-2xl flex items-center justify-center text-white text-lg font-medium shadow-xl"
                >
                    Smart AI Matching
                </motion.div>

                {/* RIGHT CARD */}
                <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white p-8 rounded-2xl shadow-xl"
                >
                    <div className="bg-white/20 w-12 h-12 flex items-center justify-center rounded-lg mb-6">
                        <BarChart3 />
                    </div>

                    <h3 className="text-xl font-semibold">
                        Predictive Match Scoring
                    </h3>

                    <p className="text-sm mt-3 opacity-90">
                        Identify candidate success probability with high accuracy using AI-driven insights.
                    </p>

                    {/* METRIC */}
                    <div className="mt-10">
                        <h2 className="text-4xl font-bold">94%</h2>
                        <p className="text-xs opacity-80">SUCCESS ACCURACY</p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}