'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarHeart, Images, SlidersHorizontal } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Bitácora', href: '/', icon: CalendarHeart },
  { label: 'Galería', href: '/galeria', icon: Images },
  { label: 'Panel', href: '/panel', icon: SlidersHorizontal },
]

export function BottomNavbar() {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/' || pathname.startsWith('/mes/')
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <nav className="pb-safe fixed bottom-0 left-0 right-0 z-[50] flex h-[60px] items-center justify-around border-t border-pink-100 bg-white/95 px-2 shadow-[0_-4px_20px_rgba(236,72,153,0.08)] backdrop-blur-md md:hidden select-none">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            className="group relative flex min-w-0 flex-1 flex-col items-center justify-center py-1 transition-all active:scale-95"
          >
            <div
              className={`flex items-center justify-center rounded-full px-4 py-1 transition-all ${
                active ? 'bg-pink-50 text-pink-500' : 'text-marie-muted hover:text-marie-ink'
              }`}
            >
              <Icon
                size={19}
                className={active ? 'stroke-[2.3] text-pink-500' : 'stroke-[1.8] text-pink-300'}
              />
            </div>
            <span
              className={`mt-0.5 text-[10px] leading-none tracking-tight ${
                active ? 'font-bold text-pink-600' : 'font-medium text-marie-muted'
              }`}
            >
              {item.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
