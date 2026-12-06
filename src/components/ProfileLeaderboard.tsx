import { useQuery } from '@tanstack/react-query'
import { getGetLeaderboardQueryKey, getLeaderboard, type LeaderboardEntry } from '../api/generated'
import { PageMessage } from './PageMessage'

const PAGE_SIZE = 100

async function loadProfileLeaderboard(signal: AbortSignal) {
  const getPage = (offset: number, limit = PAGE_SIZE) => getLeaderboard({ limit, offset }, undefined, signal)
  const firstPage = await getPage(0)
  const leader = firstPage.items[0]
  const player = firstPage.current_user

  if (!player) return { leader, nearby: [] }

  // Shared ranks can put a player farther down the list than their rank suggests.
  // This offset leaves room for their preceding row even when every rank is unique.
  const earliestOffset = player.place - 2
  let offset = earliestOffset >= PAGE_SIZE ? earliestOffset : 0
  let entries = offset === 0 ? firstPage.items : (await getPage(offset)).items
  const isOnePlaceUp = (entry: LeaderboardEntry) => entry.place === player.place - 1
  let previous: LeaderboardEntry | undefined

  while (entries.length > 0) {
    const playerIndex = entries.findIndex((entry) => entry.user_id === player.user_id)
    if (playerIndex >= 0) {
      const before = entries.slice(0, playerIndex).findLast(isOnePlaceUp) ?? previous
      const after = entries.slice(playerIndex + 1, playerIndex + 3)

      if (after.length < 2 && entries.length === PAGE_SIZE) {
        const nextPage = await getPage(offset + entries.length, 2 - after.length)
        after.push(...nextPage.items)
      }

      const nearby = before ? [before, entries[playerIndex], ...after] : [entries[playerIndex], ...after]
      return { leader, nearby }
    }

    if (entries.length < PAGE_SIZE) break
    previous = entries.findLast(isOnePlaceUp) ?? previous
    offset += entries.length
    entries = (await getPage(offset)).items
  }

  return { leader, nearby: [player] }
}

function LeaderboardRow({ entry, current }: { entry: LeaderboardEntry; current?: boolean }) {
  const count = entry.correct_answers_count

  return (
    <li className="profile-leaderboard-row" aria-current={current || undefined}>
      <span className="profile-leaderboard-rank">#{entry.place}</span>
      <span className="profile-leaderboard-name">
        <span>{entry.username}</span>
        {current && <small className="profile-leaderboard-you"> You</small>}
      </span>
      <span className="profile-leaderboard-score">{count} {count === 1 ? 'correct answer' : 'correct answers'}</span>
    </li>
  )
}

export function ProfileLeaderboard({ userId }: { userId: string }) {
  const leaderboard = useQuery({
    queryKey: [...getGetLeaderboardQueryKey(), 'profile', userId],
    queryFn: ({ signal }) => loadProfileLeaderboard(signal),
    meta: { silent: true },
  })
  const { leader, nearby } = leaderboard.data ?? {}

  return (
    <section className="profile-leaderboard" aria-labelledby="profile-leaderboard-title">
      <h2 id="profile-leaderboard-title">Leaderboard</h2>
      {leaderboard.isPending && <PageMessage>Loading leaderboard…</PageMessage>}
      {leaderboard.isError && (
        <PageMessage onRetry={() => void leaderboard.refetch()}>We couldn’t load the leaderboard.</PageMessage>
      )}
      {leader && (
        <ol className="profile-leaderboard-leader" role="list" aria-label="First place">
          <LeaderboardRow entry={leader} />
        </ol>
      )}
      {nearby && nearby.length > 0 && (
        <>
          <hr className="profile-leaderboard-divider" />
          <ol className="profile-leaderboard-list" role="list" aria-label="Players near your rank">
            {nearby.map((entry) => <LeaderboardRow key={entry.user_id} entry={entry} current={entry.user_id === userId} />)}
          </ol>
        </>
      )}
      {leaderboard.isSuccess && !nearby?.length && (
        <PageMessage>You’ll appear on the leaderboard after your first correct answer.</PageMessage>
      )}
    </section>
  )
}
