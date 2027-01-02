'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, Mail, Pencil, Plus, Power, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { EMOJIS_SUGERIDOS } from '@/lib/constants'
import { formatFechaCorta } from '@/lib/dates'
import type { EstadoInvitacion, Invitacion, Plan } from '@/lib/types'
import { PlanIcon } from './PlanIcon'

export function PanelClient() {
  const [tab, setTab] = useState<'planes' | 'invitaciones'>('planes')
  const [planes, setPlanes] = useState<Plan[]>([])
  const [invitaciones, setInvitaciones] = useState<Invitacion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Form plan
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null)
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [emoji, setEmoji] = useState('🎀')
  const [imagenUrl, setImagenUrl] = useState('')
  const [saving, setSaving] = useState(false)

  const [filtroEstado, setFiltroEstado] = useState<'todas' | EstadoInvitacion>('todas')

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [planesRes, invRes] = await Promise.all([
        fetch('/api/planes'),
        fetch('/api/invitaciones'),
      ])
      const planesData = await planesRes.json()
      const invData = await invRes.json()
      if (!planesRes.ok || !invRes.ok) {
        setError(planesData.error || invData.error || 'No se pudo cargar el panel.')
        return
      }
      setPlanes(planesData.planes ?? [])
      setInvitaciones(invData.invitaciones ?? [])
    } catch {
      setError('Error de conexión con el servidor.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const resetForm = () => {
    setEditingPlanId(null)
    setTitulo('')
    setDescripcion('')
    setEmoji('🎀')
    setImagenUrl('')
  }

  const handleSubmitPlan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!titulo.trim()) return
    setSaving(true)
    setError(null)
    try {
      const isEdit = Boolean(editingPlanId)
      const res = await fetch(
        isEdit ? `/api/planes/${editingPlanId}` : '/api/planes',
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            titulo: titulo.trim(),
            descripcion: descripcion.trim(),
            emoji: emoji.trim() || '🎀',
            imagen_url: imagenUrl.trim() || null,
          }),
        }
      )
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'No se pudo guardar el plan.')
        return
      }
      resetForm()
      loadAll()
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActivo = async (plan: Plan) => {
    const res = await fetch(`/api/planes/${plan.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo: !plan.activo }),
    })
    if (res.ok) {
      setPlanes((prev) =>
        prev.map((p) => (p.id === plan.id ? { ...p, activo: !p.activo } : p))
      )
    }
  }

  const handleEditPlan = (plan: Plan) => {
    setEditingPlanId(plan.id)
    setTitulo(plan.titulo)
    setDescripcion(plan.descripcion || '')
    setEmoji(plan.emoji || '🎀')
    setImagenUrl(plan.imagen_url || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleUpdateInvEstado = async (id: string, estado: EstadoInvitacion) => {
    const res = await fetch(`/api/invitaciones/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado }),
    })
    if (res.ok) {
      setInvitaciones((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, estado } : inv))
      )
    }
  }

  const invitacionesFiltradas = invitaciones.filter((inv) =>
    filtroEstado === 'todas' ? true : inv.estado === filtroEstado
  )

  const pendientesCount = invitaciones.filter((i) => i.estado === 'pendiente').length

  return (
    <div className="space-y-5">
      {/* Header + Tabs */}
      <section className="card-domun relative overflow-hidden p-5">
        <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-pink-400 via-rose-300 to-pink-400" />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-bold text-marie-ink sm:text-xl">
              <SlidersHorizontal className="h-5 w-5 text-pink-500" />
              <span>Panel de Control</span>
            </h1>
            <p className="text-xs text-marie-muted">
              Administra los planes del sobre y responde invitaciones sin login.
            </p>
          </div>

          <div className="flex rounded-full border border-pink-100 bg-pink-50/70 p-1">
            <button
              type="button"
              onClick={() => setTab('planes')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                tab === 'planes'
                  ? 'bg-white text-pink-600 shadow-sm'
                  : 'text-marie-muted hover:text-marie-ink'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Planes ({planes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('invitaciones')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                tab === 'invitaciones'
                  ? 'bg-white text-pink-600 shadow-sm'
                  : 'text-marie-muted hover:text-marie-ink'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Invitaciones</span>
              {pendientesCount > 0 && (
                <span className="ml-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-pink-500 px-1 text-[9px] font-bold text-white">
                  {pendientesCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* ==================== TAB PLANES ==================== */}
      {tab === 'planes' && (
        <div className="space-y-4">
          <form onSubmit={handleSubmitPlan} className="card-domun space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-marie-ink">
                {editingPlanId ? 'Editar plan' : 'Nuevo plan para el sobre'}
              </h2>
              {editingPlanId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-marie-muted hover:text-pink-500"
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {EMOJIS_SUGERIDOS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEmoji(item)}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border text-lg transition-all active:scale-95 ${
                    emoji === item
                      ? 'border-pink-400 bg-pink-100 scale-105'
                      : 'border-pink-100 bg-white hover:bg-pink-50'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="sm:col-span-3">
                <input
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Título del plan (ej. Ir por helado y caminar)"
                  className="input-marie"
                  required
                />
              </div>
              <div>
                <input
                  type="text"
                  value={emoji}
                  onChange={(e) => setEmoji(e.target.value)}
                  placeholder="Emoji"
                  className="input-marie text-center"
                />
              </div>
            </div>

            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción corta o detalle tierno..."
              rows={2}
              className="input-marie resize-none"
            />

            <input
              type="url"
              value={imagenUrl}
              onChange={(e) => setImagenUrl(e.target.value)}
              placeholder="URL de imagen para la tarjeta (opcional, ej. https://...)"
              className="input-marie"
            />

            {imagenUrl.trim() && (
              <div className="overflow-hidden rounded-2xl border border-pink-100 bg-pink-50 max-w-[200px]">
                <img
                  src={imagenUrl.trim()}
                  alt="Vista previa"
                  className="h-28 w-full object-cover"
                />
              </div>
            )}

            <button type="submit" disabled={saving} className="btn-primary">
              <Plus className="h-4 w-4" />
              <span>
                {saving
                  ? 'Guardando...'
                  : editingPlanId
                    ? 'Guardar cambios'
                    : 'Agregar plan'}
              </span>
            </button>
          </form>

          {loading ? (
            <p className="py-6 text-center text-xs text-pink-400">Cargando planes...</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {planes.map((plan) => (
                <div
                  key={plan.id}
                  className={`card-domun flex items-start justify-between gap-3 p-4 ${
                    plan.activo ? '' : 'opacity-60 bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-pink-500">
                      <PlanIcon titulo={plan.titulo} emoji={plan.emoji} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-marie-ink">
                        {plan.titulo}
                      </p>
                      {plan.descripcion && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-marie-muted">
                          {plan.descripcion}
                        </p>
                      )}
                      <span
                        className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          plan.activo
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {plan.activo ? 'Activo en el sobre' : 'Desactivado'}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEditPlan(plan)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-pink-200 bg-white text-marie-ink hover:bg-pink-50"
                      title="Editar"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActivo(plan)}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                        plan.activo
                          ? 'border-gray-200 bg-white text-gray-500 hover:bg-rose-50 hover:text-rose-500'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                      }`}
                      title={plan.activo ? 'Desactivar' : 'Activar'}
                    >
                      <Power className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB INVITACIONES ==================== */}
      {tab === 'invitaciones' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['todas', 'pendiente', 'aceptada', 'rechazada'] as const).map((estado) => (
              <button
                key={estado}
                type="button"
                onClick={() => setFiltroEstado(estado)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-all ${
                  filtroEstado === estado
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'border border-pink-200 bg-white text-marie-muted hover:text-marie-ink'
                }`}
              >
                {estado}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="py-6 text-center text-xs text-pink-400">
              Cargando invitaciones...
            </p>
          ) : invitacionesFiltradas.length === 0 ? (
            <div className="card-domun p-8 text-center text-xs text-marie-muted">
              No hay invitaciones en este estado.
            </div>
          ) : (
            <div className="space-y-3">
              {invitacionesFiltradas.map((inv) => {
                const badgeClass =
                  inv.estado === 'aceptada'
                    ? 'bg-emerald-50 text-emerald-600'
                    : inv.estado === 'rechazada'
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-amber-50 text-amber-600'

                return (
                  <div
                    key={inv.id}
                    className="card-domun flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-pink-50 text-pink-500">
                          <PlanIcon
                            titulo={inv.titulo}
                            emoji={inv.plan?.emoji}
                            className="h-3.5 w-3.5"
                          />
                        </span>
                        <h3 className="text-sm font-bold text-marie-ink">{inv.titulo}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${badgeClass}`}
                        >
                          {inv.estado}
                        </span>
                        <span className="rounded-full bg-pink-50 px-2 py-0.5 text-[10px] font-medium text-pink-500">
                          Por: {inv.creada_por}
                        </span>
                      </div>

                      {inv.mensaje && (
                        <p className="text-xs text-marie-muted">{inv.mensaje}</p>
                      )}

                      <p className="text-[11px] font-medium text-pink-400">
                        {formatFechaCorta(inv.fecha)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {inv.estado !== 'aceptada' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateInvEstado(inv.id, 'aceptada')}
                          className="btn-primary !px-3.5 !py-1.5 !text-xs"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Aceptar</span>
                        </button>
                      )}
                      {inv.estado !== 'rechazada' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateInvEstado(inv.id, 'rechazada')}
                          className="btn-secondary !px-3.5 !py-1.5 !text-xs"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Rechazar</span>
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
