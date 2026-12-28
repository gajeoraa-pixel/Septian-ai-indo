import './globals.css';
import type { Metadata, Viewport } from 'next';
import ServiceWorker from './service-worker';

export const metadata: Metadata = {
  title: 'SEPTIAN AI INDO',
  description: 'Generator gambar dan video AI — versi 0.1',
  applicationName: 'SEPTIAN AI INDO',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'SEPTIAN AI' },
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
};
export const viewport: Viewport = {
  themeColor: '#080b14', width: 'device-width', initialScale: 1,
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><ServiceWorker />{children}</body></html>;
}
