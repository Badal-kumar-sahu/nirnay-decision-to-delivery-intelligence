import type { Metadata } from 'next';
import { DM_Sans, IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NIRNAY — Decision-to-Delivery Intelligence',
  description:
    'Evidence-first decision-to-delivery intelligence platform connecting Confluence decisions with Jira execution, human approvals, and verified outcomes.',
  openGraph: {
    title: 'NIRNAY — Decision-to-Delivery Intelligence',
    description:
      'Evidence-first decision-to-delivery intelligence platform connecting Confluence decisions with Jira execution, human approvals, and verified outcomes.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NIRNAY — Decision-to-Delivery Intelligence',
    description:
      'Evidence-first decision-to-delivery intelligence platform connecting Confluence decisions with Jira execution, human approvals, and verified outcomes.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="font-sans antialiased bg-[#F8FAFC] text-[#0F172A]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
