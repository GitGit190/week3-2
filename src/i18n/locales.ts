export const locales = [
  { code: 'en', label: 'English', locale: 'en-US' },
  { code: 'vi', label: 'Tiếng Việt', locale: 'vi-VN' },
] as const

export const defaultLanguage = locales[0].code

export function getLocale(language?: string) {
  const code = language?.toLowerCase().split('-')[0]
  return locales.find(locale => locale.code === code) ?? locales[0]
}
