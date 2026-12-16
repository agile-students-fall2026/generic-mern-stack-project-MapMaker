import test from 'node:test'
import assert from 'node:assert/strict'
import { mapKey } from '../src/map-editor/mapIdentity.js'

test('map actions distinguish maps with the same old number', () => {
  const first = { _id: '000000000000000000000001', id: '1', number: 1 }
  const second = { _id: '000000000000000000000002', id: '1', number: 1 }
  assert.notEqual(mapKey(first), mapKey(second))
  assert.equal(mapKey(second), second._id)
  assert.equal(mapKey({ id: '3' }), '3')
  assert.equal(mapKey({ number: 4 }), '4')
})
