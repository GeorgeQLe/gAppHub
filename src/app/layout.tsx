import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "gAppHub",
  description:
    "gAppHub — Made in Boston, Building in Public",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "gAppHub",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#12151d" },
  ],
};

const savedThemeScript = 'try { const theme = localStorage.getItem("gapphub-color-mode"); if (theme === "light" || theme === "dark") document.documentElement.dataset.launcherTheme = theme; } catch {}';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: savedThemeScript }} /></head>
      <body className="min-h-dvh flex flex-col font-sans">{children}</body>
    </html>
  );
}
