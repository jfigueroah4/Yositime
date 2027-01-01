'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarCheck, Check, Heart, Sparkles, X } from 'lucide-react'
import { GIFS } from '@/lib/constants'
import { getDayOfWeekLabel, getDaysInMonth, getMonthName, toISODate } from '@/lib/dates'
import type { Invitacion, Plan } from '@/lib/types'

type Stage = 'closed' | 'opening' | 'cards' | 'confirm' | 'pickDay' | 'saved' | 'rejected'

interface SobreAnimadoProps {
  open: boolean
  year: number
  month: number
  onClose: () => void
  onPlanSaved?: (invitacion: Invitacion) => void
  /** Si ya estamos dentro del mes, al pulsar "Solo ver el mes" simplemente cierra. */
  insideMonth?: boolean
}

export function SobreAnimado({
  open,
  year,
  month,
  onClose,
  onPlanSaved,
  insideMonth = false,
}: SobreAnimadoProps) {
  const router = useRouter()
  const [stage, setStage] = useState<Stage>('closed')
  const [plans, setPlans] = useState<Plan[]>([])
  const [loadingPlans, setLoadingPlans] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const monthName = getMonthName(month)
  const daysInMonth = getDaysInMonth(year, month)

  useEffect(() => {
    if (!open) return
    setStage('closed')
    setSelectedPlan(null)
    setSelectedDay(null)
    setError(null)
    setPlans([])
    setLoadingPlans(true)

    fetch('/api/planes?activos=true&random=3')
      .then((res) => res.json())
      .then((data) => {
        setPlans(Array.isArray(data.planes) ? data.planes : [])
      })
      .catch(() => {
        setPlans([])
      })
      .finally(() => {
        setLoadingPlans(false)
      })
  }, [open, year, month])

  const handleOnlyViewMonth = () => {
    onClose()
    if (!insideMonth) {
      router.push(`/mes/${year}/${month}`)
    }
  }

  const handleOpenEnvelope = () => {
    if (stage !== 'closed') return
    setStage('opening')
    setTimeout(() => {
      setStage('cards')
    }, 520)
  }

  const handleChoosePlan = (plan: Plan) => {
    setSelectedPlan(plan)
    setError(null)
    setStage('confirm')
  }

  const handleSayNo = async () => {
    if (!selectedPlan) return
    setStage('rejected')
    setSaving(true)
    try {
      await fetch('/api/invitaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creada_por: 'yo',
          plan_id: selectedPlan.id,
          titulo: selectedPlan.titulo,
          mensaje: `Plan rechazado desde el sobre de ${monthName} ${year}`,
          fecha: null,
          estado: 'rechazada',
        }),
      })
    } catch {
      // Mantenemos el GIF visible aunque falle el registro de red
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDay = async () => {
    if (!selectedPlan || !selectedDay) return
    setSaving(true)
    setError(null)
    try {
      const fecha = toISODate(year, month, selectedDay)
      const res = await fetch('/api/invitaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creada_por: 'yo',
          plan_id: selectedPlan.id,
          titulo: selectedPlan.titulo,
          mensaje: selectedPlan.descripcion || '',
          fecha,
          estado: 'aceptada',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'No se pudo guardar el plan.')
        return
      }
      setStage('saved')
      onPlanSaved?.(data.invitacion)
    } catch {
      setError('Ocurrió un error al guardar. Intenta otra vez.')
    } finally {
      setSaving(false)
    }
  }

  const isFlapOpen = stage === 'opening' || stage === 'cards'

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#1F1219]/75 px-4 py-6 backdrop-blur-md overflow-y-auto"
          onClick={onClose}
        >
          {/* Barra superior de acciones */}
          <div
            className="fixed left-0 right-0 top-0 z-20 flex items-center justify-between px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleOnlyViewMonth}
              className="rounded-full border border-white/30 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-white/25 active:scale-95"
            >
              Solo ver el mes
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-all hover:bg-white/25 active:scale-95"
              aria-label="Cerrar sobre"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            className="relative flex w-full max-w-lg flex-col items-center justify-center my-auto pt-10 pb-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Etiqueta del mes */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 rounded-full border border-pink-200/40 bg-white/15 px-4 py-1 text-xs font-semibold tracking-wide text-pink-100 backdrop-blur-sm"
            >
              {monthName} {year}
            </motion.div>

            {/* ==================== ETAPA: SOBRE CERRADO / ABRIENDO / CARTAS ==================== */}
            {(stage === 'closed' || stage === 'opening' || stage === 'cards') && (
              <div className="flex w-full flex-col items-center">
                <AnimatePresence mode="wait">
                  {stage === 'closed' && (
                    <motion.p
                      key="tocame"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: [0, -5, 0] }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{
                        opacity: { duration: 0.25 },
                        y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
                      }}
                      className="mb-5 text-lg font-bold tracking-wide text-white drop-shadow"
                    >
                      Tócame ✨
                    </motion.p>
                  )}

                  {stage === 'cards' && (
                    <motion.p
                      key="elige"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-4 text-lg font-bold tracking-wide text-white drop-shadow"
                    >
                      {loadingPlans
                        ? 'Buscando sorpresas...'
                        : plans.length > 0
                          ? 'Elige uno 🎀'
                          : 'Aún no hay planes activos'}
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* Tarjetas de planes que suben una por una desde el sobre */}
                {stage === 'cards' && (
                  <div className="relative z-30 mb-4 flex w-full flex-col gap-2.5 px-1 sm:mb-5">
                    {!loadingPlans && plans.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className="rounded-2xl border border-pink-100 bg-white p-5 text-center shadow-2xl"
                      >
                        <p className="text-sm font-semibold text-marie-ink">
                          Agrega planes en el Panel para llenar el sobre 💌
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onClose()
                            router.push('/panel')
                          }}
                          className="btn-primary mt-3 !py-2 !text-xs"
                        >
                          Ir al Panel
                        </button>
                      </motion.div>
                    ) : (
                      plans.map((plan, index) => (
                        <motion.button
                          key={plan.id}
                          type="button"
                          onClick={() => handleChoosePlan(plan)}
                          initial={{ opacity: 0, y: 90, scale: 0.85, rotate: index === 0 ? -3 : index === 2 ? 3 : 0 }}
                          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                          transition={{
                            delay: index * 0.22,
                            type: 'spring',
                            stiffness: 220,
                            damping: 20,
                          }}
                          whileHover={{ scale: 1.025, y: -2 }}
                          whileTap={{ scale: 0.97 }}
                          className="group relative flex w-full items-center gap-3.5 overflow-hidden rounded-2xl border border-pink-100 bg-white p-3.5 text-left shadow-[0_14px_30px_rgba(0,0,0,0.22)] transition-colors hover:border-pink-300"
                        >
                          <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-pink-400 via-rose-300 to-pink-400" />
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-2xl transition-transform group-hover:scale-110">
                            {plan.emoji || '🎀'}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-marie-ink">
                              {plan.titulo}
                            </p>
                            {plan.descripcion && (
                              <p className="mt-0.5 line-clamp-2 text-xs text-marie-muted">
                                {plan.descripcion}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 rounded-full bg-pink-50 px-2.5 py-1 text-[10px] font-bold text-pink-500">
                            Elegir
                          </span>
                        </motion.button>
                      ))
                    )}
                  </div>
                )}

                {/* Sobre blanco cerrado visto por detrás (100% CSS + Framer Motion) */}
                <motion.button
                  type="button"
                  onClick={handleOpenEnvelope}
                  initial={{ opacity: 0, scale: 0.75, y: 40 }}
                  animate={{
                    opacity: 1,
                    scale: stage === 'cards' ? 0.76 : 1,
                    y: stage === 'closed' ? [0, -10, 0] : 0,
                  }}
                  transition={
                    stage === 'closed'
                      ? {
                          opacity: { duration: 0.35 },
                          scale: { type: 'spring', stiffness: 200, damping: 18 },
                          y: { duration: 3.1, repeat: Infinity, ease: 'easeInOut' },
                        }
                      : { type: 'spring', stiffness: 180, damping: 20 }
                  }
                  disabled={stage !== 'closed'}
                  aria-label="Abrir sobre sorpresa"
                  className="relative mx-auto block h-[195px] w-[300px] sm:h-[225px] sm:w-[346px] focus:outline-none [perspective:1100px]"
                >
                  {/* Interior rosado suave visible cuando se abre */}
                  <div className="absolute inset-0 overflow-hidden rounded-xl bg-gradient-to-b from-pink-100 via-pink-50 to-white shadow-[0_24px_60px_rgba(0,0,0,0.38)] border border-pink-100" />

                  {/* Papel interior asomándose */}
                  <motion.div
                    animate={{ y: isFlapOpen ? -24 : 0 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="absolute left-5 right-5 top-4 bottom-6 rounded-lg bg-white border border-pink-100 shadow-sm flex items-center justify-center"
                  >
                    <Sparkles className="h-6 w-6 text-pink-200" />
                  </motion.div>

                  {/* Solapas laterales e inferior (vista trasera del sobre) */}
                  <div
                    className="pointer-events-none absolute inset-0 rounded-xl overflow-hidden"
                    style={{ zIndex: 10 }}
                  >
                    {/* Triángulo izquierdo */}
                    <div
                      className="absolute inset-0 bg-[#FAF6F8]"
                      style={{
                        clipPath: 'polygon(0 0, 52% 54%, 0 100%)',
                        filter: 'drop-shadow(1px 0 1px rgba(236,72,153,0.12))',
                      }}
                    />
                    {/* Triángulo derecho */}
                    <div
                      className="absolute inset-0 bg-[#FAF6F8]"
                      style={{
                        clipPath: 'polygon(100% 0, 48% 54%, 100% 100%)',
                        filter: 'drop-shadow(-1px 0 1px rgba(236,72,153,0.12))',
                      }}
                    />
                    {/* Triángulo inferior */}
                    <div
                      className="absolute inset-0 bg-white"
                      style={{
                        clipPath: 'polygon(0 100%, 50% 44%, 100% 100%)',
                        filter: 'drop-shadow(0 -2px 4px rgba(63,45,54,0.08))',
                      }}
                    />
                  </div>

                  {/* Solapa superior triangular que se abre hacia arriba */}
                  <motion.div
                    animate={{
                      rotateX: isFlapOpen ? 180 : 0,
                    }}
                    transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
                    style={{
                      transformOrigin: 'top center',
                      transformStyle: 'preserve-3d',
                      zIndex: isFlapOpen ? 5 : 20,
                    }}
                    className="pointer-events-none absolute left-0 right-0 top-0 h-[58%]"
                  >
                    <div
                      className="h-full w-full rounded-t-xl bg-gradient-to-b from-white via-[#FFFDFE] to-[#FCEFF4]"
                      style={{
                        clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                        filter: 'drop-shadow(0 5px 8px rgba(63,45,54,0.14))',
                      }}
                    />
                  </motion.div>

                  {/* Sello rosado de patita 🐾 */}
                  <motion.div
                    animate={{
                      scale: isFlapOpen ? 0 : [1, 1.06, 1],
                      opacity: isFlapOpen ? 0 : 1,
                    }}
                    transition={
                      isFlapOpen
                        ? { duration: 0.2 }
                        : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="absolute left-1/2 top-[53%] z-30 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-br from-pink-400 to-rose-400 shadow-[0_6px_18px_rgba(236,72,153,0.45)] sm:h-16 sm:w-16"
                  >
                    <span className="text-2xl sm:text-3xl leading-none select-none">🐾</span>
                  </motion.div>
                </motion.button>
              </div>
            )}

            {/* ==================== ETAPA: CONFIRMAR SÍ / NO ==================== */}
            {stage === 'confirm' && selectedPlan && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-sm overflow-hidden rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-2xl"
              >
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-pink-50 text-4xl shadow-inner">
                  {selectedPlan.emoji || '🎀'}
                </div>
                <h3 className="text-lg font-bold text-marie-ink">{selectedPlan.titulo}</h3>
                {selectedPlan.descripcion && (
                  <p className="mt-1.5 text-xs text-marie-muted">{selectedPlan.descripcion}</p>
                )}

                <p className="mt-5 text-sm font-semibold text-pink-600">
                  ¿Aceptas este plan para {monthName}?
                </p>

                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={handleSayNo}
                    className="btn-secondary flex-1"
                  >
                    No 😢
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage('pickDay')}
                    className="btn-primary flex-1"
                  >
                    Sí 💕
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStage('cards')}
                  className="mt-3 text-xs font-medium text-marie-muted underline-offset-2 hover:text-pink-500 hover:underline"
                >
                  Ver las otras opciones
                </button>
              </motion.div>
            )}

            {/* ==================== ETAPA: ELEGIR DÍA DEL MES ==================== */}
            {stage === 'pickDay' && selectedPlan && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-md rounded-3xl border border-pink-100 bg-white p-5 shadow-2xl"
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-xl">
                    {selectedPlan.emoji || '🎀'}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-marie-ink">
                      {selectedPlan.titulo}
                    </h3>
                    <p className="text-xs text-marie-muted">
                      Elige un día de {monthName} {year}
                    </p>
                  </div>
                </div>

                <div className="grid max-h-[46vh] grid-cols-5 gap-2 overflow-y-auto py-1 pr-1 sm:grid-cols-7">
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                    const active = selectedDay === day
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`flex flex-col items-center justify-center rounded-xl border py-2 text-center transition-all active:scale-95 ${
                          active
                            ? 'border-pink-400 bg-pink-500 text-white shadow-pink'
                            : 'border-pink-100 bg-pink-50/40 text-marie-ink hover:border-pink-300 hover:bg-pink-50'
                        }`}
                      >
                        <span className="text-sm font-bold leading-none">{day}</span>
                        <span
                          className={`mt-1 text-[9px] font-medium ${
                            active ? 'text-pink-100' : 'text-marie-muted'
                          }`}
                        >
                          {getDayOfWeekLabel(year, month, day)}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {error && (
                  <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-600">
                    {error}
                  </p>
                )}

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStage('confirm')}
                    className="btn-secondary flex-1"
                    disabled={saving}
                  >
                    Atrás
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDay}
                    disabled={!selectedDay || saving}
                    className="btn-primary flex-1"
                  >
                    <Check className="h-4 w-4" />
                    <span>{saving ? 'Guardando...' : 'Confirmar día'}</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* ==================== ETAPA: GUARDADO ==================== */}
            {stage === 'saved' && selectedPlan && selectedDay && (
              <motion.div
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-sm rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-2xl"
              >
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-pink-50 text-pink-500">
                  <CalendarCheck className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-bold text-marie-ink">¡Quedó agendado! 💕</h3>
                <p className="mt-1.5 text-sm text-marie-muted">
                  <span className="font-semibold text-marie-ink">
                    {selectedPlan.emoji} {selectedPlan.titulo}
                  </span>
                  <br />
                  el {selectedDay} de {monthName.toLowerCase()} de {year}.
                </p>

                <button
                  type="button"
                  onClick={handleOnlyViewMonth}
                  className="btn-primary mt-5 w-full"
                >
                  <Heart className="h-4 w-4 fill-white" />
                  <span>Ver {monthName}</span>
                </button>
              </motion.div>
            )}

            {/* ==================== ETAPA: DIJO QUE NO ==================== */}
            {stage === 'rejected' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-sm rounded-3xl border border-pink-100 bg-white p-5 text-center shadow-2xl"
              >
                <div className="overflow-hidden rounded-2xl border border-pink-100 bg-pink-50 shadow-inner">
                  <img
                    src={GIFS.rejected}
                    alt="Gatita triste"
                    className="h-64 w-full object-cover sm:h-72"
                  />
                </div>
                <h3 className="mt-4 text-base font-bold text-marie-ink">
                  Oh no... dijiste que no 🥺
                </h3>
                <p className="mt-1 text-xs text-marie-muted">
                  {saving
                    ? 'Anotando tu respuesta en la bitácora...'
                    : 'Quedó registrado en nuestra bitácora.'}
                </p>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStage('cards')}
                    className="btn-secondary flex-1"
                  >
                    Elegir otro
                  </button>
                  <button
                    type="button"
                    onClick={handleOnlyViewMonth}
                    className="btn-primary flex-1"
                  >
                    Ver el mes
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
