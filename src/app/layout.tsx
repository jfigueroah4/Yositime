import type { Metadata, Viewport } from 'next'
import { Pacifico, Poppins } from 'next/font/google'
import './globals.css'
import { LoadingScreen } from '@/components/LoadingScreen'
import { CornerPeekGif } from '@/components/CornerPeekGif'
import { BottomNavbar } from '@/components/BottomNavbar'
import { TopHeader } from '@/components/TopHeader'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
})

const pacifico = Pacifico({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-pacifico',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Yositime — Bitácora de Nosotros',
  description: 'Nuestra bitácora de planes, sobres sorpresa y recuerdos favoritos.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FFF5F8',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${poppins.variable} ${pacifico.variable}`}>
      <body className="marie-bg min-h-screen font-poppins antialiased text-marie-ink">
        <LoadingScreen />
        <TopHeader />
        <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-4 sm:px-6 sm:pt-6 md:pb-16">
          {children}
        </main>
        <CornerPeekGif />
        <BottomNavbar />
      </body>
    </html>
  )
}
