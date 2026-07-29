import { createServerClient } from "@supabase/ssr";
import { getPublicSupabaseKey, getPublicSupabaseUrl } from "@/lib/supabaseEnv";
import { NextResponse, type NextRequest } from "next/server";

export function createSupabaseServerClient(request: NextRequest, response: NextResponse) {
  const url = getPublicSupabaseUrl();
  const key = getPublicSupabaseKey();

  if (!url || !key) {
    return null;
  }

  return createServerClient(url, key, {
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
}
