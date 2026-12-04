type IconName = 'user' | 'home' | 'arrow' | 'pin'

export function Icon({ name }: { name: IconName }) {
  return <span className={'icon icon-' + name} aria-hidden="true" />
}
