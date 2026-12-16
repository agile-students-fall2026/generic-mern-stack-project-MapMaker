import { useCallback, useMemo, useRef, useState } from 'react'
import { EditorContext } from './editorContext'
import { DEFAULT_MAP, getMapFor } from './editorData'
import api from '../api'
import { createSaveQueue } from './saveQueue.js'

export default function EditorProvider({ children, onMapSaved }) {
  const [map, setMap] = useState(DEFAULT_MAP)
  const [saveError, setSaveError] = useState('')
  const currentId = useRef('demo-world')
  const version = useRef(0)
  const saves = useRef(null)
  if (saves.current == null) {
    saves.current = createSaveQueue(async (id, changes) => {
      const saved = await api('/maps/' + encodeURIComponent(id), { method: 'POST', body: changes })
      onMapSaved?.(saved)
    })
  }

  const updateMap = useCallback((changes) => {
    setMap((current) => ({ ...current, ...changes }))
    setSaveError('')
    version.current++
    const id = currentId.current
    if (id !== 'demo-world') {
      saves.current.save(id, changes).then(() => {
        if (currentId.current === id) setSaveError('')
      }).catch((error) => { if (currentId.current === id) setSaveError(error.message) })
    }
  }, [])

  const openMap = useCallback(async (id) => {
    currentId.current = id
    setSaveError('')
    const loaded = ++version.current
    await saves.current.wait()
    const saved = await api('/maps/' + encodeURIComponent(id))
    if (currentId.current === id && loaded === version.current) {
      setMap(getMapFor({ ...saved, ...saves.current.pending(id) }))
      if (saves.current.pending(id)) setSaveError('Some changes have not been saved. Edit the map to retry.')
    }
  }, [])

  const editor = useMemo(() => ({ map, saveError, updateMap, openMap }), [map, saveError, updateMap, openMap])

  return <EditorContext.Provider value={editor}>{children}</EditorContext.Provider>
}
