import { MesClient } from '@/components/MesClient'

export const runtime = 'edge'

export default async function MesPage({
  params,
}: {
  params: Promise<{ year: string; month: string }>
}) {
  const { year, month } = await params
  const parsedYear = Number(year) || new Date().getFullYear()
  const parsedMonth = Math.min(12, Math.max(1, Number(month) || 1))

  return <MesClient year={parsedYear} month={parsedMonth} />
}
