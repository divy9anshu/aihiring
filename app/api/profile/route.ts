import { NextRequest, NextResponse } from "next/server";
import {
  isApiAuthFailure,
  requireApiUser,
} from "@/lib/server/supabase";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Internal server error";
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireApiUser(request);
    if (isApiAuthFailure(auth)) {
      return auth.error;
    }

    const { data, error } = await auth.client
      .from("profiles")
      .select("*")
      .eq("id", auth.user.id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ profile: data });
  } catch (error: unknown) {
    console.error("Server crash:", error);

    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
