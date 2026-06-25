import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Gigling Scout 🐴',
  description: 'Race intelligence for Gigling Racing — find your best race picks',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#0a0a1a] text-white min-h-screen`}>
        {children}
        <footer className="border-t border-slate-800 mt-8 py-4 text-center text-xs text-slate-500">
          Built for <span className="text-purple-400 font-medium">GIGATHON 1</span> hackathon
        </footer>
        <Toaster theme="dark" />
      </body>
    </html>
  )
}
