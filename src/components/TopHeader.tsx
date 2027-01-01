'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Heart, Sparkles } from 'lucide-react'
import { InvitarModal } from './InvitarModal'

export function TopHeader() {
  const pathname = usePathname()
  const [inviteOpen, setInviteOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-[45] border-b border-pink-100/90 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
          <Link href="/" className="flex items-center gap-2 transition-transform active:scale-95">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-100 to-rose-100 text-lg shadow-sm ring-2 ring-white">
              🎀
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight text-marie-ink sm:text-base">
                Bitácora de Nosotros
              </span>
              <span className="text-[10px] font-medium text-pink-400">
                Yositime <Heart className="inline h-2.5 w-2.5 fill-pink-400 text-pink-400" />
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <nav className="hidden items-center gap-1 md:flex mr-2">
              {[
                { label: 'Bitácora', href: '/' },
                { label: 'Galería', href: '/galeria' },
                { label: 'Panel', href: '/panel' },
              ].map((link) => {
                const active =
                  link.href === '/'
                    ? pathname === '/' || pathname.startsWith('/mes/')
                    : pathname.startsWith(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-pink-50 text-pink-600'
                        : 'text-marie-muted hover:bg-pink-50/50 hover:text-marie-ink'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </nav>

            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="btn-primary !px-3.5 !py-2 !text-xs sm:!px-4 sm:!text-sm"
            >
              <Sparkles className="h-3.5 w-3.5 hidden sm:inline" />
              <span>Invitar 🐾</span>
            </button>
          </div>
        </div>
      </header>

      <InvitarModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        creadaPor="ella"
      />
    </>
  )
}
