import { imageSource } from '../utils/image'
import { Icon } from './Icon'

export function EventBadge({ image }: { image?: string }) {
  return (
    <span className="event-badge" aria-hidden="true">
      {image ? <img src={imageSource(image)} alt="" /> : <Icon name="pin" />}
    </span>
  )
}
