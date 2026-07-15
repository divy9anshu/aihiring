"use client";

import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, Briefcase, Users, BarChart2, Settings, HelpCircle, Sparkles } from "lucide-react";

export default function Sidebar() {
    const router = useRouter();
    const pathname = usePathname();

    const menu = [
        { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
        { name: "Jobs", icon: Briefcase, path: "/dashboard/jobs" },
        { name: "Applicants", icon: Users, path: "/dashboard/applicants" },
        { name: "Analytics", icon: BarChart2, path: "/dashboard/analytics" },
    ];

    return (
        <div className="w-64 min-h-screen bg-[#eef1ff] p-6 flex flex-col justify-between">

            {/* TOP */}
            <div>
                <div className="mb-8">
                    <h2 className="text-xs font-bold text-[#1d2671] tracking-wide">
                        RECRUITER PORTAL
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                        INTELLIGENT HIRING
                    </p>
                </div>

                {/* MENU */}
                <div className="space-y-3">
                    {menu.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.path;

                        return (
                            <div
                                key={item.name}
                                onClick={() => router.push(item.path)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-full cursor-pointer transition ${active
                                        ? "bg-white shadow text-[#1d2671] font-semibold"
                                        : "text-gray-600 hover:bg-white/60"
                                    }`}
                            >
                                <Icon size={18} />
                                <span className="text-sm">{item.name}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* BOTTOM */}
            <div className="space-y-4">

                {/* AI BUTTON */}
                <button className="w-full flex items-center justify-center gap-2 bg-[#1d2671] text-white py-3 rounded-xl shadow-lg hover:scale-[1.02] transition">
                    <Sparkles size={16} />
                    AI Talent Match
                </button>

                <div className="flex items-center gap-2 text-gray-600 text-sm cursor-pointer hover:text-[#1d2671]">
                    <Settings size={16} /> Settings
                </div>

                <div className="flex items-center gap-2 text-gray-600 text-sm cursor-pointer hover:text-[#1d2671]">
                    <HelpCircle size={16} /> Support
                </div>

            </div>
        </div>
    );
}