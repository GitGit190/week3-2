import { readFileSync, readdirSync } from 'node:fs'

const root = new URL('../public/locales/', import.meta.url)
const namespaces = ['common', 'auth', 'products', 'users', 'posts']
const languages = readdirSync(root, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
const pluralSuffix = /_(zero|one|two|few|many|other)$/
const problems = []

function flatten(catalog, prefix = '', messages = new Map()) {
  for (const [key, value] of Object.entries(catalog)) {
    const path = prefix + key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      flatten(value, path + '.', messages)
    } else {
      messages.set(path, value)
    }
  }
  return messages
}

function readCatalog(language, namespace) {
  const path = language + '/' + namespace + '.json'
  try {
    const catalog = flatten(JSON.parse(readFileSync(new URL(path, root), 'utf8')))
    for (const [key, value] of catalog) {
      if (typeof value !== 'string' || !value.trim()) problems.push(path + ' has an empty or invalid message at ' + key)
    }
    return catalog
  } catch (error) {
    problems.push(path + ' could not be read (' + error.message + ')')
    return new Map()
  }
}

function placeholders(message) {
  const tokens = [...String(message).matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)].map(match => match[1])
  return [...new Set(tokens)].sort().join(',')
}

for (const code of ['en', 'vi']) {
  if (!languages.includes(code)) problems.push('Missing locale folder ' + code)
}

for (const namespace of namespaces) {
  const english = readCatalog('en', namespace)
  const keys = new Set([...english.keys()].map(key => key.replace(pluralSuffix, '')))
  for (const language of languages) {
    const catalog = language === 'en' ? english : readCatalog(language, namespace)
    const pluralCategories = new Intl.PluralRules(language).resolvedOptions().pluralCategories
    const expected = new Set()

    for (const key of keys) {
      const plural = english.has(key + '_other')
      const required = plural ? pluralCategories.map(category => key + '_' + category) : [key]
      for (const entry of required) {
        expected.add(entry)
        const reference = english.get(entry) ?? english.get(key + '_other')
        const message = catalog.get(entry)
        if (message === undefined) problems.push(language + '/' + namespace + ' is missing ' + entry)
        else if (placeholders(reference) !== placeholders(message)) {
          problems.push(language + '/' + namespace + ' has different interpolation variables at ' + entry)
        }
      }
    }

    for (const key of catalog.keys()) {
      if (!expected.has(key)) problems.push(language + '/' + namespace + ' has an unexpected key ' + key)
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exitCode = 1
} else {
  console.log('Translation keys, interpolation variables, and plural forms are valid.')
}
