import type { Metadata } from 'next'
import './globals.css'
import PWAInstaller from '@/components/PWAInstaller'

export const metadata: Metadata = {
  title: 'Productivity App',
  description: 'Calendar and To-Do List',
  manifest: '/manifest.json',
  themeColor: '#10b981',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Productivity App',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: '/icon-192x192.png',
    apple: '/icon-192x192.png',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <PWAInstaller />
      </body>
    </html>
  )
}

