import { useCallback, useEffect, useId, useRef } from 'react'
import { latLngBounds, marker, type LatLng, type Map as LeafletMap, type Marker } from 'leaflet'
import type { Coordinates } from '../../api/generated'
import { mapPinIcon, openStreetMap } from '../../utils/openStreetMap'

const belgrade: Coordinates = { lat: 44.8176, lng: 20.4599 }

interface CardLocationPickerProps {
  value: Coordinates | null
  otherStops: Coordinates[]
  disabled: boolean
  onChange: (coordinates: Coordinates) => void
}

export function CardLocationPicker({ value, otherStops, disabled, onChange }: CardLocationPickerProps) {
  const instructionsId = useId()
  const container = useRef<HTMLDivElement>(null)
  const mapView = useRef<LeafletMap | null>(null)
  const placedPin = useRef<Marker | null>(null)
  const initialLocation = useRef(value)
  const chooseLocation = useCallback((point: LatLng) => {
    const { lat, lng } = point.wrap()
    onChange({ lat, lng })
  }, [onChange])

  useEffect(() => {
    const element = container.current
    if (!element) return
    const view = openStreetMap(element, { worldCopyJump: true })
    mapView.current = view

    if (initialLocation.current) {
      view.setView(initialLocation.current, 16)
    } else if (otherStops.length > 0) {
      view.fitBounds(latLngBounds(otherStops), { padding: [32, 32], maxZoom: 16 })
    } else {
      view.setView(belgrade, 13)
    }

    for (const location of otherStops) {
      marker(location, { icon: mapPinIcon('map-marker'), interactive: false, keyboard: false }).addTo(view)
    }

    view.on('click', ({ latlng }) => chooseLocation(latlng))
    const resize = new ResizeObserver(() => view.invalidateSize())
    resize.observe(element)
    return () => {
      resize.disconnect()
      view.remove()
      mapView.current = null
      placedPin.current = null
    }
  }, [chooseLocation, otherStops])

  useEffect(() => {
    const view = mapView.current
    if (!view || !value) return

    if (placedPin.current) {
      placedPin.current.setLatLng(value)
      return
    }

    const pin = marker(value, {
      icon: mapPinIcon('map-marker map-marker-answered'),
      title: 'Selected card location',
      draggable: true,
      keyboard: false,
      autoPan: true,
      zIndexOffset: 1000,
    }).addTo(view)
    pin.on('dragend', () => chooseLocation(pin.getLatLng()))
    placedPin.current = pin
  }, [chooseLocation, otherStops, value])

  function useMapCenter() {
    const center = mapView.current?.getCenter()
    if (center) chooseLocation(center)
  }

  return (
    <div className="admin-location-picker">
      <h2>Card location</h2>
      <p id={instructionsId} className="admin-meta">
        Select a point on the map to drop a pin. Drag it to fine-tune the location.
      </p>
      <div
        ref={container}
        className="event-map admin-location-map"
        role="region"
        aria-label="Question card location map"
        aria-describedby={instructionsId}
        inert={disabled}
      />
      <div className="admin-location-controls">
        <p className="admin-meta" role="status">
          {value ? 'Pin at ' + value.lat.toFixed(6) + ', ' + value.lng.toFixed(6) : 'No pin placed'}
        </p>
        <button className="text-button" type="button" disabled={disabled} onClick={useMapCenter}>
          Drop pin at map center
        </button>
      </div>
    </div>
  )
}
