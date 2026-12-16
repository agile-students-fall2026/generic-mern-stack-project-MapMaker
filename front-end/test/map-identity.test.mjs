import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getMapId, resolveEditorMapId, renameMapInList } from '../src/map-editor/mapIdentity.js'

const own = { _id: '000000000000000000000001', id: '1', number: 1, name: 'My map' }
const shared = { _id: '000000000000000000000002', id: '1', number: 1, name: 'Shared map' }

test('preserves a shared map identity when moving between editor pages', () => {
  assert.equal(resolveEditorMapId('', shared, own), shared._id)
  assert.equal(resolveEditorMapId('', undefined, shared), shared._id)
  assert.equal(resolveEditorMapId('?map=' + shared._id, undefined, own), shared._id)
  assert.equal(getMapId(shared), shared._id)
})

test('renames the intended saved map even when map numbers match', () => {
  const renamed = renameMapInList([own, shared], getMapId(shared), 'New title')
  assert.equal(renamed[0], own)
  assert.equal(renamed[1].name, 'New title')
  assert.equal(renamed[1].title, 'New title')
  assert.equal(renamed[1]._id, shared._id)
})

test('keeps old numeric links and the unsaved demo working', () => {
  assert.equal(resolveEditorMapId('?map=1', undefined, shared), '1')
  assert.equal(resolveEditorMapId('', { number: 2 }, own), '2')
  assert.equal(resolveEditorMapId('', undefined, { id: 'demo-world' }), '')
})
