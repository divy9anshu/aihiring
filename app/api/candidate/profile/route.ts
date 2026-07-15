import { NextRequest, NextResponse } from "next/server";
import {
  getCompatibilityCandidateProfile,
  updateCompatibilityCandidateProfile,
} from "@/lib/server/hiringCompat";
import { toHiringCompatErrorResponse } from "@/lib/server/hiringCompatRoute";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(await getCompatibilityCandidateProfile(request));
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    return NextResponse.json(
      await updateCompatibilityCandidateProfile(request, await request.json())
    );
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}
