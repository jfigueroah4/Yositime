import {
  BookOpen,
  Camera,
  Coffee,
  Film,
  Gift,
  Heart,
  IceCreamCone,
  Mail,
  Moon,
  Palette,
  PawPrint,
  Pizza,
  ShoppingBasket,
  Sparkles,
  Tv,
  Utensils,
  type LucideProps,
} from 'lucide-react'

interface PlanIconProps extends LucideProps {
  titulo?: string | null
  emoji?: string | null
}

export function PlanIcon({ titulo, emoji, className = 'h-6 w-6', ...props }: PlanIconProps) {
  const t = (titulo || '').toLowerCase()
  const e = emoji || ''

  if (t.includes('anime') || t.includes('serie') || e === '📺') {
    return <Tv className={className} {...props} />
  }
  if (t.includes('manhwa') || t.includes('leer') || e === '📖') {
    return <BookOpen className={className} {...props} />
  }
  if (t.includes('pelíc') || t.includes('pelic') || t.includes('peli') || e === '🎬') {
    return <Film className={className} {...props} />
  }
  if (t.includes('pizza') || e === '🍕') {
    return <Pizza className={className} {...props} />
  }
  if (t.includes('hamburg') || t.includes('cena') || t.includes('comer') || e === '🍔' || e === '🍝') {
    return <Utensils className={className} {...props} />
  }
  if (t.includes('helado') || e === '🍦') {
    return <IceCreamCone className={className} {...props} />
  }
  if (t.includes('café') || t.includes('cafe') || t.includes('postre') || e === '☕' || e === '🍰') {
    return <Coffee className={className} {...props} />
  }
  if (t.includes('pintar') || t.includes('dibuj') || e === '🎨') {
    return <Palette className={className} {...props} />
  }
  if (t.includes('picnic') || e === '🧺') {
    return <ShoppingBasket className={className} {...props} />
  }
  if (t.includes('regalo') || t.includes('intercambio') || e === '🎁') {
    return <Gift className={className} {...props} />
  }
  if (t.includes('foto') || t.includes('galer') || e === '📸') {
    return <Camera className={className} {...props} />
  }
  if (t.includes('noche') || t.includes('luz') || t.includes('luce') || e === '🌙') {
    return <Moon className={className} {...props} />
  }
  if (e === '🐾') {
    return <PawPrint className={className} {...props} />
  }
  if (e === '💌') {
    return <Mail className={className} {...props} />
  }
  if (e === '✨') {
    return <Sparkles className={className} {...props} />
  }

  return <Heart className={className} {...props} />
}
