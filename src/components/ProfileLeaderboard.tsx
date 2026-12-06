import { useQuery } from '@tanstack/react-query'
import { getGetLeaderboardQueryKey, getLeaderboard, type LeaderboardEntry } from '../api/generated'
import { PageMessage } from './PageMessage'

const PAGE_SIZE = 100
const TOP_COUNT = 10
const SPLIT_TOP_COUNT = 5
const NEIGHBOR_COUNT = 2

async function loadProfileLeaderboard(hasCompletedEvent: boolean, signal: AbortSignal) {
  const getPage = (offset: number, limit = PAGE_SIZE) => getLeaderboard({ limit, offset }, undefined, signal)
  const firstPage = await getPage(0)
  const top = firstPage.items.slice(0, TOP_COUNT)
  const player = firstPage.current_user

  if (!player || !hasCompletedEvent || top.some((entry) => entry.user_id === player.user_id)) {
    return { top, nearby: [], player }
  }

  // Shared ranks can put a player farther down the list than their rank suggests.
  // Start early enough to include both preceding rows even when every rank is unique.
  const earliestOffset = player.place - 1 - NEIGHBOR_COUNT
  const leaders = top.slice(0, SPLIT_TOP_COUNT)
  let offset = earliestOffset >= PAGE_SIZE ? earliestOffset : 0
  let entries = offset === 0 ? firstPage.items : (await getPage(offset)).items
  let previous: LeaderboardEntry[] = []

  while (entries.length > 0) {
    const playerIndex = entries.findIndex((entry) => entry.user_id === player.user_id)
    if (playerIndex >= 0) {
      const before = [...previous, ...entries.slice(0, playerIndex)].slice(-NEIGHBOR_COUNT)
      const after = entries.slice(playerIndex + 1, playerIndex + 1 + NEIGHBOR_COUNT)

      if (after.length < NEIGHBOR_COUNT && entries.length === PAGE_SIZE) {
        const nextPage = await getPage(offset + entries.length, NEIGHBOR_COUNT - after.length)
        after.push(...nextPage.items)
      }

      return { top: leaders, nearby: [...before, entries[playerIndex], ...after], player }
    }

    if (entries.length < PAGE_SIZE) break
    previous = entries.slice(-NEIGHBOR_COUNT)
    offset += entries.length
    entries = (await getPage(offset)).items
  }

  return { top: leaders, nearby: [player], player }
}

function LeaderboardRow({ entry, current, leader }: { entry: LeaderboardEntry; current: boolean; leader?: boolean }) {
  const count = entry.correct_answers_count

  return (
    <li
      className={leader ? 'profile-leaderboard-row profile-leaderboard-leader' : 'profile-leaderboard-row'}
      aria-current={current || undefined}
    >
      <span className="profile-leaderboard-rank">#{entry.place}</span>
      <span className="profile-leaderboard-name">
        <span>{entry.username}</span>
        {current && <small className="profile-leaderboard-you"> You</small>}
      </span>
      <span className="profile-leaderboard-score">{count} {count === 1 ? 'correct answer' : 'correct answers'}</span>
    </li>
  )
}

export function ProfileLeaderboard({ userId, hasCompletedEvent }: { userId: string; hasCompletedEvent?: boolean }) {
  const leaderboard = useQuery({
    queryKey: [...getGetLeaderboardQueryKey(), 'profile', userId, hasCompletedEvent],
    queryFn: ({ signal }) => loadProfileLeaderboard(hasCompletedEvent === true, signal),
    enabled: hasCompletedEvent !== undefined,
    meta: { silent: true },
  })
  const { top, nearby, player } = leaderboard.data ?? {}

  return (
    <section className="profile-leaderboard" aria-labelledby="profile-leaderboard-title">
      <h2 id="profile-leaderboard-title">Leaderboard</h2>
      {leaderboard.isPending && <PageMessage>Loading leaderboard…</PageMessage>}
      {leaderboard.isError && (
        <PageMessage onRetry={() => void leaderboard.refetch()}>We couldn’t load the leaderboard.</PageMessage>
      )}
      {top && top.length > 0 && (
        <ol className="profile-leaderboard-list" role="list" aria-label="Top players">
          {top.map((entry, index) => (
            <LeaderboardRow key={entry.user_id} entry={entry} current={entry.user_id === userId} leader={index === 0} />
          ))}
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
      {leaderboard.isSuccess && !player && (
        <PageMessage>You’ll appear on the leaderboard after your first correct answer.</PageMessage>
      )}
    </section>
  )
}
