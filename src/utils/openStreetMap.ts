import { divIcon, map, tileLayer, type MapOptions } from 'leaflet'
import 'leaflet/dist/leaflet.css'

const tileUrl = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'

export function openStreetMap(container: HTMLElement, options?: MapOptions) {
  const view = map(container, { scrollWheelZoom: false, maxZoom: 19, ...options })
  tileLayer(tileUrl, { maxZoom: 19, attribution }).addTo(view)
  return view
}

export function mapPinIcon(className: string) {
  return divIcon({ className, iconSize: [32, 36], iconAnchor: [16, 34], popupAnchor: [0, -29] })
}
