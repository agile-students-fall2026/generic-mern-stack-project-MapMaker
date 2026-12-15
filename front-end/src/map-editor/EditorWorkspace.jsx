import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEditor } from './editorContext'

export default function EditorWorkspace() {
  const location = useLocation()
  const navigate = useNavigate()
  const [returnTo] = useState(() => {
    const from = location.state?.from

    if (
      from === '/home' ||
      from === '/MyMaps' ||
      from === '/SharedMaps' ||
      from === '/search' ||
      (typeof from === 'string' && from.startsWith('/search?'))
    ) {
      return from
    }

    return '/MyMaps'
  })
  const [searchFrom] = useState(() =>
    location.state?.searchFrom === '/MyMaps'
      ? '/MyMaps'
      : null
  )
  const { map, openMap } = useEditor()
  const urlId = new URLSearchParams(location.search).get('map')
  const selectedId = location.state?.map?._id ?? location.state?.map?.id ?? location.state?.map?.number
  const id = urlId || String(selectedId ?? (map.id === 'demo-world' ? '' : map.id))
  const [loaded, setLoaded] = useState(null)

  useEffect(() => {
    if (!id || urlId) return
    const params = new URLSearchParams(location.search)
    params.set('map', id)
    navigate({ pathname: location.pathname, search: params.toString() }, {
      replace: true, state: location.state,
    })
  }, [id, urlId, location, navigate])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    openMap(id).then(() => {
      if (!cancelled) setLoaded({ id, error: '' })
    }).catch((error) => {
      if (!cancelled) setLoaded({ id, error: error.message })
    })
    return () => { cancelled = true }
  }, [id, openMap])

  if (id && loaded?.id !== id) return <p role="status">Loading map...</p>
  if (id && loaded?.error) return (
    <div>
      <p role="alert">Could not open map: {loaded.error}</p>
      <Link to="/MyMaps">Back to My Maps</Link>
    </div>
  )
  return <Outlet context={{ returnTo, searchFrom }} />
}
