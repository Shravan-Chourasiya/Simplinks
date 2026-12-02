import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ClerkProvider } from '@clerk/nextjs'
import { ThemeProvider } from '@/components/ThemeProvider'
import ToastNotifications from '@/components/ToastNotifications'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SimpLinks - URL Shortener',
  description: 'Create short, memorable links with SimpLinks. Fast, reliable, and secure URL shortening service.',
  keywords: 'URL shortener, link shortener, short links, SimpLinks',
  authors: [{ name: 'SimpLinks Team' }],
  openGraph: {
    title: 'SimpLinks - URL Shortener',
    description: 'Create short, memorable links with SimpLinks',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SimpLinks - URL Shortener',
    description: 'Create short, memorable links with SimpLinks',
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
      <html lang="en" data-palette="sky">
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