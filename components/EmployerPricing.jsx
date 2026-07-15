"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function EmployerPricing() {
    const [yearly, setYearly] = useState(false);

    const plans = [
        {
            name: "Basic",
            price: yearly ? 399 : 499,
            desc: "Perfect for boutique firms.",
            features: [
                "500 AI Resume Scans/mo",
                "Standard Match Scoring",
                "Email Support",
            ],
            highlight: false,
        },
        {
            name: "Pro",
            price: yearly ? 999 : 1299,
            desc: "For high-volume HR departments.",
            features: [
                "Unlimited AI Resume Scans",
                "Predictive Success Modeling",
                "Custom Interview Script Gen",
                "Priority 24/7 Concierge Support",
            ],
            highlight: true,
        },
    ];

    return (
        <section className="py-24 px-6 bg-[#f7f8fc]">

            {/* HEADER */}
            <div className="text-center">
                <h2 className="text-3xl font-bold">
                    Flexible Intelligence Plans
                </h2>
                <p className="text-gray-500 mt-2">
                    Scalable pricing for bespoke recruiting teams.
                </p>
            </div>

            {/* TOGGLE */}
            <div className="flex justify-center mt-6">
                <div className="bg-white p-1 rounded-full shadow flex">
                    <button
                        onClick={() => setYearly(false)}
                        className={`px-4 py-1 rounded-full text-sm ${!yearly ? "bg-indigo-600 text-white" : ""
                            }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setYearly(true)}
                        className={`px-4 py-1 rounded-full text-sm ${yearly ? "bg-indigo-600 text-white" : ""
                            }`}
                    >
                        Yearly
                    </button>
                </div>
            </div>

            {/* CARDS */}
            <div className="grid md:grid-cols-2 gap-8 mt-12 max-w-5xl mx-auto">

                {plans.map((plan, i) => (
                    <motion.div
                        key={plan.name}
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.2 }}
                        whileHover={{ scale: 1.03 }}
                        className={`p-8 rounded-2xl shadow-xl transition ${plan.highlight
                                ? "bg-gradient-to-br from-indigo-600 to-purple-600 text-white"
                                : "bg-white"
                            }`}
                    >

                        {/* Badge */}
                        {plan.highlight && (
                            <span className="text-xs bg-white/20 px-3 py-1 rounded-full">
                                RECOMMENDED
                            </span>
                        )}

                        <h3 className="mt-4 font-semibold text-lg">{plan.name}</h3>

                        <p className="text-3xl font-bold mt-3">
                            ${plan.price}
                            <span className="text-sm"> /mo</span>
                        </p>

                        <p className="text-sm mt-2 opacity-80">{plan.desc}</p>

                        {/* FEATURES */}
                        <ul className="mt-6 space-y-3 text-sm">
                            {plan.features.map((f, idx) => (
                                <li key={idx} className="flex items-center gap-2">
                                    <span className="text-green-400">✔</span>
                                    {f}
                                </li>
                            ))}
                        </ul>

                        {/* BUTTON */}
                        <Link
                            href="/pricing"
                            className={`mt-8 w-full py-3 rounded-xl font-medium transition ${plan.highlight
                                    ? "bg-white text-indigo-600 hover:scale-[1.02]"
                                    : "border border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                                } block text-center`}
                        >
                            {plan.highlight
                                ? "Get Started with Pro"
                                : "Select Basic"}
                        </Link>

                    </motion.div>
                ))}

            </div>
        </section>
    );
}
