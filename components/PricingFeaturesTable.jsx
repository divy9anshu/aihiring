"use client";

import { motion } from "framer-motion";
import { Check, Minus } from "lucide-react";

export default function PricingFeaturesTable() {
    const features = [
        {
            name: "Automated Sourcing",
            basic: true,
            pro: true,
        },
        {
            name: "Sentiment Analysis",
            basic: false,
            pro: true,
        },
        {
            name: "Custom Reporting",
            basic: "Limited",
            pro: "Unlimited",
        },
        {
            name: "API Access",
            basic: false,
            pro: true,
        },
        {
            name: "Dedicated Account Manager",
            basic: false,
            pro: true,
        },
    ];

    const renderValue = (value) => {
        if (value === true)
            return <Check className="text-green-500 mx-auto" />;
        if (value === false)
            return <Minus className="text-gray-400 mx-auto" />;

        return (
            <span
                className={`px-2 py-1 rounded text-xs ${value === "Unlimited"
                        ? "bg-green-100 text-green-600"
                        : "bg-gray-100 text-gray-600"
                    }`}
            >
                {value}
            </span>
        );
    };

    return (
        <div className="px-6 md:px-16 py-20 bg-gray-50">

            {/* TITLE */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-10"
            >
                <h2 className="text-3xl font-bold text-gray-900">
                    Deep Feature Analysis
                </h2>
                <div className="w-16 h-1 bg-indigo-500 mx-auto mt-2 rounded-full" />
            </motion.div>

            {/* TABLE */}
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="overflow-hidden rounded-2xl shadow-sm border bg-white"
            >
                <table className="w-full text-sm">

                    {/* HEADER */}
                    <thead className="bg-gray-100 text-gray-600">
                        <tr>
                            <th className="text-left px-6 py-4">Feature</th>
                            <th className="text-center px-6 py-4">Basic</th>
                            <th className="text-center px-6 py-4">Pro</th>
                        </tr>
                    </thead>

                    {/* BODY */}
                    <tbody>
                        {features.map((item, index) => (
                            <motion.tr
                                key={index}
                                whileHover={{ backgroundColor: "#f9fafb" }}
                                className="border-t transition"
                            >
                                <td className="px-6 py-4 font-medium text-gray-800">
                                    {item.name}
                                </td>

                                <td className="px-6 py-4 text-center">
                                    {renderValue(item.basic)}
                                </td>

                                <td className="px-6 py-4 text-center">
                                    {renderValue(item.pro)}
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>

                </table>
            </motion.div>
        </div>
    );
}