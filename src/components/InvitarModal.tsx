'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, Heart, MailCheck, PawPrint, X } from 'lucide-react'
import type { CreadorInvitacion, Invitacion } from '@/lib/types'

interface InvitarModalProps {
  open: boolean
  onClose: () => void
  defaultFecha?: string | null
  creadaPor?: CreadorInvitacion
  invitacionEditar?: Invitacion | null
  onSaved?: (invitacion: Invitacion) => void
}

export function InvitarModal({
  open,
  onClose,
  defaultFecha = null,
  creadaPor = 'ella',
  invitacionEditar = null,
  onSaved,
}: InvitarModalProps) {
  const [titulo, setTitulo] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [fecha, setFecha] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!open) return
    setError(null)
    setSuccess(false)
    if (invitacionEditar) {
      setTitulo(invitacionEditar.titulo)
      setMensaje(invitacionEditar.mensaje || '')
      setFecha(invitacionEditar.fecha || '')
    } else {
      setTitulo('')
      setMensaje('')
      setFecha(defaultFecha || '')
    }
  }, [open, invitacionEditar, defaultFecha])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!titulo.trim()) {
      setError('Escribe un título lindo para el plan.')
      return
    }
    setSaving(true)
    setError(null)

    try {
      const isEdit = Boolean(invitacionEditar)
      const res = await fetch(
        isEdit ? `/api/invitaciones/${invitacionEditar!.id}` : '/api/invitaciones',
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            titulo: titulo.trim(),
            mensaje: mensaje.trim(),
            fecha: fecha || null,
            ...(isEdit ? {} : { creada_por: creadaPor, estado: 'pendiente' }),
          }),
        }
      )

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'No se pudo guardar la invitación.')
        return
      }

      setSuccess(true)
      onSaved?.(data.invitacion)
      setTimeout(() => {
        onClose()
      }, 650)
    } catch {
      setError('Ocurrió un error de conexión. Intenta otra vez.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#3F2D36]/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="w-full max-w-md rounded-t-3xl border border-pink-100 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-pink-50 text-pink-500">
                  <PawPrint className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-marie-ink">
                    {invitacionEditar ? 'Editar plan' : 'Invitar'}
                  </h2>
                  <p className="text-xs text-marie-muted">
                    {invitacionEditar
                      ? 'Actualiza los detalles de este día'
                      : 'Envíame una invitación especial'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-50/70 text-marie-muted transition-colors hover:bg-pink-100 hover:text-marie-ink"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {success ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pink-50 text-pink-500">
                  <MailCheck className="h-7 w-7" />
                </span>
                <p className="text-sm font-semibold text-marie-ink">
                  {invitacionEditar ? '¡Cambios guardados!' : '¡Invitación enviada!'}
                </p>
                <p className="text-xs text-marie-muted">
                  {invitacionEditar
                    ? 'Nuestro día quedó actualizado.'
                    : 'Ya puedo verla en el panel para aceptarla.'}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-marie-ink">
                    Título del plan
                  </label>
                  <input
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ej. Ir por fresas con crema"
                    className="input-marie"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-marie-ink">
                    Mensaje tierno
                  </label>
                  <textarea
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    placeholder="Cuéntame la idea o lo que te gustaría hacer..."
                    rows={3}
                    className="input-marie resize-none"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-marie-ink">
                    <Calendar className="h-3.5 w-3.5 text-pink-400" />
                    Día
                  </label>
                  <input
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="input-marie"
                  />
                </div>

                {error && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                    {error}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-secondary flex-1"
                    disabled={saving}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn-primary flex-1" disabled={saving}>
                    <Heart className="h-3.5 w-3.5 fill-white" />
                    <span>
                      {saving
                        ? 'Guardando...'
                        : invitacionEditar
                          ? 'Guardar'
                          : 'Enviar invitación'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
