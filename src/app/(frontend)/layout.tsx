import React from 'react'
import './styles.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import { getCurrentUser } from '@/lib/auth'
import Login from './login/page'
import Navbar from './Navbar/Navbar'
import { ExpenseProvider } from './expense/context/ExpenseContext'
import { AuthProvider } from './Context/AuthContext'

export const metadata = {
  description: '',
  title: 'JODHPUR MINES',
}

export const dynamic = 'force-dynamic'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()

  return (
    <html lang="en" className="dark">
      <body>
        {user ? (
          <AuthProvider>
            <Navbar />
            <main className="flex-1">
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
