import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'

import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '@/lib/site'
import { structuredDataJson } from '@/lib/structured-data'
import './globals.css'

const funnelDisplay = localFont({
  src: './fonts/funnel-display.woff2',
  weight: '300 800',
  variable: '--font-funnel-display',
  display: 'swap',
})

const funnelSans = localFont({
  src: './fonts/funnel-sans.woff2',
  weight: '300 800',
  variable: '--font-funnel-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: 'Contested',
  authors: [{ name: 'Aram Vartanian' }],
  alternates: { canonical: '/' },
  // Proves to Google Search Console who owns the site. Public by design, keep it.
  verification: { google: 'Yn0_a49hWQQ0gEl3CA51RhZXSbTeAvxr43_-8x0_ve4' },
  openGraph: { type: 'website', url: '/', siteName: 'Contested', title: SITE_TITLE, description: SITE_DESCRIPTION, locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: SITE_TITLE, description: SITE_DESCRIPTION },
}

export const viewport: Viewport = { themeColor: '#f5f9f7', colorScheme: 'light' }

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${funnelDisplay.variable} ${funnelSans.variable}`}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson() }} />
      </body>
    </html>
  )
}
