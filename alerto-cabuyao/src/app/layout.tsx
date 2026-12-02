import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { EmergencyBanner } from '@/components/layout/EmergencyBanner';
import { ServiceWorkerRegister } from '@/components/layout/ServiceWorkerRegister';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ALERTO-CABUYAO',
  description:
    'Report damaged public property and community hazards in the City of Cabuyao, Laguna, and follow the repair.',
  appleWebApp: { capable: true, title: 'ALERTO', statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#09090b',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-dvh antialiased`}>
        <EmergencyBanner />
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
