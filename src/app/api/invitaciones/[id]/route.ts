import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/server'
import type { EstadoInvitacion } from '@/lib/types'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

const ESTADOS: EstadoInvitacion[] = ['pendiente', 'aceptada', 'rechazada']

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = (await request.json()) as {
      titulo?: string
      mensaje?: string
      fecha?: string | null
      estado?: EstadoInvitacion
    }

    const updates: Record<string, unknown> = {}
    if (typeof body.titulo === 'string') {
      const titulo = body.titulo.trim()
      if (!titulo) {
        return NextResponse.json({ error: 'El título no puede estar vacío.' }, { status: 400 })
      }
      updates.titulo = titulo
    }
    if (typeof body.mensaje === 'string') {
      updates.mensaje = body.mensaje.trim()
    }
    if (body.fecha !== undefined) {
      updates.fecha = body.fecha || null
    }
    if (body.estado && ESTADOS.includes(body.estado)) {
      updates.estado = body.estado
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No hay cambios para guardar.' }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('invitaciones')
      .update(updates)
      .eq('id', id)
      .select(
        'id, creada_por, plan_id, titulo, mensaje, fecha, estado, created_at, plan:planes(id, emoji, titulo, descripcion)'
      )
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const rawPlan = Array.isArray(data.plan) ? data.plan[0] : data.plan
    return NextResponse.json({ invitacion: { ...data, plan: rawPlan ?? null } })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar invitación'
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
    const { error } = await supabase.from('invitaciones').delete().eq('id', id)
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al eliminar invitación'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
