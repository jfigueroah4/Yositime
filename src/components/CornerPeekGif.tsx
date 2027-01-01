'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { GIFS } from '@/lib/constants'

/**
 * GIF tierno de Marie que aparece de vez en cuando en la esquina superior izquierda
 * o inferior derecha sobre la barra de navegación, sin tapar botones principales.
 */
export function CornerPeekGif() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Aparece por primera vez después de 14s, luego cada ~45s por 7s
    const initialTimer = setTimeout(() => {
      setVisible(true)
    }, 14000)

    const interval = setInterval(() => {
      setVisible(true)
    }, 52000)

    return () => {
      clearTimeout(initialTimer)
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    if (!visible) return
    const hideTimer = setTimeout(() => {
      setVisible(false)
    }, 7500)
    return () => clearTimeout(hideTimer)
  }, [visible])

  return (
    <div className="pointer-events-none fixed bottom-20 left-3 z-[40] sm:bottom-6 sm:left-5">
      <AnimatePresence>
        {visible && (
          <motion.button
            type="button"
            onClick={() => setVisible(false)}
            initial={{ opacity: 0, y: 24, scale: 0.75, rotate: -6 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: 20, scale: 0.75, rotate: 6 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            aria-label="Ocultar gatita"
            className="pointer-events-auto relative h-16 w-16 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-card-hover transition-transform active:scale-95 sm:h-20 sm:w-20"
          >
            <img
              src={GIFS.corner}
              alt="Marie saludando"
              className="h-full w-full object-cover"
            />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
