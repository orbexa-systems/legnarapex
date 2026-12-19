'use server'

import { getAdminSupabase } from '@/lib/supabase-admin'

export async function toggleLugar(id: string, active: boolean): Promise<void> {
  const { error } = await getAdminSupabase().from('locations').update({ active }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function agregarLugar(nombre: string): Promise<void> {
  const { error } = await getAdminSupabase().from('locations').insert({ name: nombre.trim() })
  if (error) throw new Error(error.message)
}
