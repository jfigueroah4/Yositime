'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { GIFS } from '@/lib/constants'

const SPOTS = [
  'bottom-20 left-3 sm:bottom-6 sm:left-5',
  'bottom-24 right-3 sm:bottom-6 sm:right-5',
  'top-16 left-3 sm:top-20 sm:left-5',
  'top-16 right-3 sm:top-20 sm:right-5',
] as const

/**
 * GIF tierno de Marie sin fondo que aparece de vez en cuando en una esquina distinta,
 * sin tapar los botones principales.
 */
export function CornerPeekGif() {
  const [visible, setVisible] = useState(false)
  const [spotIndex, setSpotIndex] = useState(0)
  const lastSpotRef = useRef(0)

  const pickNextSpot = () => {
    const candidates = SPOTS.map((_, i) => i).filter((i) => i !== lastSpotRef.current)
    const next = candidates[Math.floor(Math.random() * candidates.length)]
    lastSpotRef.current = next
    setSpotIndex(next)
  }

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      pickNextSpot()
      setVisible(true)
    }, 10000)

    const interval = setInterval(() => {
      pickNextSpot()
      setVisible(true)
    }, 45000)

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
    <div className={`pointer-events-none fixed z-[40] ${SPOTS[spotIndex]}`}>
      <AnimatePresence>
        {visible && (
          <motion.button
            key={spotIndex}
            type="button"
            onClick={() => setVisible(false)}
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.75 }}
            transition={{ duration: 0.25 }}
            aria-label="Ocultar gatita"
            className="pointer-events-auto block bg-transparent p-0 border-0 shadow-none focus:outline-none"
          >
            <img
              src={`${GIFS.corner}?spot=${spotIndex}`}
              alt="Marie saludando"
              className="h-20 w-auto max-w-[96px] object-contain mix-blend-multiply sm:h-24 sm:max-w-[112px]"
            />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
