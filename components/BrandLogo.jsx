"use client";

export default function BrandLogo({
  className = "",
  markClassName = "",
  showText = true,
  textClassName = "",
}) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className={`flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 via-teal-400/15 to-cyan-400/20 text-emerald-300 ${markClassName}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 4h5.3a6.7 6.7 0 0 1 0 16H7z" />
          <path d="M7 4v16" />
          <path d="M11.3 8.4h1.1a3.6 3.6 0 0 1 0 7.2h-1.1" />
        </svg>
      </div>

      {showText && (
        <span className={`text-xl font-bold tracking-tight text-white ${textClassName}`}>
          Drenza<span className="text-emerald-400">AI</span>
        </span>
      )}
    </div>
  );
}
