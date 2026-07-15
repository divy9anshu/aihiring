import { NextRequest, NextResponse } from "next/server";
import {
  isApiAuthFailure,
  requireApiUser,
} from "@/lib/server/supabase";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Internal server error";
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiUser(request);
    if (isApiAuthFailure(auth)) {
      return auth.error;
    }

    let body: Record<string, unknown> | null = null;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const resumeText =
      typeof body?.resumeText === "string" ? body.resumeText : null;

    if (!resumeText) {
      return NextResponse.json(
        { error: "resumeText is required" },
        { status: 400 }
      );
    }

    const score = Math.min(100, Math.max(0, resumeText.length % 100));
    const result = {
      score,
      feedback:
        score > 70 ? "Strong resume" : "Improve keywords and structure",
    };

    return NextResponse.json({ data: result });
  } catch (error: unknown) {
    console.error("Resume API crash:", error);

    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
