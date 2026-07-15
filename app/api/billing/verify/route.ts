import { Buffer } from "node:buffer";
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { verifyCompatibilityBillingOrder } from "@/lib/server/pricingCompat";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };
    const orderId = body.razorpay_order_id?.trim() ?? "";
    const paymentId = body.razorpay_payment_id?.trim() ?? "";
    const signature = body.razorpay_signature?.trim() ?? "";
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        {
          error: "Incomplete Razorpay payment response.",
        },
        { status: 400 }
      );
    }

    if (!secret) {
      return NextResponse.json(
        {
          error: "Razorpay secret is not configured.",
        },
        { status: 503 }
      );
    }

    const generated = createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    if (
      generated.length !== signature.length ||
      !timingSafeEqual(
        Buffer.from(generated, "utf8"),
        Buffer.from(signature, "utf8")
      )
    ) {
      return NextResponse.json(
        {
          error: "Payment signature verification failed.",
        },
        { status: 400 }
      );
    }

    const verification = await verifyCompatibilityBillingOrder(request, {
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
    });

    return NextResponse.json({
      credits: verification.credits,
      message: verification.message,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to verify your payment.",
      },
      { status: 401 }
    );
  }
}
