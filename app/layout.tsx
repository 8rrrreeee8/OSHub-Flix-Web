import type { Metadata, Viewport } from "next";
import "./style.css";
import "./screens.css";

export const metadata: Metadata = {
  title: "OSHub Flix",
  description:
    "OSHub Flix — فیلم‌ها و سریال‌های محبوبت را پیدا کن و با VLC یا مرورگر تماشا کن.",
  applicationName: "OSHub Flix",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "OSHub Flix",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#D4AF37",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html dir="rtl" lang="fa">
      <head>
        <link
          rel="preload"
          href="/fonts/Bold.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
