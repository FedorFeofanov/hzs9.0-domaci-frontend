interface PageMessageProps {
  children?: string
  onRetry?: () => void
}

export function PageMessage({ children = 'Loading…', onRetry }: PageMessageProps) {
  return (
    <div className="page-message" role={onRetry ? 'alert' : 'status'}>
      <p>{children}</p>
      {onRetry && <button type="button" className="action action-outline" onClick={onRetry}>Try again</button>}
    </div>
  )
}
