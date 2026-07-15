"use client";

import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import BrandLogo from "./BrandLogo";
import { dashboardForRole, getUserRole } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let active = true;

    const loadUser = async (nextUser) => {
      if (!active) return;

      setUser(nextUser);

      if (!nextUser) {
        setRole(null);
        return;
      }

      const nextRole = await getUserRole(nextUser);
      if (active) setRole(nextRole);
    };

    supabase.auth.getUser().then(({ data }) => loadUser(data.user));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUser(session?.user ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navigate = (path) => {
    router.push(path);
    setProfileOpen(false);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
    await supabase.auth.signOut();
    router.push("/");
  };

  const handlePostJob = () => {
    if (!user) {
      navigate("/recruiter-login?redirect=/post-job");
      return;
    }

    navigate("/post-job");
  };

  const dashboardPath = role ? dashboardForRole(role) : "/login";
  const navItems = [
    ...(role ? [{ name: "Dashboard", path: dashboardPath }] : []),
    { name: "Find Jobs", path: "/jobs" },
    { name: "For Employers", path: "/employers" },
    { name: "Pricing", path: "/pricing" },
    { name: "About", path: "/about" },
  ];
  const avatarUrl = user?.user_metadata?.avatar_url || "/default-avatar.svg";
  const displayName = user?.user_metadata?.full_name || user?.email || "Account";

  return (
    <>
      <nav className="fixed left-0 top-0 z-50 flex w-full items-center justify-between gap-4 border-b border-white/10 bg-slate-950/80 px-4 py-4 backdrop-blur-xl sm:px-6 md:px-10">
        <div
          onClick={() => navigate("/")}
          className="flex cursor-pointer items-center gap-2"
        >
          <BrandLogo textClassName="text-lg sm:text-xl md:text-2xl" />
        </div>

        <div className="relative hidden items-center gap-8 font-medium text-slate-300 md:flex">
          {navItems.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => navigate(item.path)}
              className={`relative transition hover:text-white ${
                pathname === item.path ? "font-semibold text-white" : ""
              }`}
            >
              {item.name}
              <span
                className={`absolute -bottom-2 left-1/2 h-1 -translate-x-1/2 rounded-t-full bg-emerald-500 transition-all duration-300 ${
                  pathname === item.path ? "w-4/5 opacity-100" : "w-0 opacity-0"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="relative flex items-center gap-3" ref={dropdownRef}>
          {!user && (
            <div className="hidden items-center gap-4 md:flex">
              <button
                onClick={() => navigate("/login")}
                className="font-medium text-slate-300 transition hover:text-white"
              >
                Sign in
              </button>

              <button
                onClick={handlePostJob}
                className="rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition hover:bg-emerald-400 hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
              >
                Post a Job
              </button>
            </div>
          )}

          {user && (
            <>
              {role === "recruiter" && (
                <button
                  onClick={handlePostJob}
                  className="hidden rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition hover:bg-emerald-400 hover:shadow-[0_0_25px_rgba(16,185,129,0.4)] md:inline-flex"
                >
                  Post a Job
                </button>
              )}

              <Image
                src={avatarUrl}
                alt="Profile"
                width={40}
                height={40}
                sizes="40px"
                unoptimized
                onClick={() => setProfileOpen((current) => !current)}
                className="h-10 w-10 cursor-pointer rounded-full border border-slate-700 object-cover ring-2 ring-transparent transition hover:ring-emerald-500/50"
              />

              {profileOpen && (
                <div className="absolute right-0 top-14 w-60 rounded-xl border border-slate-800 bg-slate-900/95 p-2 shadow-2xl backdrop-blur-xl">
                  <div className="border-b border-slate-800 px-4 py-3 text-sm text-slate-400">
                    <p className="font-semibold text-white">{displayName}</p>
                    {role && (
                      <p className="mt-0.5 text-xs capitalize text-emerald-400">
                        {role}
                      </p>
                    )}
                  </div>

                  <div className="py-2">
                    <button
                      onClick={() => navigate("/profile")}
                      className="flex w-full items-center gap-2 rounded-lg px-4 py-2 text-left text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                      Profile
                    </button>

                    <button
                      onClick={() => navigate(dashboardPath)}
                      className="flex w-full items-center gap-2 rounded-lg px-4 py-2 text-left text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                      Dashboard
                    </button>
                  </div>

                  <div className="border-t border-slate-800 pt-2">
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-4 py-2 text-left text-sm text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((current) => !current)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 text-slate-200 transition hover:border-slate-700 hover:bg-slate-900 md:hidden"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="fixed inset-x-4 top-[4.75rem] z-40 rounded-2xl border border-slate-800 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => navigate(item.path)}
                className={`rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  pathname === item.path
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-slate-200 hover:bg-slate-900"
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="mt-4 border-t border-slate-800 pt-4">
            {!user ? (
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => navigate("/login")}
                  className="rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-900"
                >
                  Sign in
                </button>
                <button
                  onClick={handlePostJob}
                  className="rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Post a Job
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => navigate("/profile")}
                  className="rounded-xl border border-slate-700 px-4 py-3 text-left text-sm font-semibold text-slate-200 transition hover:bg-slate-900"
                >
                  Profile
                </button>
                {role === "recruiter" && (
                  <button
                    onClick={handlePostJob}
                    className="rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                  >
                    Post a Job
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="rounded-xl border border-red-500/30 px-4 py-3 text-left text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
