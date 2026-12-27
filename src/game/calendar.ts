// Dates are local calendar labels. UTC arithmetic avoids a skipped or doubled
// day when a player's clock changes for daylight saving time.
const dayMs = 86_400_000

export function dayNumber(date: string): number {
  return Date.parse(date + 'T00:00:00Z') / dayMs
}

export function dateLabel(day: number): string {
  return new Date(day * dayMs).toISOString().slice(0, 10)
}

export function weekday(day: number): number {
  return new Date(day * dayMs).getUTCDay()
}

export function monday(day: number): number {
  return day - (weekday(day) + 6) % 7
}
