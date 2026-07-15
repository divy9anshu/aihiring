import { NextRequest, NextResponse } from "next/server";
import { getCompatibilityRecruiterProfile } from "@/lib/server/hiringCompat";
import { toHiringCompatErrorResponse } from "@/lib/server/hiringCompatRoute";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(await getCompatibilityRecruiterProfile(request));
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}
