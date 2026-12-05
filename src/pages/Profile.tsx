import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  getGetCurrentAccountQueryKey,
  useGetCurrentAccount,
  useListMyRewards,
  UserRole,
  type AuthResponse,
} from '../api/generated'
import { AuthForm } from '../components/AuthForm'
import { EventBadge } from '../components/EventBadge'
import { GuestSync } from '../components/GuestSync'
import { Icon } from '../components/Icon'
import { PageMessage } from '../components/PageMessage'
import { ROUTES, eventPath } from '../constants/routes'
import { tokenStorage } from '../utils/token'

function ProfileIdentity({ username, email }: { username: string; email?: string }) {
  const initials = username.trim().split(/\s+/).slice(0, 2)
    .map((word) => Array.from(word)[0]).join('').toUpperCase()

  return (
    <div className="profile-identity">
      <div className="profile-avatar" aria-hidden="true">
        {email ? <span className="profile-initials">{initials}</span> : <Icon name="user" />}
      </div>
      <div>
        <h1>{username}</h1>
        {email && <p>{email}</p>}
      </div>
    </div>
  )
}

function AccountProfile({ onSignOut }: { onSignOut: () => void }) {
  const [syncing, setSyncing] = useState(false)
  const account = useGetCurrentAccount()
  const rewards = useListMyRewards()
  const role = account.data?.role

  return (
    <>
      <div className="profile-top">
        {account.data && <ProfileIdentity username={account.data.username} email={account.data.email} />}
        {account.isPending && <PageMessage>Loading profile…</PageMessage>}
        {account.isError && <PageMessage onRetry={() => void account.refetch()}>We couldn’t load your profile.</PageMessage>}
        <div className="profile-actions">
          {role === UserRole.admin && (
            <Link className="action action-outline" to={ROUTES.ADMIN}>Administration</Link>
          )}
          {role === UserRole.organizer && (
            <Link className="action action-outline" to={ROUTES.ADMIN_EVENTS}>Manage events</Link>
          )}
          <button className="text-button sign-out-button" type="button" disabled={syncing} onClick={onSignOut}>Sign out</button>
        </div>
      </div>

      {account.data && <GuestSync busy={syncing} setBusy={setSyncing} />}
      <section className="profile-achievements" aria-labelledby="completed-events">
        <h2 id="completed-events">Completed events</h2>
        {rewards.isPending && <PageMessage>Loading badges…</PageMessage>}
        {rewards.isError && <PageMessage onRetry={() => void rewards.refetch()}>We couldn’t load your badges.</PageMessage>}
        {rewards.data?.length === 0 && <PageMessage>Claim an event reward to add your first badge.</PageMessage>}
        {rewards.data && rewards.data.length > 0 && (
          <ul className="reward-grid">
            {rewards.data.map((reward) => (
              <li key={reward.event_id}>
                <Link className="reward-tile" to={eventPath(reward.event_id)}>
                  <EventBadge image={reward.badge_image_base64} />
                  <span>{reward.event_name}</span>
                  <small>{reward.prize_name}</small>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

export function Profile() {
  const [signedIn, setSignedIn] = useState(() => Boolean(tokenStorage.get()))
  const queryClient = useQueryClient()

  function signIn({ token, user }: AuthResponse) {
    queryClient.removeQueries()
    tokenStorage.set(token)
    queryClient.setQueryData(getGetCurrentAccountQueryKey(), user)
    setSignedIn(true)
  }

  function signOut() {
    queryClient.removeQueries()
    tokenStorage.clear()
    setSignedIn(false)
  }

  return (
    <article className="profile-page">
      {signedIn
        ? <AccountProfile onSignOut={signOut} />
        : <><ProfileIdentity username="Guest" /><AuthForm onAuthenticated={signIn} /></>}
    </article>
  )
}
