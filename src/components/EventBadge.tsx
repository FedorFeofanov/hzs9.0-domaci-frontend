import { imageSource } from '../utils/image'

export function EventBadge({ image }: { image?: string }) {
  if (!image) {
    return (
      <svg className="event-badge event-badge-pin" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <circle cx="50" cy="50" r="50" fill="var(--badge-border)" />
        <circle cx="50" cy="50" r="46.6" fill="var(--badge-fill)" />
        <g transform="translate(17 17) scale(.66)">
          <path d="M50 81.76 31 62.76a27 27 0 1 1 38 0Z" fill="none" stroke="currentColor" strokeWidth="8" />
          <circle cx="50" cy="43.58" r="9" fill="currentColor" />
        </g>
      </svg>
    )
  }

  return (
    <span className="event-badge" aria-hidden="true">
      <img src={imageSource(image)} alt="" />
    </span>
  )
}
