
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Menu.css'
import api from './api'

function Menu({ onLogout }) {
    const navigate = useNavigate()
    const [menu, setMenu] = useState({ user: '', links: [] })
    const [error, setError] = useState('')

    useEffect(() => {
        api('/menu').then(setMenu).catch(() => setMenu({ user: 'Guest', links: [] }))
    }, [])

    async function openLink(link) {
        if (link.path !== '/login') return navigate(link.path)
        try {
            await api('/auth/logout', { method: 'POST' })
        } catch (err) {
            if (err.status !== 401) {
                setError(err.message)
                return
            }
        }
        onLogout()
        navigate('/login', { replace: true })
    }

    return (
        <div className="menu-overlay">
            <div className="menu-panel">
                <button className="close-button" onClick={() => navigate(window.history.state?.idx > 0 ? -1 : '/home')}>
                    Close
                </button>

                <p className="menu-user">{menu.user}</p>

                {menu.links.map((link) => (
                    <button className="menu-link" key={link.path} onClick={() => openLink(link)}>
                        {link.label}
                    </button>
                ))}
                {error && <p role="alert">{error}</p>}
            </div>
        </div>
    )
}

export default Menu
