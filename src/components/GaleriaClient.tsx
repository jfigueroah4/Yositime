'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, Camera, Heart, ImagePlus, Trash2, X } from 'lucide-react'
import { extractYearMonthFromDate, formatFechaCorta, getMonthName } from '@/lib/dates'
import type { Foto } from '@/lib/types'

export function GaleriaClient() {
  const [fotos, setFotos] = useState<Foto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<Foto | null>(null)

  const [file, setFile] = useState<File | null>(null)
  const [frase, setFrase] = useState('')
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10))
  const [uploading, setUploading] = useState(false)

  const loadFotos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/fotos')
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'No se pudo cargar la galería.')
        return
      }
      setFotos(data.fotos ?? [])
    } catch {
      setError('Error de conexión al cargar las fotos.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadFotos()
  }, [loadFotos])

  const grouped = useMemo(() => {
    const map = new Map<string, { label: string; items: Foto[] }>()
    for (const foto of fotos) {
      const ym = extractYearMonthFromDate(foto.fecha)
      const key = ym ? `${ym.year}-${String(ym.month).padStart(2, '0')}` : 'otros'
      const label = ym ? `${getMonthName(ym.month)} ${ym.year}` : 'Otros recuerdos'
      const entry = map.get(key) ?? { label, items: [] }
      entry.items.push(foto)
      map.set(key, entry)
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]))
  }, [fotos])

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      setError('Elige una foto antes de subirla.')
      return
    }
    setUploading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('frase', frase.trim())
      formData.append('fecha', fecha)

      const res = await fetch('/api/fotos', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'No se pudo subir la foto.')
        return
      }

      setFile(null)
      setFrase('')
      loadFotos()
    } catch {
      setError('Error de conexión al subir la foto.')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/fotos/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setFotos((prev) => prev.filter((f) => f.id !== id))
      setLightbox(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Subida de fotos */}
      <section className="card-domun relative overflow-hidden p-5">
        <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-pink-400 via-rose-300 to-pink-400" />
        <h1 className="flex items-center gap-2 text-lg font-bold text-marie-ink sm:text-xl">
          <span>Nuestra Galería</span>
          <Camera className="h-5 w-5 text-pink-500" />
        </h1>
        <p className="mt-0.5 text-xs text-marie-muted">
          Guarda nuestras fotos favoritas por mes, con una frase y su fecha.
        </p>

        <form onSubmit={handleUpload} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-pink-300 bg-pink-50/50 px-4 py-4 text-xs font-semibold text-pink-600 transition-colors hover:bg-pink-50">
              <ImagePlus className="h-4 w-4" />
              <span>{file ? file.name : 'Seleccionar foto'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-marie-ink">
              Frase del recuerdo
            </label>
            <input
              type="text"
              value={frase}
              onChange={(e) => setFrase(e.target.value)}
              placeholder="Ej. El día más bonito..."
              className="input-marie"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-marie-ink">
              <Calendar className="h-3.5 w-3.5 text-pink-400" />
              Fecha
            </label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="input-marie"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={uploading || !file}
              className="btn-primary w-full sm:w-auto"
            >
              <Heart className="h-3.5 w-3.5 fill-white" />
              <span>{uploading ? 'Subiendo foto...' : 'Subir a la galería'}</span>
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Fotos agrupadas por mes */}
      {loading ? (
        <p className="py-10 text-center text-xs text-pink-400">Cargando recuerdos...</p>
      ) : grouped.length === 0 ? (
        <div className="card-domun flex flex-col items-center gap-2 p-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pink-50 text-pink-400">
            <Camera className="h-7 w-7" />
          </span>
          <p className="text-sm font-semibold text-marie-ink">
            Aún no hay fotos en la galería
          </p>
          <p className="text-xs text-marie-muted">
            Sube la primera arriba para empezar nuestro álbum.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([key, group]) => (
            <section key={key} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-pink-400" />
                <h2 className="text-sm font-bold text-marie-ink sm:text-base">
                  {group.label}
                </h2>
                <span className="rounded-full bg-pink-50 px-2 py-0.5 text-[10px] font-semibold text-pink-500">
                  {group.items.length}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {group.items.map((foto) => (
                  <button
                    key={foto.id}
                    type="button"
                    onClick={() => setLightbox(foto)}
                    className="card-domun group overflow-hidden text-left"
                  >
                    <div className="aspect-square w-full overflow-hidden bg-pink-50">
                      {foto.url ? (
                        <img
                          src={foto.url}
                          alt={foto.frase || 'Recuerdo'}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-pink-300">
                          Sin vista
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      {foto.frase && (
                        <p className="line-clamp-2 text-xs font-medium text-marie-ink">
                          {foto.frase}
                        </p>
                      )}
                      <p className="mt-0.5 text-[10px] text-marie-muted">
                        {formatFechaCorta(foto.fecha)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            onClick={() => setLightbox(null)}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
              aria-label="Cerrar foto"
            >
              <X className="h-5 w-5" />
            </button>

            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {lightbox.url && (
                <img
                  src={lightbox.url}
                  alt={lightbox.frase || 'Foto'}
                  className="max-h-[65vh] w-full object-contain bg-pink-50"
                />
              )}
              <div className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-semibold text-marie-ink">
                    {lightbox.frase || 'Nuestro recuerdo'}
                  </p>
                  <p className="text-xs text-marie-muted">
                    {formatFechaCorta(lightbox.fecha)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(lightbox.id)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
                  aria-label="Eliminar foto"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
