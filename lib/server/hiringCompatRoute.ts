import { NextResponse } from "next/server";
import { HiringCompatError } from "@/lib/server/hiringCompat";

export function toHiringCompatErrorResponse(error: unknown) {
  if (error instanceof HiringCompatError) {
    return NextResponse.json(
      error.details
        ? { details: error.details, error: error.message }
        : { error: error.message },
      { status: error.status }
    );
  }

  console.error("Compatibility route failed:", error);

  return NextResponse.json(
    {
      error: error instanceof Error ? error.message : "Internal server error",
    },
    { status: 500 }
  );
}
