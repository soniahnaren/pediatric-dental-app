import type { Metadata, Viewport } from 'next';
import { Nunito, Fredoka } from 'next/font/google';
import { Providers } from '@/lib/providers';
import '@/styles/globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'DentiBuddy — Pediatric Dental Care',
    template: '%s · DentiBuddy',
  },
  description: 'Smart, child-friendly dental care for parents. Book pediatric dentists, track milestones, get 24/7 emergency guidance.',
  keywords: ['pediatric dentist', 'kids dental care', 'tooth tracker', 'dental emergency'],
  authors: [{ name: 'DentiBuddy' }],
  openGraph: {
    title: 'DentiBuddy — Pediatric Dental Care',
    description: 'Smart, child-friendly dental care for parents.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#1D9E75',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${fredoka.variable}`} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
