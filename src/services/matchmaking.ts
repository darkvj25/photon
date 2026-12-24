import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
  type DocumentReference,
  type Unsubscribe,
} from 'firebase/firestore'
import { auth, db } from './firebase'

export type OnlineMatchMode = 'teamDeathmatch' | 'freeForAll'
export type OnlineTeam = 'alpha' | 'bravo' | 'free'

export type OnlineMatchPlayer = {
  uid: string
  displayName: string
  team: OnlineTeam
}

export type OnlineMatchSession = {
  id: string
  mode: OnlineMatchMode
  players: OnlineMatchPlayer[]
  startedAt: number
  durationSeconds: number
}

type QueueCandidate = {
  uid: string
  ref: DocumentReference<DocumentData>
}

function isMatchMode(value: unknown): value is OnlineMatchMode {
  return value === 'teamDeathmatch' || value === 'freeForAll'
}

function readOnlineMatch(id: string, data: DocumentData): OnlineMatchSession | null {
  if (!isMatchMode(data.mode) || !(data.createdAt instanceof Timestamp) || !Array.isArray(data.players)) return null
  const players = data.players.flatMap((entry: unknown): OnlineMatchPlayer[] => {
    if (typeof entry !== 'object' || entry === null) return []
    const candidate = entry as Partial<OnlineMatchPlayer>
    if (typeof candidate.uid !== 'string' || typeof candidate.displayName !== 'string') return []
    if (candidate.team !== 'alpha' && candidate.team !== 'bravo' && candidate.team !== 'free') return []
    return [{ uid: candidate.uid, displayName: candidate.displayName, team: candidate.team }]
  })
  if (players.length < 2 || players.length > 4) return null

  return {
    id,
    mode: data.mode,
    players,
    startedAt: data.createdAt.toMillis(),
    durationSeconds: typeof data.durationSeconds === 'number' ? data.durationSeconds : 180,
  }
}

