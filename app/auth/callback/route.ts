import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const callbackUrl = new URL("/auth", request.url);
  const code = request.nextUrl.searchParams.get("code");

  if (!code) {
    callbackUrl.searchParams.set("auth_error", "google");
    return NextResponse.redirect(callbackUrl);
  }

  const supabase = await createClient(await cookies());
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Google OAuth callback code exchange failed:", error);
    callbackUrl.searchParams.set("auth_error", "google");
    return NextResponse.redirect(callbackUrl);
  }

  return NextResponse.redirect(callbackUrl);
}
