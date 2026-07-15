import { NextRequest, NextResponse } from "next/server";
import { saveCompatibilityConsultation } from "@/lib/server/pricingCompat";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    return NextResponse.json(
      await saveCompatibilityConsultation(request, body)
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to send your consultation request.",
      },
      { status: 401 }
    );
  }
}
