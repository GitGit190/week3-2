export const themePreferences = ['system', 'light', 'dark'] as const
type ThemePreference = typeof themePreferences[number]

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
const storageKey = 'theme'
let themePreference: ThemePreference = 'system'

try {
  const savedTheme = localStorage.getItem(storageKey)
  if (savedTheme === 'light' || savedTheme === 'dark') themePreference = savedTheme
} catch {
  // The theme still works in this session if browser storage is unavailable.
}

function applyTheme() {
  const systemMode = systemTheme.matches ? 'dark' : 'light'
  document.documentElement.dataset.theme = themePreference === 'system' ? systemMode : themePreference
}

applyTheme()
systemTheme.addEventListener('change', applyTheme)

export function getThemePreference() {
  return themePreference
}

export function setThemePreference(preference: ThemePreference) {
  themePreference = preference
  applyTheme()

  try {
    if (preference === 'system') localStorage.removeItem(storageKey)
    else localStorage.setItem(storageKey, preference)
  } catch {
    // Keep the chosen theme active when persistence is unavailable.
  }
}
