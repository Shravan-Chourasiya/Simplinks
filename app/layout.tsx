import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ClerkProvider } from '@clerk/nextjs'
import { ThemeProvider } from '@/components/ThemeProvider'
import ToastNotifications from '@/components/ToastNotifications'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Linkora - URL Shortener',
  description: 'Create short, memorable links with Linkora. Fast, reliable, and secure URL shortening service.',
  keywords: 'URL shortener, link shortener, short links, Linkora',
  authors: [{ name: 'Linkora Team' }],
  openGraph: {
    title: 'Linkora - URL Shortener',
    description: 'Create short, memorable links with Linkora',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Linkora - URL Shortener',
    description: 'Create short, memorable links with Linkora',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: 'var(--brand-color)',
          colorBackground: 'var(--surface-color)',
        },
      }}
    >
      <html lang="en">
        <body className={inter.className}>
          <ThemeProvider>
            {children}
            <ToastNotifications />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  )
} 