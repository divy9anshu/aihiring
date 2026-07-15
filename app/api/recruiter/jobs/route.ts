import { NextRequest, NextResponse } from "next/server";
import {
  createCompatibilityRecruiterJob,
  getCompatibilityRecruiterJobs,
} from "@/lib/server/hiringCompat";
import { toHiringCompatErrorResponse } from "@/lib/server/hiringCompatRoute";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(await getCompatibilityRecruiterJobs(request));
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json(
      await createCompatibilityRecruiterJob(request, await request.json())
    );
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}
