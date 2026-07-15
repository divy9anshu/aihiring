"use client";

import BrandLogo from "./BrandLogo";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-slate-800 bg-slate-950 pb-8 pt-16">
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[300px] w-[500px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col items-center justify-between gap-6 md:flex-row">
          <BrandLogo />
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-800/60 pt-8 text-center text-sm text-slate-500 md:flex-row md:text-left">
          <p className="max-w-xl">
            Copyright {new Date().getFullYear()} DrenzaAI. Editorial intelligence
            for modern hiring.
          </p>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            <span className="cursor-pointer transition hover:text-white">Privacy Policy</span>
            <span className="cursor-pointer transition hover:text-white">Terms of Service</span>
            <span className="cursor-pointer transition hover:text-white">Cookie Policy</span>
            <span className="cursor-pointer transition hover:text-white">Contact Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
