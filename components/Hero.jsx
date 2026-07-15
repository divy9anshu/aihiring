"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function Hero() {
  const [showPrivacy, setShowPrivacy] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return localStorage.getItem("cookieAccepted") !== "true";
  });

  const acceptCookies = () => {
    localStorage.setItem("cookieAccepted", "true");
    setShowPrivacy(false);
  };

  return (
    <>
      {showPrivacy && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed inset-x-3 bottom-3 z-50 mx-auto w-auto max-w-sm rounded-xl border border-slate-700 bg-slate-900/90 p-5 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-80"
        >
          <p className="font-semibold text-white">Privacy Preferences</p>
          <p className="mt-2 text-sm text-slate-400">
            We use cookies to enhance your matching experience.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={acceptCookies}
              className="flex-1 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950"
            >
              Accept All
            </button>
            <button
              onClick={() => setShowPrivacy(false)}
              className="flex-1 rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-white"
            >
              Manage
            </button>
          </div>
        </motion.div>
      )}
    </>
  );
}
