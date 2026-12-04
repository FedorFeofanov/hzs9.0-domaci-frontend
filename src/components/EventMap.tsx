import { useEffect, useRef } from 'react'
import { divIcon, latLngBounds, map, marker, tileLayer } from 'leaflet'
import type { EventPin } from '../api/generated'
import { questionPath } from '../constants/routes'
import 'leaflet/dist/leaflet.css'

const tileUrl = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'

export function EventMap({ pins, isFinished }: { pins: EventPin[]; isFinished: boolean }) {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!container.current || pins.length === 0) return
    const view = map(container.current, { scrollWheelZoom: false, maxZoom: 19 })

    tileLayer(tileUrl, { maxZoom: 19, attribution }).addTo(view)
    const bounds = latLngBounds(pins.map(({ coordinates }) => [coordinates.lat, coordinates.lng]))
    view.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 })

    for (const [index, pin] of pins.entries()) {
      const label = 'Stop ' + (index + 1) + (pin.is_answered ? ', answered' : ', unanswered')
      const popup = document.createElement('div')
      const heading = document.createElement('strong')
      heading.textContent = 'Stop ' + (index + 1)
      popup.append(heading)

      if (pin.is_answered || isFinished) {
        const link = document.createElement('a')
        link.href = questionPath(pin.id)
        link.textContent = 'View question'
        popup.append(link)
      } else {
        const hint = document.createElement('p')
        hint.textContent = 'Scan the QR code at this stop to answer.'
        popup.append(hint)
      }

      marker([pin.coordinates.lat, pin.coordinates.lng], {
        title: label,
        alt: label,
        icon: divIcon({
          className: pin.is_answered ? 'map-marker map-marker-answered' : 'map-marker',
          iconSize: [32, 36],
          iconAnchor: [16, 34],
          popupAnchor: [0, -29],
        }),
      }).addTo(view).bindPopup(popup)
    }

    const resize = new ResizeObserver(() => view.invalidateSize())
    resize.observe(container.current)
    return () => {
      resize.disconnect()
      view.remove()
    }
  }, [pins, isFinished])

  return (
    <section className="map-section" aria-label="Event map">
      <div ref={container} className="event-map" />
      <div className="map-legend" aria-label="Map legend">
        <span><i className="legend-unanswered" /> Unanswered</span>
        <span><i className="legend-answered" /> Answered</span>
      </div>
    </section>
  )
}
