"use client";

import { useState } from "react";

export default function Privacy() {
  const [showPrivacy, setShowPrivacy] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("cookieAccepted") !== "true";
  });

  const acceptCookies = () => {
    localStorage.setItem("cookieAccepted", "true");
    setShowPrivacy(false);
  };

  if (!showPrivacy) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 w-72 rounded-lg bg-white p-4 shadow-xl">
      <p className="font-semibold text-gray-800">Privacy Preferences</p>
      <p className="mt-1 text-xs text-gray-500">
        We use cookies to enhance your experience.
      </p>

      <div className="mt-3 flex gap-2">
        <button
          onClick={acceptCookies}
          className="rounded bg-emerald-700 px-3 py-1 text-xs text-white"
        >
          Accept All
        </button>
        <button
          onClick={() => setShowPrivacy(false)}
          className="rounded border px-3 py-1 text-xs"
        >
          Manage
        </button>
      </div>
    </div>
  );
}
