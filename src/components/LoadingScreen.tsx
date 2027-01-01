'use client'

import { useCallback, useEffect, useState } from 'react'
import { GIFS } from '@/lib/constants'

export function LoadingScreen() {
  const [show, setShow] = useState(true)
  const [fade, setFade] = useState(false)

  const handleFinish = useCallback(() => {
    setShow(false)
  }, [])

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFade(true)
    }, 1100)

    const unmountTimer = setTimeout(() => {
      setShow(false)
    }, 1700)

    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(unmountTimer)
    }
  }, [])

  if (!show) return null

  return (
    <div
      id="global-loading-screen"
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && fade) {
          handleFinish()
        }
      }}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#FFF5F8] transition-opacity duration-500 ease-out ${
        fade ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-4 px-6">
        <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white shadow-card-hover">
          <img
            src={GIFS.loading}
            alt="Cargando..."
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-pink-500">
            Cargando
          </span>
          <div className="mt-1 flex items-center justify-center gap-1.5">
            <span className="h-2 w-2 animate-bounce rounded-full bg-pink-400 [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-pink-500 [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-rose-400" />
          </div>
        </div>
      </div>
    </div>
  )
}
