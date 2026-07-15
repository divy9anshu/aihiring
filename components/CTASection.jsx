"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/apiClient";
import { supabase } from "@/lib/supabaseClient";

export default function CTASection() {
    const pathname = usePathname();
    const router = useRouter();
    const consultationPath = `/consultation?source=${encodeURIComponent(pathname || "/")}`;
    const consultationRegisterHref = `/register?role=recruiter&redirect=${encodeURIComponent(consultationPath)}`;
    const trialHref = "/register?role=recruiter&redirect=/pricing";
    const [loadingTrial, setLoadingTrial] = useState(false);
    const [loadingConsultation, setLoadingConsultation] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");

    const handleStartTrial = async (event) => {
        event?.preventDefault?.();

        if (loadingTrial) {
            return;
        }

        setLoadingTrial(true);
        setStatusMessage("");

        try {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (!session?.access_token) {
                router.push(trialHref);
                return;
            }

            const response = await apiFetch("/api/credits/claim-trial", {
                body: JSON.stringify({
                    source: "cta-section",
                }),
                method: "POST",
            });

            setStatusMessage(response.message ?? "Free 100-credit trial activated.");

            if (pathname !== "/pricing") {
                window.setTimeout(() => {
                    router.push("/pricing");
                }, 900);
            }
        } catch (error) {
            setStatusMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to start the free trial right now."
            );
        } finally {
            setLoadingTrial(false);
        }
    };

    const handleConsultationStart = async (event) => {
        event?.preventDefault?.();

        if (loadingConsultation) {
            return;
        }

        setLoadingConsultation(true);
        setStatusMessage("");

        try {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (!session?.access_token) {
                router.push(consultationRegisterHref);
                return;
            }

            const metadata = session.user?.user_metadata ?? {};
            const response = await apiFetch("/api/consultations/request", {
                body: JSON.stringify({
                    companyName:
                        metadata.company_name ||
                        metadata.company ||
                        "",
                    email: session.user?.email || "",
                    message: `Requested expert consultation from ${pathname || "/pricing"} CTA.`,
                    name:
                        metadata.full_name ||
                        metadata.name ||
                        session.user?.email?.split("@")[0] ||
                        "",
                    sourcePage: pathname || "/pricing",
                    teamSize: metadata.company_size || "",
                }),
                method: "POST",
            });

            setStatusMessage(
                response.message ||
                    "Consultation request received. Our team will contact you soon."
            );
            window.setTimeout(() => {
                router.push(`${consultationPath}${consultationPath.includes("?") ? "&" : "?"}requested=1`);
            }, 900);
        } catch (error) {
            setStatusMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to book a consultation right now."
            );
            router.push(consultationPath);
        } finally {
            setLoadingConsultation(false);
        }
    };

    return (
        <div className="px-6 md:px-16 py-20 bg-gray-50">

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 p-10 md:p-16 text-center text-white shadow-2xl"
            >

                {/* BACKGROUND GLOW */}
                <div className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_30%,white,transparent)]" />

                {/* CONTENT */}
                <div className="relative z-10">
                    <h2 className="text-3xl md:text-4xl font-bold">
                        Ready to curate your <br className="hidden md:block" />
                        dream team?
                    </h2>

                    <p className="mx-auto mt-4 max-w-xl text-white/80">
                        Join 400+ enterprises using{" "}
                        <Link href="/" className="font-semibold text-white underline decoration-white/40 underline-offset-4 transition hover:decoration-white">
                            DrenzaAI
                        </Link>{" "}
                        to hire smarter,
                        faster, and better.
                    </p>

                    {/* BUTTONS */}
                    <div className="mt-8 flex flex-col justify-center gap-4 md:flex-row">
                        <Link
                            href={trialHref}
                            onClick={handleStartTrial}
                            aria-disabled={loadingTrial}
                            className={`rounded-xl bg-white px-6 py-3 font-medium text-indigo-600 shadow-lg transition hover:scale-[1.05] ${
                                loadingTrial ? "pointer-events-none opacity-70" : ""
                            }`}
                        >
                            {loadingTrial ? "Starting your trial..." : "Start Your Free Trial"}
                        </Link>

                        <Link
                            href={consultationPath}
                            onClick={handleConsultationStart}
                            aria-disabled={loadingConsultation}
                            className={`rounded-xl border border-white/40 px-6 py-3 transition hover:bg-white/10 ${
                                loadingConsultation ? "pointer-events-none opacity-70" : ""
                            }`}
                        >
                            {loadingConsultation
                                ? "Opening consultation..."
                                : "Book Expert Consultation"}
                        </Link>
                    </div>

                    {statusMessage && (
                        <p className="mt-5 text-sm text-white/90">
                            {statusMessage}
                        </p>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
