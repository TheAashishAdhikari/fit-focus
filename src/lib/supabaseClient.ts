"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getPublicSupabaseKey, getPublicSupabaseUrl, hasPublicSupabaseConfig } from "@/lib/supabaseEnv";

export const hasSupabaseEnv = hasPublicSupabaseConfig();
const isSecureBrowserContext = typeof window === "undefined" ? true : window.isSecureContext;

export const supabase: SupabaseClient | null = hasSupabaseEnv
  ? createBrowserClient(getPublicSupabaseUrl() as string, getPublicSupabaseKey() as string, {
      auth: {
        // Mobile Safari over LAN HTTP is not a secure context, so WebCrypto/PKCE is unavailable.
        flowType: isSecureBrowserContext ? "pkce" : "implicit",
      },
    })
  : null;
