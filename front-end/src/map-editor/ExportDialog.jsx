import { useLayoutEffect, useRef } from 'react'

export default function ExportDialog({ scale, onScaleChange, hasAsset, error, exporting, onClose, onDownload }) {
  const dialogRef = useRef(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const previousFocus = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="mm-export-dialog"
      aria-labelledby="export-title"
      onCancel={(event) => {
        event.preventDefault()
        if (!exporting) onClose()
      }}
    >
      <div className="mm-export-heading">
        <h2 id="export-title">Export Map</h2>
        <button type="button" onClick={onClose} aria-label="Close export" disabled={exporting}>X</button>
      </div>
      <label htmlFor="export-resolution">PNG resolution:</label>
      <select id="export-resolution" value={scale} disabled={exporting}
        onChange={(event) => onScaleChange(Number(event.target.value))}>
        <option value={1}>Standard (1400 × 900)</option>
        <option value={2}>High resolution (2800 × 1800)</option>
      </select>
      {hasAsset && scale === 2 && <p>Image detail depends on the original image resolution.</p>}
      {error && <p className="mm-error" role="alert">{error}</p>}
      <div className="mm-export-actions">
        <button type="button" disabled={exporting} onClick={onClose}>Cancel</button>
        <button type="button" disabled={exporting} onClick={onDownload}>
          {exporting ? 'Exporting...' : 'Download'}
        </button>
      </div>
    </dialog>
  )
}
