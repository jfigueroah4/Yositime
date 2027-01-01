import { MESES_ES } from './constants'

export function getMonthName(month: number): string {
  return MESES_ES[(month - 1 + 12) % 12]
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function toISODate(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`
}

export function getMonthDateRange(year: number, month: number): { start: string; end: string } {
  const days = getDaysInMonth(year, month)
  return {
    start: toISODate(year, month, 1),
    end: toISODate(year, month, days),
  }
}

export function getPrevMonth(year: number, month: number): { year: number; month: number } {
  if (month <= 1) return { year: year - 1, month: 12 }
  return { year, month: month - 1 }
}

export function getNextMonth(year: number, month: number): { year: number; month: number } {
  if (month >= 12) return { year: year + 1, month: 1 }
  return { year, month: month + 1 }
}

export function formatFechaCorta(fecha: string | null): string {
  if (!fecha) return 'Sin fecha'
  const [y, m, d] = fecha.split('-').map(Number)
  if (!y || !m || !d) return fecha
  return `${d} de ${getMonthName(m).toLowerCase()} de ${y}`
}

export function getMonthsOfYear(year: number): Array<{ year: number; month: number; nombre: string }> {
  return MESES_ES.map((nombre, index) => ({
    year,
    month: index + 1,
    nombre,
  }))
}

export function extractYearMonthFromDate(fecha: string): { year: number; month: number } | null {
  const [y, m] = fecha.split('-').map(Number)
  if (!y || !m || m < 1 || m > 12) return null
  return { year: y, month: m }
}

export function getDayOfWeekLabel(year: number, month: number, day: number): string {
  const labels = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
  const date = new Date(year, month - 1, day)
  return labels[date.getDay()]
}
