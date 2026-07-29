import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/utils/supabase/server";

function getSafeNextPath(rawNext: string | null) {
  if (!rawNext || !rawNext.startsWith("/")) {
    return "/";
  }

  return rawNext;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = getSafeNextPath(searchParams.get("next"));
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";

  if (!code) {
    return NextResponse.redirect(new URL("/?authError=missing_oauth_code", origin));
  }

  const targetUrl =
    !isLocalEnv && forwardedHost ? new URL(`https://${forwardedHost}${next}`) : new URL(next, origin);
  const response = NextResponse.redirect(targetUrl);
  const supabase = createSupabaseServerClient(request, response);

  if (!supabase) {
    return NextResponse.redirect(new URL("/?authError=missing_supabase_env", origin));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL("/?authError=google_sign_in_failed", origin));
  }

  return response;
}
