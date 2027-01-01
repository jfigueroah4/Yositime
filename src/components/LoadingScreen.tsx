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
    }, 1850)

    const unmountTimer = setTimeout(() => {
      setShow(false)
    }, 2450)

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
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        <img
          src={GIFS.loading}
          alt="Cargando..."
          className="h-44 w-auto max-w-[74vw] object-contain mix-blend-multiply sm:h-52"
        />

        <div className="flex flex-col items-center gap-1.5">
          <span className="text-sm font-semibold tracking-wide text-pink-500 sm:text-base">
            Espera un cachito yosi yosi...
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
