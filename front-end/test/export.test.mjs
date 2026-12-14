import test from 'node:test'
import assert from 'node:assert/strict'
import { drawMap, exportPng } from '../src/map-editor/exportMap.js'
import { DEFAULT_MAP, getMapFor, STYLES } from '../src/map-editor/editorData.js'

function canvas() {
  const calls = []
  const ctx = {
    fillRect: (...args) => calls.push(['rect', ...args]),
    fillText: (...args) => calls.push(['text', ...args]),
    drawImage: (...args) => calls.push(['image', ctx.filter, ...args]),
    scale: (...args) => calls.push(['scale', ...args]),
  }
  return { ctx, calls }
}

const image = { naturalWidth: 840, naturalHeight: 450 }

test('exports title, subtitle and both legend labels without distorting the map', () => {
  const { ctx, calls } = canvas()
  drawMap(ctx, image, DEFAULT_MAP, STYLES[0])
  const text = calls.filter(([type]) => type === 'text').map((call) => call[1])
  assert.deepEqual(text, [DEFAULT_MAP.title, DEFAULT_MAP.subtitle, ...DEFAULT_MAP.legendLabels])
  const [, , , x, y, width, height] = calls.find(([type]) => type === 'image')
  assert.ok(x >= 40 && y >= 120 && y + height <= 800)
  assert.ok(Math.abs(width / height - 840 / 450) < 0.0001)
})

test('omits a blank subtitle and leaves more space for the map', () => {
  const { ctx, calls } = canvas()
  drawMap(ctx, image, { ...DEFAULT_MAP, subtitle: '' }, STYLES[0])
  assert.equal(calls.filter(([type]) => type === 'text').length, 3)
  assert.equal(calls.find(([type]) => type === 'image')[5], 1320)
})

test('exports historical image style and source attribution', () => {
  const { ctx, calls } = canvas()
  const asset = { provider: 'Collection', license: 'CC0', author: 'Author', pageUrl: 'https://example.com' }
  drawMap(ctx, { naturalWidth: 100, naturalHeight: 300 }, { ...DEFAULT_MAP, asset, imageStyle: 'warm' }, STYLES[0])
  const [, filter, , x, y, width, height] = calls.find(([type]) => type === 'image')
  assert.equal(filter, 'sepia(0.5)')
  assert.equal(width / height, 1 / 3)
  assert.ok(x >= 40 && y >= 120 && y + height <= 800)
  assert.equal(ctx.filter, 'none')
  assert.ok(calls.some((call) => call[1] === 'Collection · CC0 · Author'))
  assert.ok(calls.some((call) => call[1] === asset.pageUrl))
})

test('saved maps do not inherit the demo subtitle', () => {
  assert.equal(getMapFor({ id: '7', name: 'My Map' }).subtitle, '')
  assert.equal(getMapFor({ id: '7', subtitle: 'My subtitle' }).subtitle, 'My subtitle')
  assert.equal(getMapFor({ id: 'demo-world' }).subtitle, DEFAULT_MAP.subtitle)
})

test('exports standard and high-resolution PNGs without stretching a small SVG bitmap', async (t) => {
  const { ctx, calls } = canvas()
  const attributes = {}
  const svg = { cloneNode: () => ({ setAttribute: (key, value) => { attributes[key] = value } }) }
  const output = { getContext: () => ctx, toDataURL: () => 'data:image/png;base64,' }
  const link = { click: () => {} }
  const globals = {
    document: { createElement: (tag) => tag === 'canvas' ? output : link },
    XMLSerializer: class { serializeToString() { return '<svg/>' } },
    Image: class {
      get naturalWidth() { return Number(attributes.width) }
      get naturalHeight() { return Number(attributes.height) }
      async decode() {}
    },
  }
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key]
      else globalThis[key] = value
    }
  })

  for (const scale of [1, 2]) {
    await exportPng(svg, DEFAULT_MAP, STYLES[0], null, scale)
    assert.equal(output.width, 1400 * scale)
    assert.equal(output.height, 900 * scale)
    assert.equal(attributes.width, String(1400 * scale))
    assert.equal(attributes.height, String(750 * scale))
    assert.deepEqual(calls.filter(call => call[0] === 'scale').at(-1), ['scale', scale, scale])
  }
  await assert.rejects(exportPng(svg, DEFAULT_MAP, STYLES[0], null, 10), /Invalid export resolution/)
})
