import { NextRequest, NextResponse } from "next/server";
import { refreshCompatibilityAutomation } from "@/lib/server/hiringCompat";
import { toHiringCompatErrorResponse } from "@/lib/server/hiringCompatRoute";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    const body = contentType.startsWith("application/json")
      ? await request.json()
      : {};

    return NextResponse.json(
      await refreshCompatibilityAutomation(request, body)
    );
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}
