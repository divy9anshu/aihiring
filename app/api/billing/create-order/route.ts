import { Buffer } from "node:buffer";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  claimCompatibilityTrial,
  createCompatibilityBillingOrder,
  requireApiUserOrThrow,
  resolvePlan,
  serializePlan,
} from "@/lib/server/pricingCompat";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiUserOrThrow(request);
    const body = (await request.json()) as { planId?: string };
    const plan = resolvePlan(body.planId);

    if (!plan.amount) {
      const trial = await claimCompatibilityTrial(request);
      return NextResponse.json({
        credits: trial.credits,
        message: trial.message,
        plan: serializePlan(plan),
      });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const publicKey =
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId;

    if (!keyId || !keySecret || !publicKey) {
      return NextResponse.json(
        {
          error: "Razorpay keys are not configured yet.",
        },
        { status: 503 }
      );
    }

    const receipt = `ai-hiring-${randomUUID().slice(0, 12)}`;
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      body: JSON.stringify({
        amount: plan.amount,
        currency: plan.currency,
        notes: {
          credits: String(plan.credits),
          plan_id: plan.id,
          user_id: auth.user.id,
        },
        receipt,
      }),
      cache: "no-store",
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${keyId}:${keySecret}`
        ).toString("base64")}`,
        "Content-Type": "application/json",
      },
      method: "POST",
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        {
          error: errorText || "Unable to create the Razorpay order.",
        },
        { status: 502 }
      );
    }

    const order = await response.json();
    await createCompatibilityBillingOrder(request, {
      amount: plan.amount,
      credits: plan.credits,
      currency: plan.currency,
      planId: plan.id,
      razorpayOrderId: order.id,
      receipt,
    });

    return NextResponse.json({
      keyId: publicKey,
      order,
      plan: serializePlan(plan),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to start checkout.",
      },
      { status: 401 }
    );
  }
}
