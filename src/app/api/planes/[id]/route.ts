import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/server'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = (await request.json()) as {
      titulo?: string
      descripcion?: string
      emoji?: string
      imagen_url?: string | null
      activo?: boolean
    }

    const updates: Record<string, unknown> = {}
    if (typeof body.titulo === 'string') {
      const titulo = body.titulo.trim()
      if (!titulo) {
        return NextResponse.json({ error: 'El título no puede estar vacío.' }, { status: 400 })
      }
      updates.titulo = titulo
    }
    if (typeof body.descripcion === 'string') {
      updates.descripcion = body.descripcion.trim()
    }
    if (typeof body.emoji === 'string') {
      updates.emoji = body.emoji.trim() || '🎀'
    }
    if (body.imagen_url !== undefined) {
      updates.imagen_url = body.imagen_url?.trim() || null
    }
    if (typeof body.activo === 'boolean') {
      updates.activo = body.activo
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No hay cambios para guardar.' }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()
    let { data, error } = await supabase
      .from('planes')
      .update(updates)
      .eq('id', id)
      .select('id, titulo, descripcion, emoji, imagen_url, activo, created_at')
      .single()

    if (error && error.message.includes('imagen_url')) {
      delete updates.imagen_url
      const fallback = await supabase
        .from('planes')
        .update(updates)
        .eq('id', id)
        .select('id, titulo, descripcion, emoji, activo, created_at')
        .single()
      data = fallback.data ? { ...fallback.data, imagen_url: null } : null
      error = fallback.error
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ plan: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar plan'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const supabase = getSupabaseAdmin()
    const { error } = await supabase.from('planes').delete().eq('id', id)
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al eliminar plan'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
