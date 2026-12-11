import { DesktopIcon, MoonIcon, SunIcon } from '@radix-ui/react-icons'
import { DropdownMenu } from '@radix-ui/themes'
import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { locales } from '@/i18n/locales'
import { useLocale } from '@/i18n/useLocale'
import { getThemePreference, setThemePreference, themePreferences } from '@/theme'
import SelectField from './SelectField'

const themeIcons = { system: DesktopIcon, light: SunIcon, dark: MoonIcon }
const languageOptions = locales.map(({ code, label }) => ({ value: code, label, lang: code }))

export default function SettingsMenu() {
  const { t, i18n } = useTranslation('common')
  const { code, dir } = useLocale()
  const [theme, setTheme] = useState(getThemePreference)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  function changeTheme(value: string) {
    const preference = themePreferences.find(option => option === value)
    if (!preference) return
    setThemePreference(preference)
    setTheme(preference)
  }

  function moveThemeFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return

    const options = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitemradio"]'))
    const current = options.findIndex(option => option === document.activeElement)
    if (current < 0) return

    event.preventDefault()
    event.stopPropagation()
    const step = event.key === (dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1
    options[(current + step + options.length) % options.length].focus()
  }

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
        <DropdownMenu.Root dir={dir}>
          <DropdownMenu.Trigger>
            <button type="button" aria-label={t('settings.appearance')} className="button button-outline settings-theme-trigger size-10 shrink-0 rounded-xl p-0">
              <SunIcon aria-hidden="true" className="settings-theme-sun size-5" />
              <MoonIcon aria-hidden="true" className="settings-theme-moon size-5" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="end" aria-label={t('settings.appearance')} className="settings-theme-menu z-[60] border border-divider bg-accent text-text-primary shadow-lg">
            <DropdownMenu.RadioGroup aria-label={t('settings.appearance')} value={theme} onValueChange={changeTheme}>
              <div className="settings-theme-pill" onKeyDown={moveThemeFocus}>
                {themePreferences.map(preference => {
                  const label = t('settings.theme.' + preference)
                  const Icon = themeIcons[preference]

                  return (
                    <DropdownMenu.RadioItem
                      key={preference}
                      value={preference}
                      textValue={label}
                      title={label}
                      className="settings-theme-option"
                    >
                      <Icon aria-hidden="true" className="size-4" />
                      <span className="sr-only">{label}</span>
                    </DropdownMenu.RadioItem>
                  )
                })}
              </div>
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>
      {failed && <p role="status" className="form-field-error">{t('app.languageLoadFailed')}</p>}
    </div>
  )
}
