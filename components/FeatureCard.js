"use client";

import { motion } from "framer-motion";

export default function FeatureCard({ icon, title, desc, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className="bg-white rounded-2xl p-6 shadow border hover:shadow-lg transition"
    >
      <div className="text-3xl mb-3">{icon}</div>

      <h3 className="text-xl font-bold mb-2">{title}</h3>

      <p className="text-gray-500 mb-3">{desc}</p>

      {children}
    </motion.div>
  );
}