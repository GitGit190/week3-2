import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from './useLocale'

export default function LocaleSync() {
  const { t } = useTranslation('common')
  const { code, dir } = useLocale()
  const title = t('app.title')

  useEffect(() => {
    document.documentElement.lang = code
    document.documentElement.dir = dir
    document.title = title
  }, [code, dir, title])

  return null
}
