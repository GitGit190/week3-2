type ThemePreference = 'system' | 'light' | 'dark'

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
const storageKey = 'theme'
let themePreference: ThemePreference = 'system'

try {
  const savedTheme = localStorage.getItem(storageKey)
  if (savedTheme === 'light' || savedTheme === 'dark') themePreference = savedTheme
} catch {
  // The theme still works in this session if browser storage is unavailable.
}

function resolveTheme() {
  const systemMode = systemTheme.matches ? 'dark' : 'light'
  return themePreference === 'system' ? systemMode : themePreference
}

function applyTheme() {
  document.documentElement.dataset.theme = resolveTheme()
}

applyTheme()
systemTheme.addEventListener('change', applyTheme)

function setThemePreference(preference: ThemePreference) {
  themePreference = preference
  applyTheme()

  try {
    if (preference === 'system') localStorage.removeItem(storageKey)
    else localStorage.setItem(storageKey, preference)
  } catch {
    // Keep the chosen theme active when persistence is unavailable.
  }
}

export function toggleTheme() {
  setThemePreference(resolveTheme() === 'dark' ? 'light' : 'dark')
}
