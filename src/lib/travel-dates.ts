const rangeSeparator = " – "

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

export function toIsoDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function fromIsoDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  if (
    date.getFullYear() !== Number(match[1]) ||
    date.getMonth() !== Number(match[2]) - 1 ||
    date.getDate() !== Number(match[3])
  ) {
    return null
  }
  return date
}

export function formatItalianDate(date: Date) {
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  return `${day}/${month}/${date.getFullYear()}`
}

export function formatTravelDates(start: Date, end?: Date | null) {
  const first = formatItalianDate(start)
  if (!end || toIsoDate(start) === toIsoDate(end)) return first
  const rangeStart = start <= end ? start : end
  const rangeEnd = start <= end ? end : start
  return `${formatItalianDate(rangeStart)}${rangeSeparator}${formatItalianDate(rangeEnd)}`
}

function parseItalianDate(value: string) {
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match) return null
  const day = Number(match[1])
  const month = Number(match[2]) - 1
  const year = Number(match[3])
  const date = new Date(year, month, day)
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null
  return date
}

export function parseTravelDates(value: string) {
  const text = value.trim()
  if (!text) return null
  const parts = text.split(rangeSeparator)
  if (parts.length > 2) return null
  const start = parseItalianDate(parts[0] ?? "")
  if (!start) return null
  if (parts.length === 1) return { start, end: start }
  const end = parseItalianDate(parts[1] ?? "")
  if (!end || end < start) return null
  return { start, end }
}

export function isTravelDateValue(value: string) {
  return parseTravelDates(value) !== null
}

export function isDateWithinRange(date: Date, min?: Date | null, max?: Date | null) {
  const day = startOfDay(date).getTime()
  if (min && day < startOfDay(min).getTime()) return false
  if (max && day > startOfDay(max).getTime()) return false
  return true
}

export function enquiryMinDate() {
  return startOfDay(new Date())
}

export function enquiryMaxDate() {
  const date = startOfDay(new Date())
  date.setFullYear(date.getFullYear() + 3)
  return date
}

export function feedbackMinDate() {
  const date = startOfDay(new Date())
  date.setFullYear(date.getFullYear() - 10)
  return date
}

export function feedbackMaxDate() {
  return startOfDay(new Date())
}
