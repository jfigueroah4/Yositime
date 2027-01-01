'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, CalendarHeart, ChevronLeft, ChevronRight, Mail } from 'lucide-react'
import { GIFS } from '@/lib/constants'
import { getMonthsOfYear } from '@/lib/dates'
import type { MesResumen } from '@/lib/types'
import { SobreAnimado } from './SobreAnimado'

export function InicioClient({ initialYear }: { initialYear: number }) {
  const [year, setYear] = useState(initialYear)
  const [meses, setMeses] = useState<MesResumen[]>(() =>
    getMonthsOfYear(initialYear).map((m) => ({ ...m, cantidadPlanes: 0 }))
  )
  const [loading, setLoading] = useState(true)
  const [showCalendar, setShowCalendar] = useState(false)
  const [activeMonth, setActiveMonth] = useState<{ year: number; month: number } | null>(null)
  const [configError, setConfigError] = useState<string | null>(null)

  const loadResumen = useCallback(async (targetYear: number) => {
    setLoading(true)
    setConfigError(null)
    try {
      const res = await fetch(`/api/resumen?year=${targetYear}`)
      const data = await res.json()
      if (!res.ok) {
        setConfigError(data.error || 'Aún no se pudo conectar con Supabase.')
        setMeses(getMonthsOfYear(targetYear).map((m) => ({ ...m, cantidadPlanes: 0 })))
        return
      }
      setMeses(data.meses ?? [])
    } catch {
      setConfigError('No se pudieron cargar los meses.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadResumen(year)
  }, [year, loadResumen])

  const totalPlanes = meses.reduce((acc, m) => acc + m.cantidadPlanes, 0)

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {!showCalendar ? (
          /* ==================== PORTADA DE BIENVENIDA ==================== */
          <motion.section
            key="welcome"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35 }}
            className="flex min-h-[72vh] flex-col items-center justify-center px-2 py-6 text-center"
          >
            <p className="text-xl font-semibold tracking-tight text-marie-ink sm:text-2xl">
              Holaaa osi 🎀
            </p>

            <h1 className="mt-2 bg-gradient-to-r from-pink-600 via-rose-500 to-fuchsia-500 bg-clip-text font-display text-5xl leading-[1.15] text-transparent drop-shadow-sm sm:text-7xl">
              ¡Feliz Año!
            </h1>

            <p className="mt-3 max-w-md text-sm text-marie-muted sm:text-base">
              Hice este rinconcito solo para nosotros, lleno de sobres sorpresa, planes
              juntos y recuerdos bonitos.
            </p>

            {/* Imagen grande SIN fondo (mix-blend-multiply como PNG flotante) */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              className="my-5 flex items-center justify-center sm:my-7"
            >
              <img
                src={GIFS.loading}
                alt="Marie"
                className="h-56 w-auto max-w-[82vw] object-contain mix-blend-multiply sm:h-72"
              />
            </motion.div>

            <button
              type="button"
              onClick={() => setShowCalendar(true)}
              className="btn-primary !px-7 !py-3.5 !text-sm sm:!text-base"
            >
              <span>Ver nuestra bitácora</span>
              <ArrowDown className="h-4 w-4" />
            </button>
          </motion.section>
        ) : (
          /* ==================== BITÁCORA POR MESES ==================== */
          <motion.div
            key="calendar"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-5"
          >
            <section className="card-domun relative overflow-hidden p-5 sm:p-6">
              <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-pink-400 via-rose-300 to-pink-400" />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <button
                    type="button"
                    onClick={() => setShowCalendar(false)}
                    className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-pink-400 hover:text-pink-600"
                  >
                    ← Inicio · Holaaa osi
                  </button>
                  <h1 className="text-xl font-bold text-marie-ink sm:text-2xl">
                    Toca un mes y abre tu sobre 💌
                  </h1>
                  <p className="mt-1 text-xs text-marie-muted sm:text-sm">
                    {loading
                      ? 'Contando nuestros planes...'
                      : `${totalPlanes} ${totalPlanes === 1 ? 'plan guardado' : 'planes guardados'} en ${year}`}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => setYear((y) => y - 1)}
                    className="btn-secondary !h-9 !w-9 !p-0"
                    aria-label="Año anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-[60px] text-center text-sm font-bold text-marie-ink">
                    {year}
                  </span>
                  <button
                    type="button"
                    onClick={() => setYear((y) => y + 1)}
                    className="btn-secondary !h-9 !w-9 !p-0"
                    aria-label="Año siguiente"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </section>

            {configError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                {configError}
              </div>
            )}

            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
              {meses.map((mes, idx) => {
                const hasPlanes = mes.cantidadPlanes > 0
                return (
                  <motion.div
                    key={`${mes.year}-${mes.month}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.025 }}
                    className="card-domun group relative flex flex-col overflow-hidden"
                  >
                    {hasPlanes && (
                      <div className="h-1.5 w-full bg-gradient-to-r from-pink-400 via-rose-400 to-pink-300" />
                    )}

                    <button
                      type="button"
                      onClick={() => setActiveMonth({ year: mes.year, month: mes.month })}
                      className="flex flex-1 flex-col items-start p-4 text-left transition-colors hover:bg-pink-50/40 active:scale-[0.98]"
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-[11px] font-semibold text-pink-400">{mes.year}</span>
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full transition-transform group-hover:scale-110 ${
                            hasPlanes ? 'bg-pink-100 text-pink-500' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          <Mail className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      <h2 className="mt-2 text-base font-bold text-marie-ink sm:text-lg">
                        {mes.nombre}
                      </h2>

                      <div className="mt-3 flex items-center gap-1.5">
                        <CalendarHeart
                          className={`h-3.5 w-3.5 ${hasPlanes ? 'text-pink-500' : 'text-gray-300'}`}
                        />
                        <span
                          className={`text-xs font-medium ${
                            hasPlanes ? 'text-pink-600' : 'text-marie-muted'
                          }`}
                        >
                          {mes.cantidadPlanes} {mes.cantidadPlanes === 1 ? 'plan' : 'planes'}
                        </span>
                      </div>
                    </button>

                    <div className="border-t border-pink-50 px-3 py-2">
                      <Link
                        href={`/mes/${mes.year}/${mes.month}`}
                        className="block text-center text-[11px] font-semibold text-marie-muted transition-colors hover:text-pink-500"
                      >
                        Ver días →
                      </Link>
                    </div>
                  </motion.div>
                )
              })}
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <SobreAnimado
        open={Boolean(activeMonth)}
        year={activeMonth?.year ?? year}
        month={activeMonth?.month ?? 1}
        onClose={() => setActiveMonth(null)}
        onPlanSaved={() => loadResumen(year)}
      />
    </div>
  )
}
