"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

export default function PricingFAQ() {
    const [openIndex, setOpenIndex] = useState(0);

    const faqs = [
        {
            q: "Can I upgrade or downgrade my plan?",
            a: "Yes, you can change your subscription at any time. Upgrades take effect immediately with prorated billing.",
        },
        {
            q: "Is there a free trial available?",
            a: "We offer a 14-day full-access demo for qualified teams. Contact our sales team to get started.",
        },
        {
            q: "What happens if I exceed my active job limit?",
            a: "You can pause jobs or upgrade to Pro to unlock unlimited listings without losing candidate data.",
        },
    ];

    return (
        <div className="bg-gray-50 px-6 md:px-16 py-20">

            {/* TITLE */}
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900">
                    Frequently Asked Questions
                </h2>
                <p className="text-gray-500 mt-2">
                    Everything you need to know about pricing and plans
                </p>
            </div>

            {/* FAQ LIST */}
            <div className="max-w-3xl mx-auto space-y-4">
                {faqs.map((item, index) => {
                    const isOpen = openIndex === index;

                    return (
                        <div
                            key={index}
                            className={`rounded-xl border bg-white shadow-sm transition ${isOpen ? "border-indigo-500" : "border-gray-200"
                                }`}
                        >
                            {/* QUESTION */}
                            <button
                                onClick={() =>
                                    setOpenIndex(isOpen ? null : index)
                                }
                                className="w-full flex items-center justify-between px-6 py-4 text-left"
                            >
                                <span className="font-medium text-gray-800">
                                    {item.q}
                                </span>

                                <ChevronDown
                                    className={`transition-transform duration-300 ${isOpen ? "rotate-180 text-indigo-500" : ""
                                        }`}
                                />
                            </button>

                            {/* ANSWER */}
                            <AnimatePresence>
                                {isOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="px-6 pb-4 text-sm text-gray-600"
                                    >
                                        {item.a}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}