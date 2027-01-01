import { NextRequest, NextResponse } from 'next/server'
import { createSignedFotoUrl, getSupabaseAdmin } from '@/lib/supabase/server'
import { getMonthDateRange } from '@/lib/dates'
import type { CreadorInvitacion, EstadoInvitacion, Invitacion } from '@/lib/types'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

const CREADORES: CreadorInvitacion[] = ['yo', 'ella']
const ESTADOS: EstadoInvitacion[] = ['pendiente', 'aceptada', 'rechazada']

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const yearParam = Number(searchParams.get('year') || '0')
    const monthParam = Number(searchParams.get('month') || '0')
    const estadoParam = searchParams.get('estado')
    const conFotos = searchParams.get('conFotos') === 'true'

    const supabase = getSupabaseAdmin()
    let query = supabase
      .from('invitaciones')
      .select(
        'id, creada_por, plan_id, titulo, mensaje, fecha, estado, created_at, plan:planes(id, emoji, titulo, descripcion)'
      )
      .order('fecha', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false })

    if (yearParam > 2000 && monthParam >= 1 && monthParam <= 12) {
      const { start, end } = getMonthDateRange(yearParam, monthParam)
      query = query.gte('fecha', start).lte('fecha', end)
    }

    if (estadoParam && ESTADOS.includes(estadoParam as EstadoInvitacion)) {
      query = query.eq('estado', estadoParam)
    }

    const { data, error } = await query
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const rows = (data ?? []).map((row) => {
      const rawPlan = Array.isArray(row.plan) ? row.plan[0] : row.plan
      return {
        ...row,
        plan: rawPlan ?? null,
        foto_url: null as string | null,
      }
    }) as Invitacion[]

    if (conFotos && rows.length > 0) {
      const ids = rows.map((r) => r.id)
      const { data: fotosData } = await supabase
        .from('fotos')
        .select('id, invitacion_id, ruta, fecha, created_at')
        .in('invitacion_id', ids)
        .order('created_at', { ascending: false })

      const firstByInv = new Map<string, string>()
      for (const foto of fotosData ?? []) {
        if (foto.invitacion_id && !firstByInv.has(foto.invitacion_id)) {
          firstByInv.set(foto.invitacion_id, foto.ruta)
        }
      }

      await Promise.all(
        rows.map(async (row) => {
          const ruta = firstByInv.get(row.id)
          if (ruta) {
            row.foto_url = await createSignedFotoUrl(ruta)
          }
        })
      )
    }

    return NextResponse.json({ invitaciones: rows })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al obtener invitaciones'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      creada_por?: CreadorInvitacion
      plan_id?: string | null
      titulo?: string
      mensaje?: string
      fecha?: string | null
      estado?: EstadoInvitacion
    }

    const titulo = body.titulo?.trim()
    if (!titulo) {
      return NextResponse.json({ error: 'El título es obligatorio.' }, { status: 400 })
    }

    const creada_por: CreadorInvitacion = CREADORES.includes(
      body.creada_por as CreadorInvitacion
    )
      ? (body.creada_por as CreadorInvitacion)
      : 'ella'

    const estado: EstadoInvitacion = ESTADOS.includes(body.estado as EstadoInvitacion)
      ? (body.estado as EstadoInvitacion)
      : 'pendiente'

    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('invitaciones')
      .insert({
        creada_por,
        plan_id: body.plan_id || null,
        titulo,
        mensaje: body.mensaje?.trim() ?? '',
        fecha: body.fecha || null,
        estado,
      })
      .select(
        'id, creada_por, plan_id, titulo, mensaje, fecha, estado, created_at, plan:planes(id, emoji, titulo, descripcion)'
      )
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const rawPlan = Array.isArray(data.plan) ? data.plan[0] : data.plan
    return NextResponse.json(
      { invitacion: { ...data, plan: rawPlan ?? null } },
      { status: 201 }
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear invitación'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
