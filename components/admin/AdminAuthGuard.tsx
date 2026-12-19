'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'
import Sidebar from './Sidebar'

interface Props {
  children: React.ReactNode
  version: string
}

export default function AdminAuthGuard({ children, version }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [checking, setChecking] = useState(true)

  const isLoginPage = pathname === '/admin/login'

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUserEmail(session.user.email ?? '')
      } else if (!isLoginPage) {
        router.replace('/admin/login')
      }
      setChecking(false)
    })
  }, [isLoginPage, router])

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-legnar-black">
        <p className="text-sm text-legnar-gray">Verificando sesión...</p>
      </div>
    )
  }

  if (!userEmail) {
    return (
      <div className="min-h-screen bg-legnar-black">
        {children}
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-legnar-black">
      <Sidebar userEmail={userEmail} version={version} />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
