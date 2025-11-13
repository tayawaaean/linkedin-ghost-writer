import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI LinkedIn Ghostwriter - Generate Engaging LinkedIn Posts',
  description: 'AI-powered tool that generates personalized LinkedIn posts based on your profile and goals',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

