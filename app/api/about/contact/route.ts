import { NextRequest, NextResponse } from "next/server";
import { createCompatibilityAboutContact } from "@/lib/server/hiringCompat";
import { toHiringCompatErrorResponse } from "@/lib/server/hiringCompatRoute";

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json(
      await createCompatibilityAboutContact(request, await request.json())
    );
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}
