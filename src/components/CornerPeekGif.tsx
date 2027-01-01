'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { STICKER_GIFS } from '@/lib/constants'

const SPOTS = [
  'bottom-20 left-2 sm:bottom-6 sm:left-5',
  'bottom-24 right-2 sm:bottom-6 sm:right-5',
  'top-16 left-2 sm:top-20 sm:left-5',
  'top-16 right-2 sm:top-20 sm:right-5',
  'top-[42%] left-1 sm:top-[44%] sm:left-4',
  'top-[42%] right-1 sm:top-[44%] sm:right-4',
] as const

/**
 * Stickers GIF tiernos sin fondo que aparecen de vez en cuando en una esquina distinta,
 * rotando entre Marie, Snoopy y Cinnamoroll sin tapar los botones principales.
 */
export function CornerPeekGif() {
  const [visible, setVisible] = useState(false)
  const [spotIndex, setSpotIndex] = useState(0)
  const [gifIndex, setGifIndex] = useState(0)
  const lastSpotRef = useRef(-1)
  const lastGifRef = useRef(-1)

  const pickNext = () => {
    const spotCandidates = SPOTS.map((_, i) => i).filter((i) => i !== lastSpotRef.current)
    const nextSpot = spotCandidates[Math.floor(Math.random() * spotCandidates.length)]
    lastSpotRef.current = nextSpot
    setSpotIndex(nextSpot)

    const gifCandidates = STICKER_GIFS.map((_, i) => i).filter((i) => i !== lastGifRef.current)
    const nextGif = gifCandidates[Math.floor(Math.random() * gifCandidates.length)]
    lastGifRef.current = nextGif
    setGifIndex(nextGif)
  }

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      pickNext()
      setVisible(true)
    }, 3800)

    const interval = setInterval(() => {
      pickNext()
      setVisible(true)
    }, 18000)

    return () => {
      clearTimeout(initialTimer)
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    if (!visible) return
    const hideTimer = setTimeout(() => {
      setVisible(false)
    }, 6200)
    return () => clearTimeout(hideTimer)
  }, [visible])

  return (
    <div className={`pointer-events-none fixed z-[40] ${SPOTS[spotIndex]}`}>
      <AnimatePresence>
        {visible && (
          <motion.button
            key={`${spotIndex}-${gifIndex}`}
            type="button"
            onClick={() => setVisible(false)}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.25 }}
            aria-label="Ocultar sticker"
            className="pointer-events-auto block border-0 bg-transparent p-0 shadow-none focus:outline-none"
          >
            <img
              src={`${STICKER_GIFS[gifIndex]}?s=${spotIndex}`}
              alt="Sticker tierno"
              className="h-20 w-auto max-w-[92px] object-contain mix-blend-multiply sm:h-24 sm:max-w-[112px]"
            />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
