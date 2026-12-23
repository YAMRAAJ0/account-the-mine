import React from 'react'
import { Inter } from 'next/font/google'
import './styles.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import { getCurrentUser } from '@/lib/auth'
import Login from './login/page'
import Navbar from './Navbar/Navbar'
import { ExpenseProvider } from './expense/context/ExpenseContext'
import { AuthProvider } from './Context/AuthContext'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata = {
  description: 'Financial Ledger & Cash Management System for Jodhpur Mines',
  title: 'Jodhpur Mines — Financial Ledger',
}

export const dynamic = 'force-dynamic'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()

  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} app-body antialiased`} suppressHydrationWarning>
        {user ? (
          <AuthProvider>
            <Navbar />
            <main className="app-main page-enter">
              <ExpenseProvider>{children}</ExpenseProvider>
            </main>
          </AuthProvider>
        ) : (
          <AuthProvider>
            <Login />
          </AuthProvider>
        )}
      </body>
    </html>
  )
}
