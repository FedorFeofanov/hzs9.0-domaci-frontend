import type { Coordinates } from '../api/generated'

export class PlayerLocationError extends Error {}

let pendingLocation: Promise<Coordinates> | undefined

export function isPlayerCoordinates(value: unknown): value is Coordinates {
  return typeof value === 'object' && value !== null
    && 'lat' in value && typeof value.lat === 'number' && value.lat >= -90 && value.lat <= 90
    && 'lng' in value && typeof value.lng === 'number' && value.lng >= -180 && value.lng <= 180
}

export function requestPlayerLocation(): Promise<Coordinates> {
  pendingLocation ??= new Promise<Coordinates>((resolve, reject) => {
    if (!window.isSecureContext) {
      reject(new PlayerLocationError('Open this site over HTTPS to use your location.'))
      return
    }

    if (!navigator.geolocation) {
      reject(new PlayerLocationError('Location is unavailable in this browser.'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const location = { lat: coords.latitude, lng: coords.longitude }
        if (isPlayerCoordinates(location)) resolve(location)
        else reject(new PlayerLocationError('We couldn’t get a valid location. Try again.'))
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'Allow location access in your browser settings to play.'
          : 'We couldn’t get your location. Check that location services are on and try again.'
        reject(new PlayerLocationError(message))
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15_000 },
    )
  }).finally(() => { pendingLocation = undefined })

  return pendingLocation
}
