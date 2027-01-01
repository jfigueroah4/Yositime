import { InicioClient } from '@/components/InicioClient'

export default function HomePage() {
  const currentYear = new Date().getFullYear()
  return <InicioClient initialYear={currentYear} />
}
