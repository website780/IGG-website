import type { Metadata, Viewport } from 'next';
import { Archivo, IBM_Plex_Mono, Inter } from 'next/font/google';
import localFont from 'next/font/local';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import SmoothScroll from '@/components/layout/SmoothScroll';
import RevealObserver from '@/components/layout/RevealObserver';
import './globals.css';
import '@/styles/inner.css';
import '@/styles/pages.css';

// Self-hosted at build time by next/font: no request to Google at runtime, no layout shift.
const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo', display: 'swap' });
// Archivo with its width axis (Latin, SIL Open Font License), for the condensed titles and figures
// below the hero (font-stretch). Self-hosted under its own family name and not preloaded, so the
// hero keeps loading only the regular Archivo file.
const archivoWide = localFont({
  src: './fonts/archivo-wide-latin.woff2',
  variable: '--font-archivo-wide',
  weight: '100 900',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://iggtechnology.com'),
  title: {
    default: 'IGG Technology — Enterprise IT, elevated by intelligence',
    template: '%s · IGG Technology',
  },
  description:
    'IGG Technology engineers every layer of the modern enterprise: managed IT and network, cybersecurity, cloud, data and AI, elevated by the IGG Intelligence Layer.',
};

// the phone browser bar matches the light inner pages; the homepage sets its own dark colour
export const viewport: Viewport = {
  themeColor: '#fbfaf7',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${archivoWide.variable} ${inter.variable} ${plexMono.variable}`}>
      {/* browser extensions (e.g. ColorZilla) add attributes to <body> before React loads;
          this ignores those on <body> itself only, not on anything inside it */}
      <body suppressHydrationWarning>
        <SmoothScroll />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <RevealObserver />
      </body>
    </html>
  );
}
