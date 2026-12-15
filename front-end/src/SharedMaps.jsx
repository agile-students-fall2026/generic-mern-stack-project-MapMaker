
import { useLocation, useNavigate } from 'react-router-dom'
import './MyMaps.css'
import BrandLogo from './BrandLogo'
import MapPreview from './map-editor/MapPreview'

function SharedMaps({ maps, mapError }) {

    const navigate = useNavigate()
    const location = useLocation() 

    return (
        <div className="my-maps">
            <header className="brand-header">
                <span aria-hidden="true" />
                <BrandLogo />
                <button
                    type="button"
                    className="my-maps-menu"
                    onClick={() =>
                        navigate('/menu', {
                            state: { backgroundLocation: location }
                        })
                    }
                >
                    Menu
                </button>
            </header>

            <h1>Shared Maps</h1>

            {mapError && (
                <p role="alert">Could not load maps: {mapError}</p>
            )}

            {maps.length === 0 && !mapError && (
                <p>No maps have been shared with you yet.</p>
            )}

            <div className="map-list">
                {maps.map((map) => (
                    <div className="map-item" key={map._id}>
                        <button
                            type="button"
                            className="map-card"
                            onClick={() =>
                                navigate('/Map-Editor', {
                                    state: { map, from: '/SharedMaps' }
                                })
                            }
                        >
                            <div className="map-picture">
                                {map.asset ? (
                                    <img
                                        src={map.asset.thumbnail || map.asset.url}
                                        alt={map.asset.title || 'Map preview'}
                                    />
                                ) : (
                                    <MapPreview
                                        styleId={map.styleId}
                                        selectedCountries={map.selectedCountries}
                                    />
                                )}
                            </div>

                            <div className="map-name">
                                <p>{map.name}</p>
                            </div>
                        </button>
                    </div>
                ))}
            </div>

            <button
                className="browse-samples"
                onClick={() => navigate('/search', { state: { from: '/SharedMaps' } })}
            >
                Browse sample maps
            </button>
        </div>
    )
}

export default SharedMaps