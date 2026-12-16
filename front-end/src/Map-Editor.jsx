import { useEffect, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import MapPreview from './map-editor/MapPreview'
import MapImage from './map-editor/MapImage'
import { EditorHeader } from './map-editor/EditorScreens'
import { STYLES, IMAGE_STYLES } from './map-editor/editorData'
import { useEditor } from './map-editor/editorContext'
import { getMapId } from './map-editor/mapIdentity'
import countries from './map-editor/countries-110m.json'
import api from './api'
import { exportPng } from './map-editor/exportMap'
import './Map-Editor.css'

export default function MapEditor({ onRenameMap }) {
  const navigate = useNavigate()
  const { map, saveError, updateMap } = useEditor()
  const [instruction, setInstruction] = useState('')
  const [message, setMessage] = useState('')
  const [exportOpen, setExportOpen] = useState(false)
  const [exportScale, setExportScale] = useState(1)
  const [exportError, setExportError] = useState('')
  const [exporting, setExporting] = useState(false)
  const [pending, setPending] = useState(false)
  const request = useRef(null)
  const mapRef = useRef(null)
  const imageRef = useRef(null)
  const colors = STYLES.find(({ id }) => id === map.styleId) || STYLES[0]
  // Stop waiting for the AI when the editor closes, so answer doesn't change other maps
  useEffect(() => {
    return () => request.current?.abort()
  }, [])
  const { returnTo, searchFrom } = useOutletContext()

  const backLabel = returnTo.startsWith('/search')
    ? 'Search'
    : returnTo === '/home'
      ? 'Home'
      : 'My Maps'

  function toggleCountry(id) {
    const selected = map.selectedCountries
    updateMap({ selectedCountries: selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id] })
  }

  async function submitInstruction(event) {
    event.preventDefault()
    const command = instruction.trim()
    if (!command) return
    let handled = true
    const title = command.match(/^title\s*:\s*(.+)$/i)
    const addOrRemove = command.match(/^(add|remove)\s+(.+)$/i)
    const color = /green|forest/i.test(command) ? 'forest'
      : /pink|pastel|rose/i.test(command) ? 'blush'
        : /gray|grey|slate/i.test(command) ? 'slate'
          : /blue|atlas/i.test(command) ? 'atlas' : null

    if (title) {
      const newTitle = title[1].trim().slice(0, 80)
      updateMap({ title: newTitle })
      onRenameMap?.(getMapId(map), newTitle)
    }
    else if (/^(normal|revert|reset|original)(\s+(style|colou?rs|appearance))?$/i.test(command)) {
      updateMap(map.asset ? { imageStyle: 'original' } : { styleId: 'atlas' })
    }
    else if (addOrRemove && !map.asset) {
      const action = addOrRemove[1].toLowerCase()
      const name = addOrRemove[2].toLowerCase()
      const country = countries.features.find((item) => item.properties.name.toLowerCase() === name)
      const selected = map.selectedCountries
      if (!country) handled = false
      else if (action === 'add' && !selected.includes(country.id)) updateMap({ selectedCountries: [...selected, country.id] })
      else if (action === 'remove') updateMap({ selectedCountries: selected.filter((item) => item !== country.id) })
    }
    else if (map.asset) {
      if (/black.and.white|grayscale/i.test(command)) updateMap({ imageStyle: 'black-white' })
      else if (/warm|sepia/i.test(command)) updateMap({ imageStyle: 'warm' })
      else handled = false
    }
    else if (color) updateMap({ styleId: color })
    else handled = false

    setInstruction('')
    if (handled) {
      setMessage('Map updated.')
      return
    }
    if (map.asset) {
      navigate('/chat', { state: { message: command } })
      return
    }

    setMessage('Asking the AI...')
    setPending(true)
    const controller = new AbortController()
    request.current = controller
    try {
      const body = { message: command, selectedCountries: map.selectedCountries }
      const { reply, selectedCountries } = await api('/chat', { method: 'POST', body, signal: controller.signal })
      updateMap({ selectedCountries })
      setMessage(reply)
    } catch (err) {
      if (controller.signal.aborted) return
      setInstruction((current) => current || command)
      setMessage(err.message)
    }
    setPending(false)
  }

  async function download() {
    if (exporting) return
    setExporting(true)
    setExportError('')
    try {
      await exportPng(mapRef.current, map, colors, imageRef.current, exportScale)
      setExportOpen(false)
      setMessage('Map downloaded as PNG.')
    } catch {
      setExportError('Export failed. Please try again.')
    } finally {
      setExporting(false)
    }
  }


  return (
    <div className="mm-shell mm-editor">
      <main className="mm-content">
        
        <EditorHeader
          backTo={returnTo}
          backLabel={backLabel}
          backState={
            returnTo.startsWith('/search') && searchFrom
              ? { from: searchFrom }
              : undefined
          }
        />

        {saveError && <p role="alert">Could not save map: {saveError}</p>}

        <div className="mm-editor-title-row">
          <h1 className="mm-map-title">{map.title}</h1>
        </div>

        {map.subtitle && <p className="mm-map-subtitle">{map.subtitle}</p>}

        <div className="mm-editor-map-art">
          {map.asset ? (
            <MapImage
              asset={map.asset}
              imgRef={imageRef}
              interactive
              filter={IMAGE_STYLES.find(
                (style) => style.id === map.imageStyle
              )?.filter}
            />
          ) : (
            <MapPreview
              svgRef={mapRef}
              interactive
              styleId={map.styleId}
              selectedCountries={map.selectedCountries}
              onToggleCountry={toggleCountry}
              onClearSelection={() => updateMap({ selectedCountries: [] })}
            />
          )}
        </div>

        {!map.asset && (
          <div className="mm-editor-legend">
            {map.legendLabels.map((label, i) => (
              <div key={i}>
                <span
                  className="mm-editor-swatch"
                  style={{ background: i ? colors.land : colors.highlight }}
                />
                {label}
              </div>
            ))}
          </div>
        )}

        <div className="mm-editor-tools">
          <button onClick={() => navigate('/style')}>Style</button>
          <button onClick={() => navigate('/source')}>Source</button>
          <button onClick={() => navigate('/edit-text')}>Edit Text</button>
          <button
            className="mm-editor-export"
            onClick={() => { setExportError(''); setExportOpen(true) }}
          >
            Export
          </button>
        </div>

        <form className="mm-editor-prompt" onSubmit={submitInstruction}>
          <label className="mm-visually-hidden" htmlFor="mm-instruction">
            Map change instruction
          </label>
          <input
            id="mm-instruction"
            placeholder="Tell the AI what to change..."
            value={instruction}
            onChange={(event) => setInstruction(event.target.value)}
            maxLength={140}
          />
          <button disabled={pending || !instruction.trim()}>Send</button>
        </form>

        {message && (
          <p className="mm-editor-notice" role="status">
            {message}
            <button type="button" aria-label="Dismiss message" onClick={() => setMessage('')}>×</button>
          </p>
        )}
      </main>

      {exportOpen && (
        <div className="mm-export-backdrop">
          <div
            className="mm-export-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="export-title"
          >
            <div className="mm-export-heading">
              <h2 id="export-title">Export Map</h2>
              <button
                type="button"
                onClick={() => setExportOpen(false)}
                aria-label="Close export"
                disabled={exporting}
              >
                X
              </button>
            </div>

            <label htmlFor="export-resolution">PNG resolution:</label>

            <select id="export-resolution" value={exportScale} disabled={exporting}
              onChange={(event) => setExportScale(Number(event.target.value))}>
              <option value={1}>Standard (1400 × 900)</option>
              <option value={2}>High resolution (2800 × 1800)</option>
            </select>
            {map.asset && exportScale === 2 && <p>Image detail depends on the original image resolution.</p>}
            {exportError && <p className="mm-error" role="alert">{exportError}</p>}

            <div className="mm-export-actions">
              <button disabled={exporting} onClick={() => setExportOpen(false)}>
                Cancel
              </button>
              <button disabled={exporting} onClick={download}>
                {exporting ? 'Exporting...' : 'Download'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )

}
