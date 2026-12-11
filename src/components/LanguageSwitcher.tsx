import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { locales } from '@/i18n/locales'
import { useLocale } from '@/i18n/useLocale'
import SelectField from './SelectField'

const languageOptions = locales.map(({ code, label }) => ({ value: code, label, lang: code }))

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation('common')
  const { code } = useLocale()
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  function changeLanguage(language: string) {
    setPending(true)
    setFailed(false)
    void i18n.changeLanguage(language, error => {
      setPending(false)
      setFailed(Boolean(error))
    })
  }

  return (
    <div className="min-w-0">
      <SelectField
        aria-label={t('app.language')}
        value={code}
        options={languageOptions}
        disabled={pending}
        onValueChange={changeLanguage}
      />
      {failed && <p role="status" className="form-field-error">{t('app.languageLoadFailed')}</p>}
    </div>
  )
}
