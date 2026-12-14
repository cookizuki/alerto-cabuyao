import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import "@fontsource-variable/inter";
import "./globals.css";
import { EmergencyBanner } from "@/components/layout/EmergencyBanner";
import { Navbar } from "@/components/layout/Navbar";
import { NavbarAuth } from "@/components/layout/NavbarAuth";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { ToastProvider } from "@/components/ui/Toast";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Alerto-Cabuyao",
    template: "%s | Alerto-Cabuyao",
  },
  description:
    "Report broken streetlights, open drainage, potholes and other community hazards in any of Cabuyao's 18 barangays, then follow the repair.",
  applicationName: "Alerto-Cabuyao",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/assets/favicons/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/favicons/icon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/assets/favicons/apple-touch-icon-180x180.png",
  },
  openGraph: {
    title: "Alerto-Cabuyao",
    description: "Community hazard reporting for the City of Cabuyao.",
    images: ["/assets/banners/splash-banner-16x9.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#D31135",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const THEME_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('alerto-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col overflow-x-clip">
        <ToastProvider>
          <div className="sticky top-0 z-50">
            <EmergencyBanner />
            <Navbar
              authSlot={
                <Suspense fallback={<div className="h-11 w-24 shrink-0" aria-hidden />}>
                  <NavbarAuth />
                </Suspense>
              }
            />
          </div>
          <main className="w-full flex-1 px-4 pb-10 pt-5 md:px-8 md:pb-12 md:pt-8 lg:px-12">
            {children}
          </main>
          <Footer />
          <BottomNav />
          <ServiceWorkerRegister />
        </ToastProvider>
      </body>
    </html>
  );
}
