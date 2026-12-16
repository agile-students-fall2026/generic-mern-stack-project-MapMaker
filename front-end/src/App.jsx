import { useCallback, useEffect, useState } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation
} from 'react-router-dom'
import './App.css'
import MyMaps from './MyMaps'
import SharedMaps from './SharedMaps'
import MapEditor from './Map-Editor'
import Home from './Home'
import Menu from './Menu'
import AiChat from './AiChat'
import MapSearch from './MapSearch'
import api from './api'
import { mapKey } from './map-editor/mapIdentity'
import EditorProvider from './map-editor/EditorProvider'
import { replaceSavedMap } from './map-editor/editorData'
import EditorWorkspace from './map-editor/EditorWorkspace'
import { renameMapInList } from './map-editor/mapIdentity'
import { StylePage, EditTextPage, SourcesPage } from './map-editor/EditorScreens'
import { ForgotPassword, ResetPassword } from './PasswordReset'
import BrandLogo from './BrandLogo'

function AuthPage({ isRegister, onLogin, sessionExpired }) {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setError('')
    setSubmitting(true)

    try {
      const user = await api('/auth/' + (isRegister ? 'register' : 'login'), {
        method: 'POST',
        body: Object.fromEntries(new FormData(event.currentTarget))
      })

      onLogin(user)
      navigate('/home', { replace: true })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="form-box">
        <BrandLogo to="/login" />

        <p className="tagline">
          Create, customize, and share your maps.
        </p>

        <h2>{isRegister ? 'Create an Account' : 'Welcome Back!'}</h2>

        <p className="description">
          {isRegister
            ? 'Get started by creating your account.'
            : 'Sign in to continue creating maps.'}
        </p>

        <form onSubmit={handleSubmit} aria-busy={submitting}>
          {isRegister && (
            <div>
              <label htmlFor="username">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="Enter your username"
                required
              />
            </div>
          )}

          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder="Enter your password"
              minLength={8}
              required
            />
          </div>

          <button type="submit" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : isRegister
                ? 'Register'
                : 'Sign In'}
          </button>
        </form>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        {sessionExpired && !isRegister && !error && !submitting && (
          <p className="auth-error" role="alert">
            Your session expired. Please sign in again.
          </p>
        )}

        {!isRegister && (
          <p>
            <Link to="/forgot-password">Forgot password?</Link>
          </p>
        )}

        <p>
          {isRegister
            ? 'Already have an account?'
            : "Don't have an account?"}
        </p>

        <Link
          className="switch-button"
          to={isRegister ? '/login' : '/register'}
        >
          {isRegister ? 'Sign In' : 'Register'}
        </Link>
      </div>
    </div>
  )
}

function MapRoutes({
  maps,
  sharedMaps,
  createMap,
  chooseMap,
  renameMap,
  deleteMap,
  duplicateMap,
  shareMap,
  mapError,
  sharedMapError,
  onLogout
}) {
  const location = useLocation()
  const backgroundLocation = location.state?.backgroundLocation

  return (
    <>
      <Routes location={backgroundLocation || location}>
        <Route
          path="/home"
          element={<Home onCreateMap={createMap} />}
        />

        <Route
          path="/search"
          element={
            <MapSearch
              onChooseMap={chooseMap}
              onCreateMap={createMap}
            />
          }
        />

        <Route
          path="/menu"
          element={<Menu onLogout={onLogout} />}
        />

        <Route
          path="/MyMaps"
          element={
            <MyMaps
              maps={maps}
              onCreateMap={createMap}
              onDeleteMap={deleteMap}
              onDuplicateMap={duplicateMap}
              onshareMap={shareMap}
              mapError={mapError}
            />
          }
        />
        <Route
          path="/SharedMaps"
          element={
            <SharedMaps
              maps={sharedMaps}
              mapError={sharedMapError}
            />
          }
        />

        <Route element={<EditorWorkspace />}>
          <Route path="/chat" element={<AiChat />} />

          <Route
            path="/Map-Editor"
            element={<MapEditor onRenameMap={renameMap} />}
          />

          <Route path="/style" element={<StylePage />} />

          <Route
            path="/edit-text"
            element={<EditTextPage onRenameMap={renameMap} />}
          />

          <Route path="/source" element={<SourcesPage />} />
          <Route path="/sources" element={<SourcesPage />} />
        </Route>

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route
          path="*"
          element={<Navigate to="/home" replace />}
        />
      </Routes>

      {backgroundLocation && (
        <Routes>
          <Route
            path="/menu"
            element={<Menu onLogout={onLogout} />}
          />
        </Routes>
      )}
    </>
  )
}

