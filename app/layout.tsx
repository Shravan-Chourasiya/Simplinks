import type { Metadata } from 'next';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { ThemeProvider } from '@/components/ThemeProvider';
import ToastNotifications from '@/components/ToastNotifications';

export const metadata: Metadata = {
  title: {
    default: 'SimpLinks — Short links, simple sharing',
    template: '%s | SimpLinks',
  },
  description: 'Shorten a URL, choose a custom alias, or create a QR code with SimpLinks.',
  keywords: 'URL shortener, link shortener, short links, QR codes, SimpLinks',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/logo.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
    apple: '/logo.svg',
  },
  openGraph: {
    title: 'SimpLinks — Short links, simple sharing',
    description: 'Shorten a URL, choose a custom alias, or create a QR code with SimpLinks.',
    type: 'website',
    images: [{ url: '/logo-text.svg', width: 1200, height: 300, alt: 'SimpLinks Logo' }],
  },
  twitter: {
    card: 'summary',
    title: 'SimpLinks — Short links, simple sharing',
    description: 'Shorten a URL, choose a custom alias, or create a QR code with SimpLinks.',
    images: ['/logo-text.svg'],
  },
};

const themeInitialization = `
  try {
    var saved = localStorage.getItem('simplinks-theme');
    var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
  } catch (error) {
    console.warn('Theme preference storage is unavailable:', error);
    document.documentElement.classList.toggle('dark', window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: 'var(--brand-color)',
          colorBackground: 'var(--surface)',
        },
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="manifest" href="/site.webmanifest" />
          <script dangerouslySetInnerHTML={{ __html: themeInitialization }} />
        </head>
        <body>
          <ThemeProvider>
            <a className="skip-link" href="#main-content">Skip to content</a>
            {children}
            <ToastNotifications />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
