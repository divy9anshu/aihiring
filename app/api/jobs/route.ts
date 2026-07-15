import { NextResponse } from "next/server";
import { listCompatibilityPublicJobs } from "@/lib/server/hiringCompat";
import { toHiringCompatErrorResponse } from "@/lib/server/hiringCompatRoute";

export async function GET() {
  try {
    return NextResponse.json(await listCompatibilityPublicJobs());
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}
