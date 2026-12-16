import test from 'node:test'
import assert from 'node:assert/strict'
import { getMapFor, replaceSavedMap } from '../src/map-editor/editorData.js'

const own = { _id: '000000000000000000000001', id: '1', number: 1, name: 'Own', ownerId: 'owner' }
const shared = { _id: '000000000000000000000002', id: '1', number: 1, name: 'Shared', ownerId: 'other' }

test('editor uses the globally unique map id even when owners have identical numbers', () => {
  assert.equal(getMapFor(own).id, own._id)
  assert.equal(getMapFor(shared).id, shared._id)
  assert.equal(getMapFor({ id: '7', name: 'Legacy' }).id, '7')
})

test('only the saved map is refreshed, including its preview and name', () => {
  const saved = { ...shared, name: 'New title', title: 'New title', styleId: 'forest', selectedCountries: ['FRA'] }
  const maps = replaceSavedMap([own, shared], saved)
  assert.strictEqual(maps[0], own)
  assert.deepEqual(maps[1], saved)
})

test('a save to a map outside the list does not add it or change another owner’s map', () => {
  const maps = [own]
  assert.strictEqual(replaceSavedMap(maps, shared), maps)
})

test('a save can update maps with legacy ids without confusing their owners', () => {
  const first = { id: '1', ownerId: 'a', name: 'First' }
  const second = { id: '1', ownerId: 'b', name: 'Second' }
  const saved = { ...second, name: 'Updated' }
  assert.deepEqual(replaceSavedMap([first, second], saved), [first, saved])
})
