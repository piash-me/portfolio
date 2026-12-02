import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import { getSiteSettings } from '@/lib/siteSettings';

export const revalidate = 60; // keeps the nav name in sync with Sanity within about a minute of any change

export const metadata: Metadata = {
  metadataBase: new URL('https://thepiash.com'),
  title: {
    default: 'Mohammad Piash — E-commerce Operations & Planning',
    template: '%s · Mohammad Piash',
  },
  description:
    'E-commerce Operations & Planning professional. Last-mile operations, fleet management, 3PL, project implementation and analytics at Al-Dawaa Medical Services Co.',
  keywords: [
    'operations planning portfolio',
    'e-commerce operations planner',
    'business intelligence',
    'last mile delivery operations',
    'power bi analyst',
    'logistics technology',
  ],
  openGraph: {
    title: 'Mohammad Piash — E-commerce Operations & Planning',
    description: 'E-commerce Operations & Planning professional — last-mile, fleet, 3PL, delivery performance, project implementation and analytics.',
    url: 'https://thepiash.com',
    siteName: 'Mohammad Piash',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mohammad Piash — E-commerce Operations & Planning',
    description: 'E-commerce Operations & Planning professional — last-mile, fleet, 3PL, delivery performance, project implementation and analytics.',
    images: ['/og-image.png'],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://thepiash.com' },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme')||'light';document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-obsidian text-fg font-body">
        <div className="grain" />
        <Navbar name={settings.name} />
        {children}
      </body>
    </html>
  );
}
