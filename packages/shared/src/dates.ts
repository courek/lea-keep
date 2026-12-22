export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = parseISODate(value)
  return toISODate(date) === value
}

export function todayISO(now = new Date()): string {
  return toISODate(now)
}

export function addDays(iso: string, amount: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + amount)
  return toISODate(date)
}

export function formatMonthDay(iso: string): string {
  const date = parseISODate(iso)
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

export function formatSlash(iso: string): string {
  const date = parseISODate(iso)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

export function formatWeekday(iso: string): string {
  return WEEKDAYS[parseISODate(iso).getDay()]
}

/** 含结束日，共 n 天 */
export function lastNDays(count: number, end: string): string[] {
  const days: string[] = []
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    days.push(addDays(end, -offset))
  }
  return days
}

/** 某一天所在的周一到周日 */
export function fullWeek(iso: string): { start: string; end: string; days: string[] } {
  const date = parseISODate(iso)
  const weekday = date.getDay()
  const daysFromMonday = weekday === 0 ? 6 : weekday - 1
  const start = addDays(iso, -daysFromMonday)
  const end = addDays(start, 6)
  return { start, end, days: eachDay(start, end) }
}

/** 周一到今天。今天若是周一，则只含当天 */
export function weekToDate(today: string): { start: string; end: string; days: string[] } {
  const date = parseISODate(today)
  const weekday = date.getDay()
  const daysFromMonday = weekday === 0 ? 6 : weekday - 1
  const start = addDays(today, -daysFromMonday)
  return { start, end: today, days: eachDay(start, today) }
}

export function eachDay(start: string, end: string): string[] {
  const days: string[] = []
  let cursor = start
  while (cursor <= end) {
    days.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return days
}
