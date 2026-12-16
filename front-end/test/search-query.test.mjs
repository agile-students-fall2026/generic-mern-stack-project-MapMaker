import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanMapQuery, isSampleRegion } from '../src/map-editor/mapCatalog.js'

test('recognizes sample regions regardless of capitalization or spacing', () => {
  for (const query of ['Europe', 'europe', 'EUROPE', ' North  America ', 'south america', 'OCEANIA']) {
    assert.equal(isSampleRegion(query), true, query)
  }
  for (const query of ['', 'European Union', 'Which countries are in Europe?', 'North America population']) {
    assert.equal(isSampleRegion(query), false, query)
  }
})

test('removes map request wording, not the beginning of another word', () => {
  assert.equal(cleanMapQuery('Please show me a map of Europe'), 'Europe')
  assert.equal(cleanMapQuery('Show a mapmaker'), 'Show a mapmaker')
  assert.equal(cleanMapQuery('Show a map forensics question'), 'forensics question')
  assert.equal(cleanMapQuery('map of Africa'), 'Africa')
})

test('normalizes pasted or bookmarked searches to the API character limit', () => {
  assert.equal(cleanMapQuery('  Europe  '), 'Europe')
  assert.equal(cleanMapQuery('x'.repeat(141)).length, 140)
  assert.equal(cleanMapQuery('show a map of'), '')
})
