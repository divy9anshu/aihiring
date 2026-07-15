import { NextRequest, NextResponse } from "next/server";
import {
  getCompatibilityCandidateResume,
  uploadCompatibilityCandidateResume,
} from "@/lib/server/hiringCompat";
import { toHiringCompatErrorResponse } from "@/lib/server/hiringCompatRoute";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(await getCompatibilityCandidateResume(request));
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a resume file." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      await uploadCompatibilityCandidateResume(request, file)
    );
  } catch (error) {
    return toHiringCompatErrorResponse(error);
  }
}
