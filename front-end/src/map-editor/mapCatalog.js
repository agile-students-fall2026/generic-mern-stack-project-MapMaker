import api from '../api.js'

export const SAMPLE_REGIONS = ['North America', 'South America', 'Europe', 'Asia', 'Africa', 'Oceania']

export function isSampleRegion(query) {
  const normalized = query.trim().replace(/\s+/g, ' ').toLowerCase()
  return SAMPLE_REGIONS.some(region => region.toLowerCase() === normalized)
}

export function cleanMapQuery(text) {
  return text.trim()
    .replace(/^(?:please\s+)?(?:can you\s+)?(?:generate|create|make|find|show|give me)\s+(?:me\s+)?(?:a\s+)?(?:historical\s+)?map\b\s*(?:(?:of|showing|depicting|for)\b)?\s*/i, '')
    .replace(/^(?:map\s+of\s+|a\s+map\s+of\s+)/i, '')
    .trim()
    .slice(0, 140)
}

export const searchMaps = (query, signal) => api('/search', {
  method: 'POST', body: { query }, signal,
})

export const askCountries = (question, signal) => api('/countries', {
  method: 'POST', body: { question }, signal,
})
