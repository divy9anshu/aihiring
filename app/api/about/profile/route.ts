import { NextResponse } from "next/server";
import { getCompatibilityAboutProfile } from "@/lib/server/hiringCompat";
import { toHiringCompatErrorResponse } from "@/lib/server/hiringCompatRoute";

export async function GET() {
  try {
    return NextResponse.json(getCompatibilityAboutProfile());
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}
