import { useEffect, useRef, useState } from 'react'

type CredentialHandler = (response: { credential: string }) => void
type GoogleIdentity = {
  initialize: (options: { client_id: string; callback: CredentialHandler }) => void
  renderButton: (container: HTMLElement, options: { type: 'standard'; text: 'continue_with'; locale: string }) => void
}

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
const buttonLocale = 'en'
let scriptReady: Promise<GoogleIdentity> | undefined
let credentialHandler: CredentialHandler | undefined

function loadGoogleIdentity() {
  scriptReady ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client?hl=' + buttonLocale
    script.async = true
    script.onload = () => {
      const identity = (window as Window & { google?: { accounts: { id: GoogleIdentity } } }).google?.accounts.id
      if (!identity) {
        reject(new Error('Google sign-in is unavailable'))
        return
      }
      identity.initialize({ client_id: clientId, callback: (response) => credentialHandler?.(response) })
      resolve(identity)
    }
    script.onerror = () => reject(new Error('Google sign-in is unavailable'))
    document.head.append(script)
  })
  return scriptReady
}

export function GoogleButton({ onCredential }: { onCredential: (credential: string) => void }) {
  const target = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const container = target.current
    if (!clientId || !container) return
    let active = true
    const handleCredential: CredentialHandler = ({ credential }) => onCredential(credential)
    credentialHandler = handleCredential

    void loadGoogleIdentity().then((identity) => {
      if (active) identity.renderButton(container, { type: 'standard', text: 'continue_with', locale: buttonLocale })
    }).catch(() => {
      if (active) setFailed(true)
    })

    return () => {
      active = false
      if (credentialHandler === handleCredential) credentialHandler = undefined
      container.replaceChildren()
    }
  }, [onCredential])

  if (!clientId) return null
  return failed ? <p role="status">Google sign-in is unavailable.</p> : <div ref={target} />
}
