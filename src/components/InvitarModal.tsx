'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, Heart, MailCheck, PawPrint, Trash2, X } from 'lucide-react'
import type { CreadorInvitacion, Invitacion } from '@/lib/types'

interface InvitarModalProps {
  open: boolean
  onClose: () => void
  defaultFecha?: string | null
  creadaPor?: CreadorInvitacion
  invitacionEditar?: Invitacion | null
  onSaved?: (invitacion: Invitacion) => void
  onDeleted?: (id: string) => void
}

export function InvitarModal({
  open,
  onClose,
  defaultFecha = null,
  creadaPor = 'ella',
  invitacionEditar = null,
  onSaved,
  onDeleted,
}: InvitarModalProps) {
  const [mounted, setMounted] = useState(false)
  const [titulo, setTitulo] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [fecha, setFecha] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<'saved' | 'deleted' | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return
    setError(null)
    setSuccess(null)
    setConfirmDelete(false)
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

      setSuccess('saved')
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

  const handleDelete = async () => {
    if (!invitacionEditar) return
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/invitaciones/${invitacionEditar.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'No se pudo cancelar este plan.')
        return
      }
      setSuccess('deleted')
      onDeleted?.(invitacionEditar.id)
      setTimeout(() => {
        onClose()
      }, 600)
    } catch {
      setError('Ocurrió un error de conexión. Intenta otra vez.')
    } finally {
      setDeleting(false)
    }
  }

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 !m-0 z-[180] flex items-end justify-center bg-[#3F2D36]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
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
                  {success === 'deleted' ? (
                    <Trash2 className="h-7 w-7" />
                  ) : (
                    <MailCheck className="h-7 w-7" />
                  )}
                </span>
                <p className="text-sm font-semibold text-marie-ink">
                  {success === 'deleted'
                    ? 'Plan cancelado'
                    : invitacionEditar
                      ? '¡Cambios guardados!'
                      : '¡Invitación enviada!'}
                </p>
                <p className="text-xs text-marie-muted">
                  {success === 'deleted'
                    ? 'Ese día quedó libre otra vez.'
                    : invitacionEditar
                      ? 'Nuestro día quedó actualizado.'
                      : 'Ya puedo verla en el panel para aceptarla.'}
                </p>
              </div>
            ) : confirmDelete ? (
              <div className="space-y-4 py-3 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-500">
                  <Trash2 className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-marie-ink">
                    ¿Cancelar este plan?
                  </h3>
                  <p className="mt-1 text-xs text-marie-muted">
                    Se quitará <span className="font-semibold text-marie-ink">{titulo}</span> de
                    este día.
                  </p>
                </div>

                {error && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                    {error}
                  </p>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="btn-secondary flex-1"
                    disabled={deleting}
                  >
                    No, volver
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-rose-600 active:scale-95 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{deleting ? 'Cancelando...' : 'Sí, cancelar'}</span>
                  </button>
                </div>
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
                    Cerrar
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

                {invitacionEditar && (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    disabled={saving}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/70 px-4 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 active:scale-95 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Cancelar este plan</span>
                  </button>
                )}
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
