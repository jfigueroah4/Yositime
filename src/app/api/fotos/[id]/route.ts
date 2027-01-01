import { NextRequest, NextResponse } from 'next/server'
import { getStorageBucket, getSupabaseAdmin } from '@/lib/supabase/server'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const supabase = getSupabaseAdmin()

    const { data: existing, error: fetchError } = await supabase
      .from('fotos')
      .select('id, ruta')
      .eq('id', id)
      .single()

    if (fetchError || !existing) {
      return NextResponse.json({ error: 'Foto no encontrada.' }, { status: 404 })
    }

    const { error: deleteError } = await supabase.from('fotos').delete().eq('id', id)
    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    await supabase.storage.from(getStorageBucket()).remove([existing.ruta])
    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al eliminar foto'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
