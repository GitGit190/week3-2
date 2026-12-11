import { MoonIcon, SunIcon } from '@radix-ui/react-icons'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { locales } from '@/i18n/locales'
import { useLocale } from '@/i18n/useLocale'
import { toggleTheme } from '@/theme'
import SelectField from './SelectField'

const languageOptions = locales.map(({ code, label }) => ({ value: code, label, lang: code }))

export default function SettingsMenu() {
  const { t, i18n } = useTranslation('common')
  const { code } = useLocale()
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  function changeLanguage(language: string) {
    if (language === code) return
    setPending(true)
    setFailed(false)
    void i18n.changeLanguage(language, error => {
      setPending(false)
      setFailed(Boolean(error))
    })
  }

  return (
    <div className="w-full min-w-0">
      <div className="settings-controls flex w-full items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <SelectField
            aria-label={t('app.language')}
            triggerClassName="settings-language-trigger"
            value={code}
            options={languageOptions}
            onValueChange={changeLanguage}
            disabled={pending}
          />
        </div>
        <button type="button" onClick={toggleTheme} className="button button-outline size-10 shrink-0 rounded-xl p-0">
          <SunIcon aria-hidden="true" className="settings-theme-sun size-5" />
          <MoonIcon aria-hidden="true" className="settings-theme-moon size-5" />
          <span className="settings-theme-sun sr-only">
            {t('settings.theme.switchToDark', { defaultValue: t('settings.appearance') })}
          </span>
          <span className="settings-theme-moon sr-only">
            {t('settings.theme.switchToLight', { defaultValue: t('settings.appearance') })}
          </span>
        </button>
      </div>
      {failed && <p role="status" className="form-field-error">{t('app.languageLoadFailed')}</p>}
    </div>
  )
}
