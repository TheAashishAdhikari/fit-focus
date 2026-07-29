import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/utils/supabase/server";

export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({ request });
  const supabase = createSupabaseServerClient(request, response);

  if (!supabase) {
    return response;
  }

  try {
    await supabase.auth.getUser();
  } catch {
    // DNS, firewall, paused project, or bad URL — still serve the page; the client shows a clear error.
  }

  return response;
}
