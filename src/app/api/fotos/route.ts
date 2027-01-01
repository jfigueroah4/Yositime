import { NextRequest, NextResponse } from 'next/server'
import { createSignedFotoUrl, getStorageBucket, getSupabaseAdmin } from '@/lib/supabase/server'
import { getMonthDateRange } from '@/lib/dates'
import type { Foto } from '@/lib/types'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const yearParam = Number(searchParams.get('year') || '0')
    const monthParam = Number(searchParams.get('month') || '0')
    const invitacionId = searchParams.get('invitacion_id')

    const supabase = getSupabaseAdmin()
    let query = supabase
      .from('fotos')
      .select('id, invitacion_id, ruta, frase, fecha, created_at')
      .order('fecha', { ascending: false })
      .order('created_at', { ascending: false })

    if (yearParam > 2000 && monthParam >= 1 && monthParam <= 12) {
      const { start, end } = getMonthDateRange(yearParam, monthParam)
      query = query.gte('fecha', start).lte('fecha', end)
    }

    if (invitacionId) {
      query = query.eq('invitacion_id', invitacionId)
    }

    const { data, error } = await query
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const fotos: Foto[] = await Promise.all(
      (data ?? []).map(async (row) => ({
        ...row,
        url: await createSignedFotoUrl(row.ruta),
      }))
    )

    return NextResponse.json({ fotos })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al obtener fotos'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const frase = String(formData.get('frase') ?? '').trim()
    const fecha = String(formData.get('fecha') ?? '').trim()
    const invitacionIdRaw = String(formData.get('invitacion_id') ?? '').trim()
    const invitacion_id = invitacionIdRaw || null

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Selecciona una imagen válida.' }, { status: 400 })
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'El archivo debe ser una imagen.' }, { status: 400 })
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'La imagen no puede superar 10 MB.' }, { status: 400 })
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      return NextResponse.json({ error: 'Selecciona una fecha válida.' }, { status: 400 })
    }

    const extFromName = file.name.split('.').pop()?.toLowerCase()
    const safeExt = extFromName && /^[a-z0-9]+$/.test(extFromName) ? extFromName : 'jpg'
    const [year, month] = fecha.split('-')
    const uniqueName = `${crypto.randomUUID()}.${safeExt}`
    const ruta = `${year}/${month}/${uniqueName}`

    const arrayBuffer = await file.arrayBuffer()
    const supabase = getSupabaseAdmin()
    const bucket = getStorageBucket()

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(ruta, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 })
    }

    const { data, error: insertError } = await supabase
      .from('fotos')
      .insert({
        invitacion_id,
        ruta,
        frase,
        fecha,
      })
      .select('id, invitacion_id, ruta, frase, fecha, created_at')
      .single()

    if (insertError) {
      await supabase.storage.from(bucket).remove([ruta])
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    const url = await createSignedFotoUrl(data.ruta)
    return NextResponse.json({ foto: { ...data, url } }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al subir foto'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
