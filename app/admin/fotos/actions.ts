'use server'

import { getAdminSupabase } from '@/lib/supabase-admin'

export async function eliminarFoto(id: string): Promise<void> {
  const apiUrl = process.env.API_URL

  if (apiUrl) {
    // Spring Boot deletes from both R2 and DB
    const res = await fetch(`${apiUrl}/fotos/${id}`, {
      method: 'DELETE',
      headers: { 'X-Internal-Key': process.env.INTERNAL_API_KEY ?? '' },
    })
    if (!res.ok && res.status !== 404) {
      throw new Error(`Error del backend al eliminar: ${res.status}`)
    }
  } else {
    // Fallback: deletes from DB only — R2 object will be orphaned until backend is configured
    const { error } = await getAdminSupabase().from('photos').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }
}

export async function eliminarFotos(ids: string[]): Promise<void> {
  await Promise.all(ids.map((id) => eliminarFoto(id)))
}
