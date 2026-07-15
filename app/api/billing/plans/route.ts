import { NextRequest, NextResponse } from "next/server";
import { buildPricingPayload } from "@/lib/server/pricingCompat";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(await buildPricingPayload(request));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load pricing right now.",
      },
      { status: 500 }
    );
  }
}
