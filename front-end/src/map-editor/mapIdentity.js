export function mapKey(map) {
  return String(map._id ?? map.id ?? map.number)
}
