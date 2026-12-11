import { useLocale } from './useLocale'

function createFormatters(locale: string) {
  const number = new Intl.NumberFormat(locale)
  const price = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' })
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 })
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' })

  return {
    formatNumber: number.format,
    formatPrice: price.format,
    formatPercent: (value: number) => percent.format(value / 100),
    formatDate: (value: string) => {
      const timestamp = Date.parse(value)
      return Number.isNaN(timestamp) ? value : date.format(timestamp)
    },
  }
}

const formatters = new Map<string, ReturnType<typeof createFormatters>>()

export function useFormatters() {
  const { locale } = useLocale()
  const cached = formatters.get(locale)
  if (cached) return cached

  const created = createFormatters(locale)
  formatters.set(locale, created)
  return created
}
