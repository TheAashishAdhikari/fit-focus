import type { NextConfig } from "next";

function normalizeAllowedDevOrigin(origin: string): string {
  const value = origin.trim();
  if (!value) return "";
  try {
    // Allow env values like "http://192.168.1.221:3000" and normalize to host expected by Next.js warnings.
    return new URL(value).hostname;
  } catch {
    return value.replace(/^https?:\/\//, "").replace(/\/$/, "").split(":")[0];
  }
}

const allowedDevOrigins = process.env.NEXT_ALLOWED_DEV_ORIGINS
  ?.split(",")
  .map((origin) => normalizeAllowedDevOrigin(origin))
  .filter(Boolean);

const nextConfig: NextConfig = {
  ...(allowedDevOrigins && allowedDevOrigins.length > 0 ? { allowedDevOrigins } : {}),
};

export default nextConfig;
