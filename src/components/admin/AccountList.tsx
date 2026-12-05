import { useId } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import type { AdminResponse } from '../../api/generated'
import { PageMessage } from '../PageMessage'

interface AccountListProps {
  title: string
  divider?: boolean
  query: Pick<UseQueryResult<AdminResponse[]>, 'data' | 'isPending' | 'isError' | 'refetch'>
}

export function AccountList({ title, query, divider = true }: AccountListProps) {
  const headingId = useId()
  const accountType = title.toLowerCase()

  return (
    <section className={divider ? 'admin-section' : 'admin-section admin-section-no-divider'} aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      {query.isPending && <PageMessage>{'Loading ' + accountType + '…'}</PageMessage>}
      {query.isError && (
        <PageMessage onRetry={() => void query.refetch()}>{'We couldn’t load the ' + accountType + '.'}</PageMessage>
      )}
      {query.data?.length === 0 && <PageMessage>{'No ' + accountType + ' to display.'}</PageMessage>}
      {query.data && query.data.length > 0 && (
        <ul className="admin-records">
          {query.data.map((account) => (
            <li key={account.id} className="admin-record">
              <span className="admin-record-copy">
                <strong>{account.username}</strong>
                <span>{account.email}</span>
              </span>
              <time className="admin-meta" dateTime={account.created_at}>
                {new Date(account.created_at).toLocaleDateString()}
              </time>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
