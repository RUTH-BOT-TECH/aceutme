import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DisclaimerStrip from '@/components/DisclaimerStrip';

const inter = Inter({ subsets: ['latin'] });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://aceutme-ng.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'AceUTME — Free JAMB CBT Simulator & Past Questions',
    template: '%s',
  },
  description:
    'Free timed JAMB UTME CBT practice on real past questions. No sign-up, no install, works on any phone. Post-UTME context for Nigerian universities.',
  keywords: [
    'JAMB past questions',
    'JAMB CBT practice',
    'UTME simulator',
    'Post-UTME past questions',
    'Nigerian university admission',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'AceUTME',
    title: 'AceUTME — Free JAMB CBT Simulator & Past Questions',
    description:
      'Free timed JAMB UTME CBT practice on real past questions. No sign-up, no install, works on any phone.',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AceUTME — Free JAMB CBT Simulator',
    description: 'Free timed JAMB UTME CBT practice. No sign-up, no install.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased`}>
        <Navbar />
        <main className="flex-1">{children}</main>
        <DisclaimerStrip />
        <Footer />
      </body>
    </html>
  );
}
