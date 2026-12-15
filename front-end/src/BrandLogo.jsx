
import { Link } from 'react-router-dom'
import './BrandLogo.css'

export default function BrandLogo({ to = '/home' }) {
  return (
    <Link
      to={to}
      className="brand-logo"
      aria-label={to === '/home' ? 'Go to home' : 'Go to sign in'}
    >
      <img
        src="https://cdn-icons-png.flaticon.com/512/4746/4746231.png"
        alt=""
      />
      <span>MapMaker</span>
    </Link>
  )
}