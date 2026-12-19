import { createClient } from '@supabase/supabase-js'

// Service role client — bypasses RLS. Server-side only.
// Created lazily so it reads process.env at request time (not at module load).
export function getAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL    ?? 'https://placeholder.supabase.co',
    process.env.SUPABASE_SERVICE_ROLE_KEY   ?? 'placeholder-service-role',
    { auth: { autoRefreshToken: false, persistSession: false } },
  )
}
