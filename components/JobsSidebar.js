"use client";

import { useState } from "react";
import {
    LayoutDashboard,
    Briefcase,
    Users,
    Calendar,
    BarChart3,
    HelpCircle,
    LogOut,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import clsx from "clsx";
import BrandLogo from "./BrandLogo";

export default function JobsLayout() {
    const [active, setActive] = useState("Jobs");
    const [collapsed, setCollapsed] = useState(false);

    const menu = [
        { name: "Dashboard", icon: LayoutDashboard },
        { name: "Jobs", icon: Briefcase },
        { name: "Talent Pool", icon: Users },
        { name: "Interviews", icon: Calendar },
        { name: "Analytics", icon: BarChart3 },
    ];

    return (
        <div className="flex bg-[#f7f8fc]">

            {/* ================= SIDEBAR ================= */}
            <div
                className={clsx(
                    "fixed top-0 left-0 h-screen z-40 bg-gradient-to-b from-[#1d2671] to-[#0f1635] text-white flex flex-col transition-all duration-300",
                    collapsed ? "w-20" : "w-64"
                )}
            >
                {/* Logo */}
                <div className="p-5 flex items-center justify-between">
                    {!collapsed && (
                        <div>
                            <BrandLogo textClassName="text-xl" />
                            <p className="text-xs text-gray-300">
                                Hiring Intelligence
                            </p>
                        </div>
                    )}

                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="p-2 rounded-lg hover:bg-white/10"
                    >
                        {collapsed ? <ChevronRight /> : <ChevronLeft />}
                    </button>
                </div>

                {/* Menu */}
                <div className="flex-1 px-3 space-y-2">
                    {menu.map((item) => {
                        const Icon = item.icon;
                        const isActive = active === item.name;

                        return (
                            <div
                                key={item.name}
                                onClick={() => setActive(item.name)}
                                className={clsx(
                                    "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-300 group",
                                    isActive
                                        ? "bg-white text-[#1d2671] shadow-lg"
                                        : "hover:bg-white/10"
                                )}
                            >
                                <Icon
                                    size={20}
                                    className="group-hover:scale-110 transition"
                                />
                                {!collapsed && (
                                    <span className="text-sm font-medium">
                                        {item.name}
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Bottom */}
                <div className="px-3 pb-5 space-y-2">
                    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 cursor-pointer">
                        <HelpCircle size={20} />
                        {!collapsed && <span>Help</span>}
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/20 cursor-pointer">
                        <LogOut size={20} />
                        {!collapsed && <span>Logout</span>}
                    </div>
                </div>
            </div>

            {/* ================= MAIN CONTENT ================= */}
            <div
                className={clsx(
                    "flex-1 p-8 min-h-screen transition-all duration-300",
                    collapsed ? "ml-20" : "ml-64"
                )}
            >
                <h1 className="text-2xl font-bold">Jobs Dashboard</h1>

                <p className="text-gray-500 mt-2">
                    Fully fixed sidebar + scrollable content
                </p>

                {/* Example Content */}
                <div className="grid md:grid-cols-2 gap-6 mt-6">
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="bg-white p-6 rounded-2xl shadow"
                        >
                            <h2 className="font-semibold">
                                Job Card {item}
                            </h2>
                            <p className="text-gray-500 text-sm mt-2">
                                This is scrollable content area
                            </p>
                        </div>
                    ))}
                </div>

                {/* Extra space for scroll */}
                <div className="h-[600px]" />
            </div>
        </div>
    );
}
