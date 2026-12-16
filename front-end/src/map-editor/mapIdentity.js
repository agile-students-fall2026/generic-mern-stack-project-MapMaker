// Map numbers are only unique within one account. Prefer the database ID.
export function getMapId(map) {
  return String(map?._id ?? map?.id ?? map?.number ?? '')
}

export const mapKey = getMapId

export function resolveEditorMapId(search, selectedMap, currentMap) {
  const urlId = new URLSearchParams(search).get('map')
  const id = urlId || getMapId(selectedMap) || getMapId(currentMap)
  return id === 'demo-world' ? '' : id
}

export function renameMapInList(maps, id, name) {
  return maps.map(map => getMapId(map) === id ? { ...map, name, title: name } : map)
}
