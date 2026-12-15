
import { useNavigate } from 'react-router-dom'
import './BackArrow.css'

export default function BackArrow({ previous = '/home' }) {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      className="Back-arrow"
      onClick={() => navigate(previous)}
      aria-label="Go back"
    >
      ←
    </button>
  )
}
