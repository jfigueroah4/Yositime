import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/server'
import { getMonthsOfYear } from '@/lib/dates'
import type { MesResumen } from '@/lib/types'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const currentYear = new Date().getFullYear()
    const year = Number(searchParams.get('year') || currentYear)

    const months = getMonthsOfYear(year)
    const start = `${year}-01-01`
    const end = `${year}-12-31`

    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('invitaciones')
      .select('fecha, estado')
      .gte('fecha', start)
      .lte('fecha', end)
      .neq('estado', 'rechazada')

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const counts = new Map<number, number>()
    for (const row of data ?? []) {
      if (!row.fecha) continue
      const m = Number(row.fecha.split('-')[1])
      if (m >= 1 && m <= 12) {
        counts.set(m, (counts.get(m) ?? 0) + 1)
      }
    }

    const meses: MesResumen[] = months.map((m) => ({
      ...m,
      cantidadPlanes: counts.get(m.month) ?? 0,
    }))

    return NextResponse.json({ year, meses })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al cargar resumen'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
