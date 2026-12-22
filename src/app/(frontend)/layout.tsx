import React from 'react'
import './styles.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import { headers as getHeaders } from 'next/headers.js'
import { getPayload } from 'payload'
import config from '@/payload.config'
import Login from './login/page'
import Navbar from './Navbar/Navbar'
import { ExpenseProvider } from './expense/context/ExpenseContext';
import { AuthProvider } from './Context/AuthContext';
export const metadata = {
  description: '',
  title: 'JODHPUR MINES',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headers = await getHeaders()
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const { user } = await payload.auth({ headers })
  return (
    <html lang="en" className="dark">
      <body >
          {user && <AuthProvider><Navbar /></AuthProvider>}
          {!user &&  <Login />}
          {user && <main className="flex-1"><AuthProvider><ExpenseProvider>{children}</ExpenseProvider></AuthProvider></main>}
      </body>
    </html>
  )
}