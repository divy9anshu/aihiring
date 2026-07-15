import { NextRequest, NextResponse } from "next/server";
import {
  createCompatibilityCandidateApplication,
  getCompatibilityCandidateApplications,
} from "@/lib/server/hiringCompat";
import { toHiringCompatErrorResponse } from "@/lib/server/hiringCompatRoute";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(
      await getCompatibilityCandidateApplications(request)
    );
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json(
      await createCompatibilityCandidateApplication(
        request,
        await request.json()
      )
    );
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}
