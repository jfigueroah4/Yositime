'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarCheck,
  Check,
  Frown,
  Heart,
  Home,
  MapPin,
  PawPrint,
  Sparkles,
  X,
} from 'lucide-react'
import { GIFS } from '@/lib/constants'
import { getDayOfWeekLabel, getDaysInMonth, getMonthName, toISODate } from '@/lib/dates'
import type { Invitacion, Plan } from '@/lib/types'
import { InvitarModal } from './InvitarModal'
import { PlanIcon } from './PlanIcon'

type Stage = 'closed' | 'opening' | 'cards' | 'confirm' | 'where' | 'pickDay' | 'saved' | 'rejected'

interface SobreAnimadoProps {
  open: boolean
  year: number
  month: number
  onClose: () => void
  onPlanSaved?: (invitacion: Invitacion) => void
  insideMonth?: boolean
}

const CARD_PASTELS = [
  'from-rose-200 via-pink-100 to-orange-100',
  'from-pink-200 via-fuchsia-100 to-rose-100',
  'from-sky-100 via-pink-100 to-purple-100',
]

export function SobreAnimado({
  open,
  year,
  month,
  onClose,
  onPlanSaved,
  insideMonth = false,
}: SobreAnimadoProps) {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [stage, setStage] = useState<Stage>('closed')
  const [plans, setPlans] = useState<Plan[]>([])
  const [loadingPlans, setLoadingPlans] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [lugar, setLugar] = useState<'Your house 🏠' | 'Otro lado ✨' | null>(null)
  const [otroLugar, setOtroLugar] = useState('')
  const [showRejectText, setShowRejectText] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [customInviteOpen, setCustomInviteOpen] = useState(false)

  const monthName = getMonthName(month)
  const daysInMonth = getDaysInMonth(year, month)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Bloquear scroll del fondo mientras el modal está abierto
  useEffect(() => {
    if (!open) return
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverscroll = document.body.style.overscrollBehavior

    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overscrollBehavior = 'none'

    return () => {
      document.body.style.overflow = prevBodyOverflow
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overscrollBehavior = prevBodyOverscroll
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    setStage('closed')
    setSelectedPlan(null)
    setSelectedDay(null)
    setLugar(null)
    setOtroLugar('')
    setShowRejectText(false)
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
    setShowRejectText(false)
    setStage('rejected')
    setTimeout(() => {
      setShowRejectText(true)
    }, 950)
    setSaving(true)
    try {
      await fetch('/api/invitaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creada_por: 'yo',
          plan_id: selectedPlan.id,
          titulo: selectedPlan.titulo,
          mensaje: `Dijo que no ush 🥺 (${monthName} ${year})`,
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
      const lugarTexto =
        lugar === 'Otro lado ✨' && otroLugar.trim()
          ? otroLugar.trim()
          : lugar || ''
      const mensajeFinal = [
        selectedPlan.descripcion?.trim(),
        lugarTexto ? `Lugar: ${lugarTexto}` : '',
      ]
        .filter(Boolean)
        .join(' · ')

      const res = await fetch('/api/invitaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creada_por: 'yo',
          plan_id: selectedPlan.id,
          titulo: selectedPlan.titulo,
          mensaje: mensajeFinal,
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

  if (!mounted) return null

  return (
    <>
      {createPortal(
        <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 !m-0 z-[200] overflow-y-auto overscroll-contain bg-[#1F1219]/80 backdrop-blur-md"
          onClick={onClose}
        >
          {/* Barra superior fija */}
          <div
            className="fixed left-0 right-0 top-0 z-30 flex items-center justify-between px-4 py-3 sm:px-6"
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
            className={`relative mx-auto flex min-h-dvh w-full flex-col items-center justify-center px-3 pb-6 pt-14 sm:px-4 sm:pb-8 sm:pt-16 ${
              stage === 'cards' ? 'max-w-4xl' : 'max-w-lg'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Etiqueta del mes */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-1.5 rounded-full border border-pink-200/40 bg-white/15 px-3.5 py-0.5 text-[11px] font-semibold tracking-wide text-pink-100 backdrop-blur-sm sm:mb-3 sm:px-4 sm:py-1 sm:text-xs"
            >
              {monthName} {year}
            </motion.div>

            {/* ==================== SOBRE CERRADO / ABRIENDO / TARJETAS ==================== */}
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
                      className="mb-5 inline-flex items-center gap-1.5 text-lg font-bold tracking-wide text-white drop-shadow"
                    >
                      <span>Tócame yosi</span>
                      <Sparkles className="h-4 w-4 text-pink-200" />
                    </motion.p>
                  )}

                  {stage === 'cards' && (
                    <motion.p
                      key="elige"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-3 inline-flex items-center justify-center gap-2 text-center text-lg font-bold tracking-wide text-white drop-shadow sm:mb-5 sm:text-2xl"
                    >
                      {loadingPlans ? (
                        'Buscando sorpresitas...'
                      ) : plans.length > 0 ? (
                        <>
                          <span>Elige uno pues</span>
                          <Heart className="h-4 w-4 fill-pink-300 text-pink-200 sm:h-5 sm:w-5" />
                        </>
                      ) : (
                        'Aún no hay planes activos'
                      )}
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* 3 Tarjetas verticales: una abajo de la otra cabiendo en pantalla en móvil, 3 en fila en desktop */}
                {stage === 'cards' && (
                  <div className="relative z-20 flex w-full flex-col items-center gap-2.5 sm:gap-5">
                    {!loadingPlans && plans.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className="mx-auto max-w-sm rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-2xl"
                      >
                        <p className="text-sm font-semibold text-marie-ink">
                          Agrega planes en el Panel para llenar el sobre
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onClose()
                            router.push('/panel')
                          }}
                          className="btn-primary mt-4 !py-2 !text-xs"
                        >
                          Ir al Panel
                        </button>
                      </motion.div>
                    ) : (
                      <div className="mx-auto flex w-full max-w-[300px] flex-col gap-2 sm:max-w-none sm:grid sm:grid-cols-3 sm:items-center sm:gap-5">
                        {plans.map((plan, index) => {
                          const isCenterDesktop = index === 1 && plans.length === 3
                          const pastel = CARD_PASTELS[index % CARD_PASTELS.length]

                          return (
                            <motion.div
                              key={plan.id}
                              initial={{ opacity: 0, y: 32, scale: 0.94 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{
                                delay: index * 0.14,
                                type: 'spring',
                                stiffness: 220,
                                damping: 21,
                              }}
                              whileHover={{ y: -4 }}
                              className={`flex w-full flex-col overflow-hidden rounded-2xl border border-white/80 bg-white p-1.5 text-center shadow-[0_14px_32px_rgba(0,0,0,0.26)] sm:rounded-3xl sm:p-2.5 ${
                                isCenterDesktop ? 'sm:scale-105 sm:z-10' : ''
                              }`}
                            >
                              <div
                                className={`relative flex h-[74px] w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br sm:h-auto sm:aspect-[4/3] sm:rounded-2xl ${pastel}`}
                              >
                                {plan.imagen_url ? (
                                  <img
                                    src={plan.imagen_url}
                                    alt={plan.titulo}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-pink-500 shadow-sm sm:h-20 sm:w-20">
                                    <PlanIcon
                                      titulo={plan.titulo}
                                      emoji={plan.emoji}
                                      className="h-6 w-6 sm:h-10 sm:w-10"
                                    />
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-1 flex-col items-center px-2 pb-1.5 pt-1.5 sm:px-3 sm:pb-4 sm:pt-4">
                                <h3 className="line-clamp-1 text-[12.5px] font-bold leading-tight text-marie-ink sm:line-clamp-2 sm:text-base sm:leading-snug">
                                  {plan.titulo}
                                </h3>
                                {plan.descripcion && (
                                  <p className="mt-0.5 line-clamp-1 text-[10px] leading-snug text-marie-muted sm:mt-1.5 sm:line-clamp-3 sm:text-xs sm:leading-relaxed">
                                    {plan.descripcion}
                                  </p>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleChoosePlan(plan)}
                                  className="btn-primary !mt-1.5 !px-5 !py-1 !text-[10.5px] sm:!mt-4 sm:!px-6 sm:!py-2 sm:!text-xs"
                                >
                                  Elegir
                                </button>
                              </div>
                            </motion.div>
                          )
                        })}
                      </div>
                    )}

                    {/* Botón aparte para que ella proponga su propia idea */}
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        setCustomInviteOpen(true)
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-pink-200/60 bg-white/95 px-5 py-2 text-xs font-semibold text-pink-600 shadow-lg transition-all hover:bg-pink-50 active:scale-95 sm:py-2.5 sm:text-sm"
                    >
                      <span>¿O se te ocurre algo más? jeje</span>
                      <PawPrint className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Sobre blanco cerrado visto por detrás (se oculta al mostrar las tarjetas) */}
                {stage !== 'cards' && (
                <motion.button
                  type="button"
                  onClick={handleOpenEnvelope}
                  initial={{ opacity: 0, scale: 0.75, y: 36 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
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
                  className="relative mx-auto block h-[196px] w-[300px] focus:outline-none sm:h-[224px] sm:w-[346px] [perspective:1100px]"
                >
                  <div className="absolute inset-0 overflow-hidden rounded-xl border border-pink-100 bg-gradient-to-b from-pink-100 via-pink-50 to-white shadow-[0_24px_60px_rgba(0,0,0,0.38)]" />

                  <motion.div
                    animate={{ y: isFlapOpen ? -24 : 0 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="absolute bottom-6 left-5 right-5 top-4 flex items-center justify-center rounded-lg border border-pink-100 bg-white shadow-sm"
                  >
                    <Sparkles className="h-6 w-6 text-pink-200" />
                  </motion.div>

                  <div
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
                    style={{ zIndex: 10 }}
                  >
                    <div
                      className="absolute inset-0 bg-[#FAF6F8]"
                      style={{
                        clipPath: 'polygon(0 0, 52% 54%, 0 100%)',
                        filter: 'drop-shadow(1px 0 1px rgba(236,72,153,0.12))',
                      }}
                    />
                    <div
                      className="absolute inset-0 bg-[#FAF6F8]"
                      style={{
                        clipPath: 'polygon(100% 0, 48% 54%, 100% 100%)',
                        filter: 'drop-shadow(-1px 0 1px rgba(236,72,153,0.12))',
                      }}
                    />
                    <div
                      className="absolute inset-0 bg-white"
                      style={{
                        clipPath: 'polygon(0 100%, 50% 44%, 100% 100%)',
                        filter: 'drop-shadow(0 -2px 4px rgba(63,45,54,0.08))',
                      }}
                    />
                  </div>

                  <motion.div
                    animate={{ rotateX: isFlapOpen ? 180 : 0 }}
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

                  {/* Sello rosado de patita centrado */}
                  <div className="pointer-events-none absolute left-1/2 top-[56%] z-30 -translate-x-1/2 -translate-y-1/2">
                    <motion.div
                      animate={{
                        scale: isFlapOpen ? 0 : [1, 1.07, 1],
                        opacity: isFlapOpen ? 0 : 1,
                      }}
                      transition={
                        isFlapOpen
                          ? { duration: 0.2 }
                          : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                      }
                      className="flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-br from-pink-400 to-rose-400 text-white shadow-[0_6px_18px_rgba(236,72,153,0.45)] sm:h-16 sm:w-16"
                    >
                      <PawPrint className="h-7 w-7 sm:h-8 sm:w-8" />
                    </motion.div>
                  </div>
                </motion.button>
                )}
              </div>
            )}

            {/* ==================== CONFIRMAR SÍ / NO ==================== */}
            {stage === 'confirm' && selectedPlan && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-sm overflow-hidden rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-2xl"
              >
                {selectedPlan.imagen_url ? (
                  <div className="mx-auto mb-3 h-36 w-full overflow-hidden rounded-2xl bg-pink-50">
                    <img
                      src={selectedPlan.imagen_url}
                      alt={selectedPlan.titulo}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-pink-50 text-pink-500 shadow-inner">
                    <PlanIcon
                      titulo={selectedPlan.titulo}
                      emoji={selectedPlan.emoji}
                      className="h-8 w-8"
                    />
                  </div>
                )}

                <h3 className="text-lg font-bold text-marie-ink">{selectedPlan.titulo}</h3>
                {selectedPlan.descripcion && (
                  <p className="mt-1.5 text-xs text-marie-muted">{selectedPlan.descripcion}</p>
                )}

                <p className="mt-5 text-sm font-semibold text-pink-600">
                  ¿Y esto qué tal para {monthName}?
                </p>

                <div className="mt-4 flex gap-3">
                  <button type="button" onClick={handleSayNo} className="btn-secondary flex-1">
                    <Frown className="h-4 w-4 text-pink-400" />
                    <span>No ush</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage('where')}
                    className="btn-primary flex-1"
                  >
                    <Heart className="h-4 w-4 fill-white" />
                    <span>Sí</span>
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

            {/* ==================== ¿EN DÓNDE? ==================== */}
            {stage === 'where' && selectedPlan && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-sm rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-2xl"
              >
                <span className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-pink-500">
                  <MapPin className="h-6 w-6" />
                </span>
                <h3 className="text-lg font-bold text-marie-ink">¿En dónde pues?</h3>
                <p className="mt-1 text-xs text-marie-muted">
                  Para <span className="font-semibold text-marie-ink">{selectedPlan.titulo}</span>
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setLugar('Your house 🏠')
                      setStage('pickDay')
                    }}
                    className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold transition-all active:scale-95 ${
                      lugar === 'Your house 🏠'
                        ? 'border-pink-400 bg-pink-50 text-pink-600'
                        : 'border-pink-100 bg-pink-50/40 text-marie-ink hover:border-pink-300 hover:bg-pink-50'
                    }`}
                  >
                    <Home className="h-4 w-4 text-pink-500" />
                    <span>Your house</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLugar('Otro lado ✨')}
                    className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold transition-all active:scale-95 ${
                      lugar === 'Otro lado ✨'
                        ? 'border-pink-400 bg-pink-50 text-pink-600'
                        : 'border-pink-100 bg-pink-50/40 text-marie-ink hover:border-pink-300 hover:bg-pink-50'
                    }`}
                  >
                    <Sparkles className="h-4 w-4 text-pink-500" />
                    <span>Otro lado</span>
                  </button>
                </div>

                {lugar === 'Otro lado ✨' && (
                  <div className="mt-3 space-y-2.5 text-left">
                    <input
                      type="text"
                      value={otroLugar}
                      onChange={(e) => setOtroLugar(e.target.value)}
                      placeholder="¿Dónde te gustaría? (opcional)"
                      className="input-marie !text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setStage('pickDay')}
                      className="btn-primary w-full"
                    >
                      <Heart className="h-3.5 w-3.5 fill-white" />
                      <span>Seguir para elegir el día</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setStage('confirm')}
                  className="mt-3 text-xs font-medium text-marie-muted hover:text-pink-500"
                >
                  ← Atrás
                </button>
              </motion.div>
            )}

            {/* ==================== ELEGIR DÍA DEL MES ==================== */}
            {stage === 'pickDay' && selectedPlan && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-md rounded-3xl border border-pink-100 bg-white p-5 shadow-2xl"
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-500">
                    <PlanIcon
                      titulo={selectedPlan.titulo}
                      emoji={selectedPlan.emoji}
                      className="h-5 w-5"
                    />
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

                <div className="grid max-h-[46vh] grid-cols-5 gap-2 overflow-y-auto overscroll-contain py-1 pr-1 sm:grid-cols-7">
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
                    onClick={() => setStage('where')}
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

            {/* ==================== GUARDADO ==================== */}
            {stage === 'saved' && selectedPlan && selectedDay && (
              <motion.div
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-sm rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-2xl"
              >
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-pink-50 text-pink-500">
                  <CalendarCheck className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-bold text-marie-ink">¡Qué emoción, ya quedó!</h3>
                <p className="mt-1.5 text-sm text-marie-muted">
                  <span className="font-semibold text-marie-ink">{selectedPlan.titulo}</span>
                  <br />
                  el {selectedDay} de {monthName.toLowerCase()} de {year}
                  {lugar ? (
                    <>
                      <br />
                      <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-pink-500">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>
                          {lugar === 'Otro lado ✨' && otroLugar.trim()
                            ? otroLugar.trim()
                            : lugar.replace(/[^\w\sáéíóúÁÉÍÓÚñÑ]/g, '').trim()}
                        </span>
                      </span>
                    </>
                  ) : null}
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

            {/* ==================== DIJO QUE NO (primero GIF grande, luego mensaje) ==================== */}
            {stage === 'rejected' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.88 }}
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

                <AnimatePresence>
                  {showRejectText && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                    >
                      <h3 className="mt-4 inline-flex items-center gap-1.5 text-base font-bold text-marie-ink">
                        <span>Veee qué mala onda ush</span>
                        <Frown className="h-4 w-4 text-pink-500" />
                      </h3>
                      <p className="mt-1 text-xs text-marie-muted">
                        {saving
                          ? 'Anotando tu respuesta...'
                          : 'Ya quedó apuntado en nuestra bitácora eh.'}
                      </p>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setStage('cards')}
                          className="btn-secondary flex-1"
                        >
                          Bueno, otro pues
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
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
        document.body
      )}

      <InvitarModal
        open={customInviteOpen}
        onClose={() => setCustomInviteOpen(false)}
        defaultFecha={toISODate(year, month, 1)}
        creadaPor="ella"
        onSaved={(inv) => onPlanSaved?.(inv)}
      />
    </>
  )
}