function SignedInApp({ onLogout }) {
  const [maps, setMaps] = useState([])
  const [mapError, setMapError] = useState('')
  const [sharedMaps, setSharedMaps] = useState([])
  const [sharedMapError, setSharedMapError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    api('/maps', { signal: controller.signal })
      .then(setMaps)
      .catch((err) => {
        if (!controller.signal.aborted) {
          setMapError(err.message)
        }
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
  const controller = new AbortController()

  api('/maps/shared', { signal: controller.signal })
    .then(setSharedMaps)
    .catch((err) => {
      if (!controller.signal.aborted) {
        setSharedMapError(err.message)
      }
    })

  return () => controller.abort()
}, [])

  const onMapSaved = useCallback((saved) => {
    setMaps((existing) => replaceSavedMap(existing, saved))
    setSharedMaps((existing) => replaceSavedMap(existing, saved))
  }, [])

  async function createMap(name) {
    const map = await api('/maps', {
      method: 'POST',
      body: {
        name: name.trim() || 'Untitled Map'
      }
    })

    setMaps((existing) => [map, ...existing])
    return map
  }

  async function chooseMap(template) {
    const map = await api('/maps', {
      method: 'POST',
      body: {
        name: template.title,
        selectedCountries: template.selectedCountries,
        styleId: template.styleId,
        answerId: template.answerId
      }
    })

    setMaps((existing) => [map, ...existing])
    return map
  }

  function renameMap(number, name) {
    // Editors pass a unique database ID, not an account-local map number.
    if (typeof number === 'string') {
      setMaps(existing => renameMapInList(existing, number, name))
      setSharedMaps(existing => renameMapInList(existing, number, name))
      return
    }
    if (!Number.isSafeInteger(number)) return

    // Saved maps use their unique id and the successful save response instead.
    setMaps((existing) =>
      existing.map((map) =>
        !map._id && map.number === number
          ? { ...map, name }
          : map
      )
    )
  }

  async function deleteMap(id) {
    await api('/maps/' + encodeURIComponent(id), {
      method: 'DELETE'
    })

    setMaps((existing) =>
      existing.filter((map) => mapKey(map) !== id)
    )
  }

  async function duplicateMap(id) {
    const map = await api('/maps/' + encodeURIComponent(id) + '/duplicate', {
      method: 'POST'
    })

    setMaps((existing) => [map, ...existing])
    return map
  }

  async function shareMap(id, email) {
    const updatedMap = await api('/maps/' + encodeURIComponent(id) + '/share', {
      method: 'POST',
      body: { email }
    })

    setMaps((existing) =>
      existing.map((map) =>
        mapKey(map) === id
          ? updatedMap
          : map
      )
    )

    return updatedMap
  }

  return (
    <EditorProvider onMapSaved={onMapSaved}>
      <MapRoutes
        maps={maps}
        createMap={createMap}
        chooseMap={chooseMap}
        renameMap={renameMap}
        deleteMap={deleteMap}
        duplicateMap={duplicateMap}
        shareMap={shareMap}
        mapError={mapError}
        sharedMaps={sharedMaps}
        sharedMapError={sharedMapError}
        onLogout={onLogout}
      />
    </EditorProvider>
  )
}

function App() {
  const [user, setUser] = useState(undefined)
  const [sessionExpired, setSessionExpired] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const expireSession = () => {
      setSessionExpired(true)
      setUser(null)
    }

    window.addEventListener('session-expired', expireSession)

    api('/auth/me', { signal: controller.signal })
      .then(setUser)
      .catch(() => {
        if (!controller.signal.aborted) {
          setUser(null)
        }
      })

    return () => {
      controller.abort()
      window.removeEventListener('session-expired', expireSession)
    }
  }, [])

  function handleLogin(nextUser) {
    setSessionExpired(false)
    setUser(nextUser)
  }

  function handleLogout() {
    setSessionExpired(false)
    setUser(null)
  }

  if (user === undefined) {
    return <p>Loading...</p>
  }

  return (
    <Router>
      {user ? (
        <SignedInApp
          key={user.id}
          onLogout={handleLogout}
        />
      ) : (
        <Routes>
          <Route
            path="/"
            element={
              <AuthPage
                isRegister={false}
                onLogin={handleLogin}
                sessionExpired={sessionExpired}
              />
            }
          />

          <Route
            path="/login"
            element={
              <AuthPage
                isRegister={false}
                onLogin={handleLogin}
                sessionExpired={sessionExpired}
              />
            }
          />

          <Route
            path="/register"
            element={
              <AuthPage
                isRegister={true}
                onLogin={handleLogin}
              />
            }
          />

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/reset-password"
            element={<ResetPassword />}
          />

          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />
        </Routes>
      )}
    </Router>
  )
}

export default App
