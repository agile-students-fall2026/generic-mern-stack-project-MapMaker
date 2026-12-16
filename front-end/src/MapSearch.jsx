import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { askCountries, cleanMapQuery, isSampleRegion, searchMaps, SAMPLE_REGIONS } from './map-editor/mapCatalog'
import MapPreview from './map-editor/MapPreview'
import './MapSearch.css'
import BackArrow from './BackArrow'
import BrandLogo from './BrandLogo'

export default function MapSearch({ onChooseMap, onCreateMap }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const query = cleanMapQuery(params.get('q') || '')
  const [input, setInput] = useState(query)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selecting, setSelecting] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [answerMessage, setAnswerMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return
      setInput(query)
      setLoading(true)
      setResults([])
      setError('')
      return searchMaps(query, controller.signal)
    }).then((data) => {
      if (!data || controller.signal.aborted) return
      setResults(data.results)
      setError('')
    }).catch((err) => {
      if (!controller.signal.aborted) setError(err.message)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [query, refresh])

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return
      setAnswer(null)
      setAnswerMessage('')
      if (!query || isSampleRegion(query)) return
      setAnswerMessage('Asking the AI...')
      return askCountries(query, controller.signal)
    }).then((data) => {
      if (!data || controller.signal.aborted) return
      setAnswer(data)
      setAnswerMessage('')
    }).catch((err) => {
      if (!controller.signal.aborted) setAnswerMessage(err.message)
    })
    return () => controller.abort()
  }, [query, refresh])

  function search(event) {
    event.preventDefault()
    const value = cleanMapQuery(input)
    if (value === query) setRefresh((n) => n + 1)
    else setParams(value ? { q: value } : {}, { state: location.state })
  }

  async function openMap(template) {
    setSelecting(true)
    try {
      const map = await onChooseMap(template)
      navigate('/Map-Editor', {
        state: {
          map,
          from: `${location.pathname}${location.search}`,
          searchFrom: location.state?.from
        }
      })
    } catch (err) {
      setError(err.message)
      setSelecting(false)
    }
  }

  async function blankMap() {
    setSelecting(true)
    try {
      const map = await onCreateMap('Untitled Map')
      navigate('/Map-Editor', {
        state: {
          map,
          from: `${location.pathname}${location.search}`,
          searchFrom: location.state?.from
        }
      })
    } catch (err) {
      setError(err.message)
      setSelecting(false)
    }
  }

  return (
    <main className="map-search">
      <header className="brand-header">
        <BackArrow
          previous={location.state?.from === '/MyMaps'
            ? '/MyMaps'
            : '/home'}
        />
        <BrandLogo />
        <button onClick={() => navigate('/menu', {
          state: { backgroundLocation: location }
        })}>
          Menu
        </button>
      </header>

      <h1>Choose a map</h1>
      <form className="map-search-form" onSubmit={search}>
        <input aria-label="Search maps" value={input} maxLength={140} placeholder="Search maps or ask a country question" onChange={(event) => setInput(event.target.value)} />
        <button type="submit">Search</button>
      </form>
      <div className="map-search-examples">
        {SAMPLE_REGIONS.map((example) => (
          <button key={example} onClick={() => {
            setInput(example)
            if (query === example) setRefresh((n) => n + 1)
            else setParams({ q: example }, { state: location.state })
          }}>{example}</button>
        ))}
      </div>
      <div className="map-search-intro">
        <p className="map-search-hint">Choose an editable sample map, or start from a blank world map.</p>
        <button className="map-search-secondary" disabled={selecting} onClick={blankMap}>Start with blank world map</button>
      </div>

      {loading && <p role="status">Loading maps...</p>}
      {error && <p role="alert">{error}</p>}
      {answerMessage && <p className="map-search-hint" role="status">{answerMessage}</p>}
      {!loading && !error && !results.length && !answer && !answerMessage && <p>No sample maps match. Try a region above or start with a blank map.</p>}
      {answer && (
        <article className="map-search-card map-search-answer">
          <div className="map-search-preview">
            <MapPreview selectedCountries={answer.selectedCountries} />
          </div>
          <div className="map-search-details">
            <span className="map-search-label">AI-generated map</span>
            <h2>{answer.title}</h2>
            <p>{answer.description}</p>
            <p className="map-search-hint">{answer.selectedCountries.length} countries highlighted</p>
            {!answer.answerId && <p role="alert">This answer could not be saved. Try the search again to create a map from it.</p>}
            <button disabled={selecting || !answer.answerId} onClick={() => openMap(answer)}>Use this map</button>
          </div>
        </article>
      )}
      {!loading && results.length > 0 && <h2 className="map-search-section-title">Sample maps</h2>}
      <div className="map-search-results">
        {!loading && results.map((template) => (
          <article className="map-search-card" key={template.id}>
            <div className="map-search-preview">
              <MapPreview styleId={template.styleId} selectedCountries={template.selectedCountries} />
            </div>
            <h2>{template.title}</h2>
            <p>{template.description}</p>
            <div className="map-search-actions">
              <button disabled={selecting} onClick={() => openMap(template)}>Use this map</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
