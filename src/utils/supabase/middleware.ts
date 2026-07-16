import { createServerClient } from "@supabase/ssr";
import { getPublicSupabaseKey, getPublicSupabaseUrl } from "@/lib/supabaseEnv";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  const url = getPublicSupabaseUrl();
  const key = getPublicSupabaseKey();

  if (!url || !key) {
    return NextResponse.next({ request });
  }

  const response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([keyName, value]) => {
          response.headers.set(keyName, value);
        });
      },
    },
  });

  try {
    await supabase.auth.getUser();
  } catch {
    // DNS, firewall, paused project, or bad URL — still serve the page; the client shows a clear error.
  }

  return response;
}
