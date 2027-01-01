import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const soloActivos = searchParams.get('activos') === 'true'
    const randomCount = Number(searchParams.get('random') || '0')

    const supabase = getSupabaseAdmin()
    let query = supabase
      .from('planes')
      .select('id, titulo, descripcion, emoji, activo, created_at')
      .order('created_at', { ascending: false })

    if (soloActivos) {
      query = query.eq('activo', true)
    }

    const { data, error } = await query
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const rows = data ?? []
    if (randomCount > 0) {
      return NextResponse.json({ planes: shuffle(rows).slice(0, randomCount) })
    }

    return NextResponse.json({ planes: rows })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al obtener planes'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      titulo?: string
      descripcion?: string
      emoji?: string
      activo?: boolean
    }

    const titulo = body.titulo?.trim()
    if (!titulo) {
      return NextResponse.json({ error: 'El título es obligatorio.' }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('planes')
      .insert({
        titulo,
        descripcion: body.descripcion?.trim() ?? '',
        emoji: body.emoji?.trim() || '🎀',
        activo: body.activo ?? true,
      })
      .select('id, titulo, descripcion, emoji, activo, created_at')
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ plan: data }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear plan'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
