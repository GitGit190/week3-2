import { useTranslation } from 'react-i18next'
import { getLocale } from './locales'

export function useLocale() {
  const { i18n } = useTranslation('common')
  const locale = getLocale(i18n.resolvedLanguage ?? i18n.language)
  return { ...locale, dir: i18n.dir(locale.code) }
}