export function watchMatchmaking(
  mode: OnlineMatchMode,
  displayName: string,
  onWaitingCount: (count: number) => void,
  onMatchFound: (match: OnlineMatchSession) => void,
  onError: (error: unknown) => void,
): () => void {
  const firestore = db
  const user = auth?.currentUser
  if (!firestore || !user) {
    onError(new Error(!user ? 'Sign in to use online matchmaking.' : 'Firebase Firestore is not configured.'))
    return () => undefined
  }

  const queueRef = doc(firestore, 'matchQueue', user.uid)
  let cancelled = false
  let matching = false
  let matchDelivered = false
  let queueCreated = false
  let heartbeat: number | undefined
  let unsubscribeQueue: Unsubscribe | undefined
  let unsubscribeCandidates: Unsubscribe | undefined
  let unsubscribeMatch: Unsubscribe | undefined

  const fail = (error: unknown) => {
    if (!cancelled) onError(error)
  }

  const attachMatch = (matchId: string) => {
    if (unsubscribeMatch || cancelled) return
    unsubscribeMatch = onSnapshot(doc(firestore, 'matches', matchId), snapshot => {
      if (cancelled || matchDelivered) return
      if (!snapshot.exists()) {
        fail(new Error('The match room could not be found. Please search again.'))
        return
      }
      const matchData = snapshot.data()
      if (!(matchData.createdAt instanceof Timestamp)) return
      const match = readOnlineMatch(snapshot.id, matchData)
      if (!match) {
        fail(new Error('The match room data is invalid. Please search again.'))
        return
      }
      matchDelivered = true
      onMatchFound(match)
    }, fail)
  }

  const tryCreateMatch = async (candidates: QueueCandidate[]) => {
    if (matching || cancelled || candidates.length < 2) return
    const groupSize = candidates.length >= 4 ? 4 : 2
    const selected = candidates.slice(0, groupSize)
    const matchRef = doc(collection(firestore, 'matches'))
    matching = true
    try {
      await runTransaction(firestore, async transaction => {
        const queueSnapshots = await Promise.all(selected.map(candidate => transaction.get(candidate.ref)))
        if (queueSnapshots.some(snapshot => !snapshot.exists() || snapshot.data().status !== 'waiting' || snapshot.data().mode !== mode)) return

        const players: OnlineMatchPlayer[] = queueSnapshots.map((snapshot, index) => {
          const data = snapshot.data() ?? {}
          return {
            uid: selected[index].uid,
            displayName: typeof data.displayName === 'string' && data.displayName.trim() ? data.displayName.trim().slice(0, 32) : 'Operator',
            team: mode === 'teamDeathmatch' ? (index % 2 === 0 ? 'alpha' : 'bravo') : 'free',
          }
        })
        const playerIds = players.map(player => player.uid)

        transaction.set(matchRef, {
          mode,
          status: 'active',
          playerIds,
          players,
          createdAt: serverTimestamp(),
          durationSeconds: 180,
        })
        for (const candidate of selected) {
          transaction.update(candidate.ref, {
            status: 'matched',
            matchId: matchRef.id,
            matchedAt: serverTimestamp(),
          })
        }
      })
    } catch (error) {
      fail(error)
    } finally {
      matching = false
    }
  }

  const start = async () => {
    try {
      const previous = await getDoc(queueRef)
      if (cancelled) return
      if (previous.exists()) await deleteDoc(queueRef)
      if (cancelled) return
      await setDoc(queueRef, {
        uid: user.uid,
        displayName: displayName.trim().slice(0, 32) || user.displayName || 'Operator',
        mode,
        status: 'waiting',
        matchId: null,
        queuedAt: serverTimestamp(),
        lastSeen: serverTimestamp(),
      })
      queueCreated = true
      if (cancelled) {
        await deleteDoc(queueRef).catch(() => undefined)
        return
      }

      unsubscribeQueue = onSnapshot(queueRef, snapshot => {
        if (cancelled) return
        if (!snapshot.exists()) {
          fail(new Error('Your matchmaking request expired. Please search again.'))
          return
        }
        const data = snapshot.data()
        if (data.status === 'matched' && typeof data.matchId === 'string') attachMatch(data.matchId)
      }, fail)

      const freshnessCutoff = Timestamp.fromMillis(Date.now() - 45_000)
      const candidateQuery = query(
        collection(firestore, 'matchQueue'),
        where('mode', '==', mode),
        where('status', '==', 'waiting'),
        where('lastSeen', '>=', freshnessCutoff),
        orderBy('lastSeen', 'asc'),
        limit(12),
      )
      unsubscribeCandidates = onSnapshot(candidateQuery, snapshot => {
        if (cancelled) return
        const now = Date.now()
        const candidates: QueueCandidate[] = snapshot.docs.flatMap(candidateDoc => {
          const data = candidateDoc.data()
          const lastSeen = data.lastSeen
          if (!(lastSeen instanceof Timestamp) || now - lastSeen.toMillis() > 45_000) return []
          return [{ uid: candidateDoc.id, ref: candidateDoc.ref }]
        })
        onWaitingCount(candidates.length)
        void tryCreateMatch(candidates)
      }, fail)

      heartbeat = window.setInterval(() => {
        void updateDoc(queueRef, { lastSeen: serverTimestamp() }).catch(fail)
      }, 10_000)
    } catch (error) {
      fail(error)
    }
  }

  void start()

  return () => {
    cancelled = true
    if (heartbeat !== undefined) window.clearInterval(heartbeat)
    unsubscribeQueue?.()
    unsubscribeCandidates?.()
    unsubscribeMatch?.()
    if (queueCreated) void deleteDoc(queueRef).catch(() => undefined)
  }
}

export function watchMatchScores(
  matchId: string,
  onScores: (scores: Record<string, number>) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  if (!db) {
    onError(new Error('Firebase Firestore is not configured.'))
    return () => undefined
  }

  return onSnapshot(collection(db, 'matches', matchId, 'scores'), snapshot => {
    const scores: Record<string, number> = {}
    for (const scoreDoc of snapshot.docs) {
      const hits = scoreDoc.data().hits
      scores[scoreDoc.id] = typeof hits === 'number' && Number.isFinite(hits) ? Math.max(0, Math.floor(hits)) : 0
    }
    onScores(scores)
  }, onError)
}

export async function publishMatchScore(matchId: string, uid: string, hits: number) {
  if (!db) throw new Error('Firebase Firestore is not configured.')
  await setDoc(doc(db, 'matches', matchId, 'scores', uid), {
    hits: Math.max(0, Math.floor(hits)),
    updatedAt: serverTimestamp(),
  }, { merge: true })
}
