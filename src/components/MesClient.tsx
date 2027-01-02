'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  Pencil,
  Plus,
  Upload,
  X,
} from 'lucide-react'
import {
  formatFechaCorta,
  getDayOfWeekLabel,
  getDaysInMonth,
  getMonthName,
  getNextMonth,
  getPrevMonth,
  toISODate,
} from '@/lib/dates'
import type { Invitacion } from '@/lib/types'
import { InvitarModal } from './InvitarModal'
import { PlanIcon } from './PlanIcon'
import { SobreAnimado } from './SobreAnimado'

export function MesClient({ year, month }: { year: number; month: number }) {
  const [invitaciones, setInvitaciones] = useState<Invitacion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sobreOpen, setSobreOpen] = useState(false)
  const [invitarOpen, setInvitarOpen] = useState(false)
  const [invitarFecha, setInvitarFecha] = useState<string | null>(null)
  const [invitarEditar, setInvitarEditar] = useState<Invitacion | null>(null)
  const [verInvitacion, setVerInvitacion] = useState<Invitacion | null>(null)
  const [uploadingFoto, setUploadingFoto] = useState(false)
  const [fotoFrase, setFotoFrase] = useState('')

  const monthName = getMonthName(month)
  const daysInMonth = getDaysInMonth(year, month)
  const prev = getPrevMonth(year, month)
  const next = getNextMonth(year, month)

  const loadMonth = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `/api/invitaciones?year=${year}&month=${month}&conFotos=true`
      )
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'No se pudieron cargar los días del mes.')
        return
      }
      const rows = (data.invitaciones ?? []) as Invitacion[]
      setInvitaciones(rows.filter((r) => r.estado !== 'rechazada'))
    } catch {
      setError('Error de conexión al cargar el mes.')
    } finally {
      setLoading(false)
    }
  }, [year, month])

  useEffect(() => {
    loadMonth()
  }, [loadMonth])

  const byDay = useMemo(() => {
    const map = new Map<number, Invitacion[]>()
    for (const inv of invitaciones) {
      if (!inv.fecha) continue
      const day = Number(inv.fecha.split('-')[2])
      if (!day) continue
      const list = map.get(day) ?? []
      list.push(inv)
      map.set(day, list)
    }
    return map
  }, [invitaciones])

  const handleOpenInvitarVacio = (day: number) => {
    setInvitarEditar(null)
    setInvitarFecha(toISODate(year, month, day))
    setInvitarOpen(true)
  }

  const handleOpenEditar = (inv: Invitacion) => {
    setInvitarEditar(inv)
    setInvitarFecha(inv.fecha)
    setInvitarOpen(true)
  }

  const handleUploadFotoForPlan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !verInvitacion) return
    setUploadingFoto(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('frase', fotoFrase.trim() || verInvitacion.titulo)
      formData.append('fecha', verInvitacion.fecha || toISODate(year, month, 1))
      formData.append('invitacion_id', verInvitacion.id)

      const res = await fetch('/api/fotos', { method: 'POST', body: formData })
      const data = await res.json()
      if (res.ok && data.foto?.url) {
        setVerInvitacion({ ...verInvitacion, foto_url: data.foto.url })
        setFotoFrase('')
        loadMonth()
      }
    } finally {
      setUploadingFoto(false)
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Navegación del mes */}
      <section className="card-domun relative overflow-hidden p-4 sm:p-5">
        <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-pink-400 via-rose-300 to-pink-400" />
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="btn-ghost-pink !px-3 !py-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Inicio</span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {prev.year === 2027 ? (
              <Link
                href={`/mes/${prev.year}/${prev.month}`}
                className="btn-secondary !h-9 !w-9 !p-0"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </Link>
            ) : (
              <span className="h-9 w-9" aria-hidden="true" />
            )}
            <div className="min-w-[116px] text-center sm:min-w-[140px]">
              <h1 className="text-base font-bold leading-tight text-marie-ink sm:text-lg">
                {monthName}
              </h1>
              <p className="text-[11px] font-medium text-pink-400">{year}</p>
            </div>
            {next.year === 2027 ? (
              <Link
                href={`/mes/${next.year}/${next.month}`}
                className="btn-secondary !h-9 !w-9 !p-0"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <span className="h-9 w-9" aria-hidden="true" />
            )}
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Cuadrícula de días: 2 por fila en celular */}
      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 md:grid-cols-4">
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const dayPlans = byDay.get(day) ?? []
          const primaryPlan = dayPlans[0]
          const dow = getDayOfWeekLabel(year, month, day)

          if (!primaryPlan) {
            return (
              <div
                key={day}
                className="flex min-h-[146px] flex-col justify-between rounded-2xl border border-gray-200/80 bg-gray-50/90 p-3 text-left transition-all hover:border-pink-200 hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-400">{day}</span>
                  <span className="text-[10px] font-medium uppercase text-gray-400">
                    {dow}
                  </span>
                </div>

                <div className="my-2">
                  <p className="text-[11px] font-medium text-gray-400">
                    Sin plan todavía
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenInvitarVacio(day)}
                  className="inline-flex w-full items-center justify-center gap-1 rounded-full border border-dashed border-gray-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-gray-500 transition-all hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600 active:scale-95"
                >
                  <Plus className="h-3 w-3" />
                  <span>Invitar</span>
                </button>
              </div>
            )
          }

          return (
            <motion.div
              key={day}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-domun relative flex min-h-[146px] flex-col overflow-hidden"
            >
              <div className="h-1 w-full bg-gradient-to-r from-pink-400 via-rose-400 to-pink-300" />

              {primaryPlan.foto_url && (
                <div className="relative h-20 w-full overflow-hidden bg-pink-50">
                  <img
                    src={primaryPlan.foto_url}
                    alt={primaryPlan.titulo}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-3">
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-bold text-marie-ink">
                      {day}{' '}
                      <span className="text-[10px] font-medium text-marie-muted">{dow}</span>
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-pink-50 text-pink-500">
                      <PlanIcon
                        titulo={primaryPlan.titulo}
                        emoji={primaryPlan.plan?.emoji}
                        className="h-4 w-4"
                      />
                    </span>
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs font-bold leading-snug text-marie-ink">
                    {primaryPlan.titulo}
                  </p>

                  {primaryPlan.estado === 'pendiente' && (
                    <span className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-semibold text-amber-600">
                      Pendiente
                    </span>
                  )}
                  {dayPlans.length > 1 && (
                    <span className="ml-1 mt-1 inline-block rounded-full bg-pink-50 px-2 py-0.5 text-[9px] font-semibold text-pink-500">
                      +{dayPlans.length - 1} más
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-1.5 border-t border-pink-50 pt-2">
                  <button
                    type="button"
                    onClick={() => setVerInvitacion(primaryPlan)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-pink-50 px-2 py-1 text-[10px] font-semibold text-pink-600 transition-colors hover:bg-pink-100 active:scale-95"
                  >
                    <Eye className="h-3 w-3" />
                    <span>Ver</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEditar(primaryPlan)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-pink-200 bg-white px-2 py-1 text-[10px] font-semibold text-marie-ink transition-colors hover:bg-pink-50 active:scale-95"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Editar</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </section>

      {loading && (
        <p className="py-2 text-center text-xs text-pink-400">Actualizando días...</p>
      )}

      {/* Sobre flotante para volver a abrirlo dentro de cada mes */}
      <motion.button
        type="button"
        onClick={() => setSobreOpen(true)}
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        aria-label="Abrir sobre sorpresa"
        className="fixed bottom-20 right-4 z-[46] flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-pink-400 to-rose-400 text-white shadow-pink transition-transform hover:scale-105 active:scale-95 md:bottom-6 md:right-6"
      >
        <Mail className="h-6 w-6" />
      </motion.button>

      {/* Sobre animado */}
      <SobreAnimado
        open={sobreOpen}
        year={year}
        month={month}
        insideMonth
        onClose={() => setSobreOpen(false)}
        onPlanSaved={() => loadMonth()}
      />

      {/* Modal Invitar / Editar */}
      <InvitarModal
        open={invitarOpen}
        onClose={() => {
          setInvitarOpen(false)
          setInvitarEditar(null)
        }}
        defaultFecha={invitarFecha}
        invitacionEditar={invitarEditar}
        creadaPor="ella"
        onSaved={() => loadMonth()}
        onDeleted={() => loadMonth()}
      />

      {/* Modal Ver detalle del día */}
      <AnimatePresence>
        {verInvitacion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-end justify-center bg-[#3F2D36]/55 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setVerInvitacion(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.96 }}
              className="w-full max-w-md rounded-t-3xl border border-pink-100 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-pink-500">
                    <PlanIcon
                      titulo={verInvitacion.titulo}
                      emoji={verInvitacion.plan?.emoji}
                      className="h-6 w-6"
                    />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-marie-ink">
                      {verInvitacion.titulo}
                    </h2>
                    <p className="text-xs text-pink-500">
                      {formatFechaCorta(verInvitacion.fecha)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVerInvitacion(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-50 text-marie-muted hover:bg-pink-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {verInvitacion.foto_url && (
                <div className="mb-3 overflow-hidden rounded-2xl border border-pink-100">
                  <img
                    src={verInvitacion.foto_url}
                    alt={verInvitacion.titulo}
                    className="max-h-60 w-full object-cover"
                  />
                </div>
              )}

              {verInvitacion.mensaje && (
                <p className="rounded-2xl bg-pink-50/60 p-3.5 text-sm text-marie-ink">
                  {verInvitacion.mensaje}
                </p>
              )}

              <div className="mt-4 space-y-2 border-t border-pink-100 pt-3">
                <p className="text-[11px] font-semibold text-marie-muted">
                  Añadir foto de este recuerdo
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={fotoFrase}
                    onChange={(e) => setFotoFrase(e.target.value)}
                    placeholder="Frase bonita (opcional)"
                    className="input-marie !py-2 !text-xs flex-1"
                  />
                  <label className="btn-secondary !px-3.5 !py-2 !text-xs cursor-pointer shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingFoto ? '...' : 'Foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingFoto}
                      onChange={handleUploadFotoForPlan}
                    />
                  </label>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = verInvitacion
                    setVerInvitacion(null)
                    handleOpenEditar(target)
                  }}
                  className="btn-secondary flex-1"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVerInvitacion(null)}
                  className="btn-primary flex-1"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
