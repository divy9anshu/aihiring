"use client";

import { usePathname, useRouter } from "next/navigation";
import { Briefcase, FileText, User } from "lucide-react";

const menuItems = [
  { name: "Profile", path: "/candidate-dashboard", icon: User },
  { name: "Resume", path: "/candidate-dashboard/resume", icon: FileText },
  { name: "Jobs", path: "/jobs", icon: Briefcase },
];

export default function CandidateSidebar({
  completion = 0,
}: {
  completion?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <>
      <div className="sticky top-16 z-20 border-b border-gray-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="px-4 py-4 sm:px-6">
          <div className="mb-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                Candidate workspace
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Profile completion {completion}%
              </p>
            </div>
            <div className="w-24 rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-emerald-600 transition-all"
                style={{ width: `${Math.min(Math.max(completion, 0), 100)}%` }}
              />
            </div>
          </div>

          <nav className="flex gap-2 overflow-x-auto pb-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;

              return (
                <button
                  key={item.name}
                  onClick={() => router.push(item.path)}
                  className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 bg-white text-gray-600"
                  }`}
                >
                  <Icon size={16} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <aside className="fixed left-0 top-16 hidden h-[calc(100vh-64px)] w-64 border-r border-gray-100 bg-white px-5 py-6 shadow-sm lg:flex lg:flex-col">
        <div>
          <div className="mb-10">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                {completion}%
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-700">Setup guide</p>
                <p className="text-xs text-gray-400">Profile completion</p>
              </div>
            </div>

            <div className="h-2 w-full rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-emerald-600 transition-all"
                style={{ width: `${Math.min(Math.max(completion, 0), 100)}%` }}
              />
            </div>
          </div>

          <nav className="space-y-3">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;

              return (
                <button
                  key={item.name}
                  onClick={() => router.push(item.path)}
                  className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                    isActive ? "bg-emerald-50" : "hover:bg-gray-50"
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-emerald-600" />
                  )}

                  <Icon
                    size={18}
                    className={isActive ? "text-emerald-600" : "text-gray-400"}
                  />

                  <span
                    className={`text-sm ${
                      isActive
                        ? "font-semibold text-emerald-700"
                        : "text-gray-500"
                    }`}
                  >
                    {item.name}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
          <p className="text-sm font-semibold text-emerald-800">
            Your profile is synced
          </p>
          <p className="mt-1 text-xs leading-5 text-emerald-700">
            Save updates from the dashboard and the AI matching automation will
            refresh automatically.
          </p>
        </div>
      </aside>
    </>
  );
}
