"use client";

import { useEffect, useMemo, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import CTASection from "@/components/CTASection";
import PricingFAQ from "@/components/PricingFAQ";
import PricingFeaturesTable from "@/components/PricingFeaturesTable";
import { apiFetch } from "@/lib/apiClient";
import { supabase } from "@/lib/supabaseClient";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  currency: "INR",
  maximumFractionDigits: 0,
  style: "currency",
});

function formatAmount(amount) {
  if (!amount) {
    return "Free";
  }

  return currencyFormatter.format(amount / 100);
}

export default function PricingPage() {
  const router = useRouter();
  const [actionCosts, setActionCosts] = useState({});
  const [loading, setLoading] = useState(true);
  const [mlMeta, setMlMeta] = useState(null);
  const [plans, setPlans] = useState([]);
  const [processingPlanId, setProcessingPlanId] = useState("");
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [session, setSession] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [wallet, setWallet] = useState(null);

  const actionCards = useMemo(
    () => [
      {
        label: "Resume scan",
        value: actionCosts.resume_scan ?? 0,
      },
      {
        label: "Publish job",
        value: actionCosts.job_publish ?? 0,
      },
      {
        label: "Refresh matches",
        value: Math.max(
          actionCosts.candidate_refresh ?? 0,
          actionCosts.recruiter_refresh ?? 0
        ),
      },
    ],
    [actionCosts]
  );

  const loadPricing = async () => {
    const pricingResponse = await apiFetch("/api/billing/plans");
    const {
      data: { session: activeSession },
    } = await supabase.auth.getSession();

    setActionCosts(pricingResponse.actionCosts ?? {});
    setMlMeta(pricingResponse.ml ?? null);
    setPlans(pricingResponse.plans ?? []);
    setRazorpayEnabled(Boolean(pricingResponse.razorpayEnabled));
    setSession(activeSession ?? null);
    setWallet(pricingResponse.credits ?? null);
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        await loadPricing();
      } catch (error) {
        if (active) {
          setStatusMessage(
            error instanceof Error ? error.message : "Unable to load pricing."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession ?? null);
      try {
        const pricingResponse = await apiFetch("/api/billing/plans");
        setWallet(pricingResponse.credits ?? null);
      } catch {
        setWallet(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handlePlanSelection = async (plan) => {
    setProcessingPlanId(plan.id);
    setStatusMessage("");

    try {
      const {
        data: { session: activeSession },
      } = await supabase.auth.getSession();

      if (!activeSession?.access_token) {
        router.push("/register?redirect=/pricing");
        return;
      }

      if (!plan.amount) {
        const response = await apiFetch("/api/credits/claim-trial", {
          body: JSON.stringify({ planId: plan.id }),
          method: "POST",
        });
        setWallet(response.credits ?? null);
        setStatusMessage(response.message ?? "Free trial activated.");
        return;
      }

      if (!razorpayEnabled || typeof window === "undefined" || !window.Razorpay) {
        setStatusMessage("Razorpay checkout is not ready yet. Add the Razorpay keys first.");
        return;
      }

      const orderResponse = await apiFetch("/api/billing/create-order", {
        body: JSON.stringify({ planId: plan.id }),
        method: "POST",
      });

      const paymentWindow = new window.Razorpay({
        amount: orderResponse.order.amount,
        currency: orderResponse.order.currency,
        description: `${plan.credits} credits for AI Hiring`,
        handler: async (paymentResult) => {
          const verification = await apiFetch("/api/billing/verify", {
            body: JSON.stringify(paymentResult),
            method: "POST",
          });
          setWallet(verification.credits ?? null);
          setStatusMessage(
            verification.message ?? `${plan.credits} credits added successfully.`
          );
        },
        key: orderResponse.keyId,
        name: "AI Hiring",
        order_id: orderResponse.order.id,
        prefill: {
          email: activeSession.user?.email ?? "",
          name:
            activeSession.user?.user_metadata?.full_name ??
            activeSession.user?.email?.split("@")[0] ??
            "AI Hiring User",
        },
        theme: {
          color: "#0f766e",
        },
      });

      paymentWindow.on("payment.failed", () => {
        setStatusMessage("Payment was not completed. You can try again anytime.");
      });

      paymentWindow.open();
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Unable to start checkout."
      );
    } finally {
      setProcessingPlanId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="mx-auto max-w-7xl space-y-10">
        <section className="overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.18),_transparent_40%),linear-gradient(135deg,#0f172a,_#111827_60%,#022c22)] p-6 text-white shadow-2xl sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.4fr_0.9fr] lg:items-end">
            <div>
              <div className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200">
                Credits and Billing
              </div>
              <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
                Free demo starts with 100 credits, then scale with Razorpay top-ups.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                Resume analysis, recruiter publishing, and shortlist refreshes now run
                through the Python backend. Every paid plan adds credits to the same
                wallet your dashboards use.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {actionCards.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                      {item.label}
                    </p>
                    <p className="mt-2 text-lg font-semibold">{item.value} credits</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200">
                Wallet snapshot
              </p>
              <p className="mt-3 text-4xl font-bold">
                {wallet ? wallet.balance : 0}
              </p>
              <p className="mt-2 text-sm text-slate-300">
                Credits ready for resume scans, job publishing, and AI refreshes.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Trial credits
                  </p>
                  <p className="mt-2 text-lg font-semibold">
                    {wallet?.trialCredits ?? 100}
                  </p>
                </div>
                <div className="rounded-2xl bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Purchased credits
                  </p>
                  <p className="mt-2 text-lg font-semibold">
                    {wallet?.totalPurchased ?? 0}
                  </p>
                </div>
              </div>

              {!session && (
                <button
                  onClick={() => router.push("/register?redirect=/pricing")}
                  className="mt-6 w-full rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
                >
                  Create account to unlock the free trial
                </button>
              )}
            </div>
          </div>
        </section>

        {statusMessage && (
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {statusMessage}
          </div>
        )}

        <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {loading
              ? [1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="rounded-[2rem] bg-white p-8 shadow-sm"
                  >
                    <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
                    <div className="mt-6 h-10 w-40 animate-pulse rounded bg-slate-200" />
                    <div className="mt-3 h-4 w-full animate-pulse rounded bg-slate-100" />
                    <div className="mt-6 space-y-3">
                      {[1, 2, 3].map((line) => (
                        <div
                          key={line}
                          className="h-4 animate-pulse rounded bg-slate-100"
                        />
                      ))}
                    </div>
                  </div>
                ))
              : plans.map((plan) => (
                  <article
                    key={plan.id}
                    className={`flex h-full flex-col rounded-[2rem] border p-8 shadow-sm transition ${
                      plan.recommended
                        ? "border-emerald-300 bg-emerald-50/70 shadow-lg"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    {plan.recommended && (
                      <div className="inline-flex w-fit rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white">
                        Most popular
                      </div>
                    )}

                    <p className="mt-4 text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                      {plan.name}
                    </p>
                    <h2 className="mt-3 text-3xl font-bold text-slate-950">
                      {formatAmount(plan.amount)}
                    </h2>
                    <p className="mt-2 text-lg font-semibold text-emerald-700">
                      {plan.credits} credits
                    </p>
                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      {plan.description}
                    </p>

                    <div className="mt-6 rounded-2xl bg-slate-950 px-4 py-4 text-white">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                        Good for
                      </p>
                      <p className="mt-2 text-sm font-medium">{plan.headline}</p>
                    </div>

                    <ul className="mt-6 space-y-3 text-sm text-slate-700">
                      {(plan.features ?? []).map((feature) => (
                        <li key={feature} className="flex gap-3">
                          <span className="mt-0.5 text-emerald-600">●</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => handlePlanSelection(plan)}
                      className={`mt-8 w-full rounded-2xl px-5 py-3 text-sm font-semibold transition ${
                        plan.recommended
                          ? "bg-emerald-700 text-white hover:bg-emerald-800"
                          : "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      {processingPlanId === plan.id ? "Processing..." : plan.cta}
                    </button>
                  </article>
                ))}
          </div>

          <aside className="space-y-6">
            <div className="rounded-[2rem] bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                ML backend
              </p>
              <h2 className="mt-3 text-2xl font-bold text-slate-950">
                Resume analyzer is running in Python
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                The resume analyzer now uses a trained machine-learning pipeline in
                the backend instead of browser-only parsing.
              </p>

              <div className="mt-5 space-y-3 text-sm text-slate-700">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="font-semibold text-slate-900">Dataset source</p>
                  <p className="mt-1 break-words text-slate-600">
                    {mlMeta?.kaggle_source ?? "Kaggle Updated Resume Dataset"}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="font-semibold text-slate-900">Trained records</p>
                  <p className="mt-1 text-slate-600">
                    {mlMeta?.record_count ?? "--"}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="font-semibold text-slate-900">Validation accuracy</p>
                  <p className="mt-1 text-slate-600">
                    {mlMeta?.accuracy
                      ? `${Math.round(mlMeta.accuracy * 100)}%`
                      : "--"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-emerald-100 bg-emerald-50 p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                Notes
              </p>
              <p className="mt-3 text-sm leading-6 text-emerald-800">
                Free trial credits are created automatically on first authenticated
                use, and paid packs are verified through Razorpay before credits are
                added to your wallet.
              </p>
            </div>
          </aside>
        </section>

        <PricingFeaturesTable />
        <PricingFAQ />
        <CTASection />
      </div>
    </div>
  );
}
