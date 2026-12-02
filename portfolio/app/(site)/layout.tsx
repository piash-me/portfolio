import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import { getSiteSettings } from '@/lib/siteSettings';

export const revalidate = 60; // keeps the nav name in sync with Sanity within about a minute of any change

export const metadata: Metadata = {
  metadataBase: new URL('https://thepiash.com'),
  title: {
    default: 'Mohammad Piash — Data Analyst in Operations',
    template: '%s · Mohammad Piash',
  },
  description:
    'Data Analyst working inside e-commerce operations. Last-mile logistics, SQL, Power BI, and process improvement at Al-Dawaa Medical Services Co.',
  keywords: [
    'data analyst portfolio',
    'operations data analyst',
    'business intelligence',
    'last mile delivery operations',
    'power bi analyst',
    'logistics technology',
  ],
  openGraph: {
    title: 'Mohammad Piash — Data Analyst in Operations',
    description: 'E-commerce Operations & Planning professional — last-mile, fleet, 3PL, SLA performance, project implementation and analytics.',
    url: 'https://thepiash.com',
    siteName: 'Mohammad Piash',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mohammad Piash — Data Analyst in Operations',
    description: 'E-commerce Operations & Planning professional — last-mile, fleet, 3PL, SLA performance, project implementation and analytics.',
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
