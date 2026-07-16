import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fit Focus - Personal Fitness Tracker",
  description: "Mobile-first personal fitness tracking web app with a 5-day weak-point training split.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-dvh bg-transparent text-zinc-900 dark:text-zinc-100">{children}</body>
    </html>
  );
}
