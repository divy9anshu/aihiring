"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";

export default function PricingSection() {
    return (
        <section className="relative w-full py-32 px-6 bg-slate-950 overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="relative z-10 max-w-6xl mx-auto">

                {/* HEADER */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className="text-center mb-20"
                >
                    <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
                        Scale with <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400">Intelligence</span>
                    </h2>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                        Elevate your hiring pipeline with transparent pricing. No hidden fees, just pure editorial intelligence.
                    </p>
                </motion.div>

                {/* PRICING GRID */}
                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">

                    {/* BASIC PLAN */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="bg-slate-900/50 backdrop-blur-xl rounded-3xl p-10 shadow-2xl border border-slate-800 transition-all hover:border-slate-700 flex flex-col"
                    >
                        <h3 className="text-2xl font-bold text-white mb-2">Essential</h3>
                        <p className="text-slate-400 text-sm mb-8">
                            For small teams starting their AI journey.
                        </p>

                        <div className="mb-10">
                            <span className="text-6xl font-extrabold text-white">$499</span>
                            <span className="text-slate-500 font-medium"> /month</span>
                        </div>

                        <ul className="space-y-5 text-sm text-slate-300 mb-12 flex-grow">
                            <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Up to 5 Active Job Postings</li>
                            <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Standard AI Resume Parsing</li>
                            <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Basic Match Scoring</li>
                            <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-slate-600" /> Email Support</li>
                        </ul>

                        <Link href="/pricing" className="block w-full py-4 border border-slate-700 text-white rounded-xl font-semibold transition hover:bg-slate-800 hover:border-slate-600 text-center">
                            Get Started
                        </Link>
                    </motion.div>

                    {/* PRO PLAN */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="relative bg-gradient-to-b from-indigo-900/40 to-slate-900/80 backdrop-blur-xl rounded-3xl p-10 shadow-2xl border border-indigo-500/30 flex flex-col overflow-hidden"
                    >
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-400 to-indigo-500" />
                        
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-2xl font-bold text-white">Professional</h3>
                            <span className="flex items-center gap-1 text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full font-bold">
                                <Sparkles className="w-3 h-3" /> MOST POPULAR
                            </span>
                        </div>

                        <p className="text-indigo-200/60 text-sm mb-8">
                            Advanced intelligence for scaling firms.
                        </p>

                        <div className="mb-10">
                            <span className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white to-indigo-200">$1,299</span>
                            <span className="text-indigo-200/50 font-medium"> /month</span>
                        </div>

                        <ul className="space-y-5 text-sm text-indigo-100 mb-12 flex-grow">
                            <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-400" /> Unlimited Job Postings</li>
                            <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-400" /> Deep Semantic Skill Mapping</li>
                            <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-400" /> Team Collaboration Tools</li>
                            <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-400" /> AI-Driven Interview Guides</li>
                            <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-400" /> 24/7 Priority Support</li>
                        </ul>

                        <Link href="/pricing" className="relative overflow-hidden group block w-full py-4 rounded-xl bg-indigo-500 text-white font-bold transition hover:bg-indigo-400 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] border border-indigo-400 text-center">
                            <span className="relative z-10">Scale Now</span>
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
                        </Link>
                    </motion.div>

                </div>

            </div>
        </section>
    );
}
