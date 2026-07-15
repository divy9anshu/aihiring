import { NextRequest, NextResponse } from "next/server";
import { getCompatibilityCredits } from "@/lib/server/pricingCompat";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(await getCompatibilityCredits(request));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load credits right now.",
      },
      { status: 401 }
    );
  }
}
