type IconName = 'user' | 'home' | 'arrow'

export function Icon({ name }: { name: IconName }) {
  return <span className={'icon icon-' + name} aria-hidden="true" />
}
