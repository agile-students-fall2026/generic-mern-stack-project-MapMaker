import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './MyMaps.css'
import BrandLogo from './BrandLogo'
import MapPreview from './map-editor/MapPreview'
import { mapKey } from './map-editor/mapIdentity'

function MyMaps({
    maps,
    onCreateMap,
    onDeleteMap,
    onDuplicateMap,
    onshareMap,
    mapError
}) {
    const [newMap, setNewMap] = useState('')
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const navigate = useNavigate()
    const location = useLocation()

    async function createNewMap(event) {
        event.preventDefault()
        if (newMap.trim() === '') return

        try {
            const map = await onCreateMap(newMap)
            setNewMap('')
            navigate('/Map-Editor', { state: { map, from: '/MyMaps' } })
        } catch (err) {
            setError(err.message)
        }
    }

    async function deleteMap(map) {
        if (!window.confirm(`Delete "${map.name}"?`)) return

        try {
            await onDeleteMap(mapKey(map))
        } catch (err) {
            setError(err.message)
        }
    }

    async function duplicateMap(map) {
        try {
            await onDuplicateMap(mapKey(map))
        } catch (err) {
            setError(err.message)
        }
    }

    async function shareMap(map) {
        const email = window.prompt('Enter collaborator email:')
        if (!email || email.trim() === '') return
        if (map.collaborators?.includes(email.trim().toLowerCase())) {
            setError('Already shared with this user.')
            setMessage('')
            return
}

        try {
            await onshareMap(mapKey(map), email)
            setError('')
            setMessage('Map Shared Successfully')
        } catch (err) {
            setError(err.message)
            setMessage('')
        }
    }
    function viewCollaborators(map) {
    if (!map.collaborators?.length) {
        window.alert('No collaborators yet.')
        return
    }

    window.alert(map.collaborators.join('\n'))
}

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

            <h1>My Maps</h1>

            {mapError && (
                <p role="alert">Could not load maps: {mapError}</p>
            )}

            {maps.length === 0 && !mapError && (
                <p>No maps yet. Create one below or browse sample maps.</p>
            )}

            <div className="map-list">
                {maps.map((map) => (
                    <div className="map-item" key={mapKey(map)}>
                        <button
                            type="button"
                            className="view-collaborators"
                            title="View collaborators for this map"
                            onClick={() => viewCollaborators(map)}
                        >
                        {'👥 Collaborators (' + (map.collaborators?.length ?? 0) + ')'}
                        </button>

                        <button
                            type="button"
                            className="map-card"
                            onClick={() =>
                                navigate('/Map-Editor', {
                                    state: { map, from: '/MyMaps' }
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


                        <div className="map-actions">
                            <button
                                type="button"
                                className="delete-map"
                                onClick={() => deleteMap(map)}
                            >
                                Delete
                            </button>

                            <button
                                type="button"
                                className="duplicate-map"
                                onClick={() => duplicateMap(map)}
                            >
                                Duplicate
                            </button>

                            <button
                                type="button"
                                className="share-map"
                                onClick={() => shareMap(map)}
                            >
                                Share
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <form className="create-new-map" onSubmit={createNewMap}>
                <input
                    type="text"
                    placeholder="Create a New Map"
                    value={newMap}
                    onChange={(event) => setNewMap(event.target.value)}
                />

                <button type="submit">Create</button>
            </form>

            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            <button
                className="browse-samples"
                onClick={() => navigate('/search', { state: { from: '/MyMaps' } })}
            >
                Browse sample maps
            </button>
        </div>
    )
}

export default MyMaps