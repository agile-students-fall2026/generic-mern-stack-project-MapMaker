
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './Menu.css'
import api from './api'

function Menu({ onLogout }) {
  const navigate = useNavigate()
  const location = useLocation()

  const closeMenu = () =>
    navigate(
      location.state?.backgroundLocation ? -1 : '/home',
      { replace: !location.state?.backgroundLocation }
    )

  const [menu, setMenu] = useState({ user: '', links: [] })
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    api('/menu', { signal: controller.signal })
      .then(setMenu)
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message)
        }
      })

    return () => controller.abort()
  }, [])

  async function openLink(link) {
    if (loggingOut) return

    if (link.path !== '/login') {
      navigate(link.path, { replace: true })
      return
    }

    setError('')
    setLoggingOut(true)

    try {
      await api('/auth/logout', { method: 'POST' })
    } catch (err) {
      if (err.status !== 401) {
        setError(err.message || 'Unable to sign out. Please try again.')
        setLoggingOut(false)
        return
      }
    }

    onLogout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="menu-overlay">
      <div className="menu-panel" aria-busy={loggingOut}>
        <button
          className="close-button"
          onClick={closeMenu}
          disabled={loggingOut}
        >
          Close
        </button>

        <p className="menu-user">{menu.user}</p>

        {menu.links.map((link) => (
          <button
            className="menu-link"
            key={link.path}
            disabled={loggingOut}
            onClick={() => openLink(link)}
          >
            {link.path === '/login' && loggingOut
              ? 'Signing out...'
              : link.label}
          </button>
        ))}

        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  )
}

export default Menu