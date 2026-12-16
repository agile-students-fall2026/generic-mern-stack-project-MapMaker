
import { Link } from 'react-router-dom'
import './BrandLogo.css'

export default function BrandLogo({ to = '/home' }) {
  return (
    <Link
      to={to}
      className="brand-logo"
      aria-label={to === '/home' ? 'Go to home' : 'Go to sign in'}
    >
      <img src="/logo.svg" alt="" />
    </Link>
  )
}