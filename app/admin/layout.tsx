import { version } from '../../package.json'
import AdminAuthGuard from '@/components/admin/AdminAuthGuard'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Admin — Legnar Apex',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminAuthGuard version={version}>{children}</AdminAuthGuard>
}
