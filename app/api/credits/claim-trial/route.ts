import { NextRequest, NextResponse } from "next/server";
import { claimCompatibilityTrial } from "@/lib/server/pricingCompat";

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json(await claimCompatibilityTrial(request));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to activate the free trial.",
      },
      { status: 401 }
    );
  }
}
