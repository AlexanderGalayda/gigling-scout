import type {
  PetStats,
  Race,
  RaceDetail,
  RaceHistoryEntry,
  LeaderboardEntry,
  GlobalStats,
  FactionId,
  Rarity,
  RacePhase,
  RaceTemp,
  StatRange,
} from './types'

const BASE = 'https://gigaverse.io/api/racing'

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { next: { revalidate: 30 } })
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`)
  return res.json() as Promise<T>
}

export function weiToEth(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0
  const n = Number(value)
  if (isNaN(n) || n === 0) return 0
  return n >= 1e9 ? n / 1e18 : n
}

function rarityNumToName(n: number): Rarity {
  const map: Record<number, Rarity> = {
    1: 'Uncommon', 2: 'Rare', 3: 'Epic', 4: 'Legendary', 5: 'Relic', 6: 'Giga',
  }
  return map[n] ?? 'Uncommon'
}

function makeStatRange(range: { min: number; max: number } | null | undefined, reveals: number): StatRange | null {
  if (!range) return null
  return { min: range.min, max: range.max, revealed: reveals > 0 }
}

// --- Raw API shapes ---

interface RawRaceEntry {
  petId: number
  ownerAddress: string
  juiced?: boolean
}

interface RawRace {
  raceId: number
  phase: number
  phaseName?: string
  fieldSize: number
  trackLength: number
  petCount: number
  entryFee: string
  pool: string
  creator: string
  isPrivate: boolean
  payoutBps: number[]
  raceTemp: string | null
  entries: RawRaceEntry[]
  finalRanking?: number[] | null
  createdAt?: number
}

interface RawPet {
  id: number
  ownerAddress?: string
  name: string
  imgUrl: string
  rarity: number
  rarityName: string
  faction: number
  factionName: string
  racePublic: {
    id: number
    racesRun: number
    maxRaces: number
    elo?: number
    wins?: number
    revealsPerStat?: { start: number; speed: number; stamina: number; finish: number }
    startRange?: { min: number; max: number }
    speedRange?: { min: number; max: number }
    staminaRange?: { min: number; max: number }
    finishRange?: { min: number; max: number }
    traits?: Array<{ id: string; name: string; tier: number | null }>
  }
}

interface RawLeaderboardEntry {
  rank: number
  petId: number
  elo: number
  racesRun: number
  wins: number
  rarity: number
  faction: number
  racePublic?: {
    startRange?: { min: number; max: number }
    speedRange?: { min: number; max: number }
    staminaRange?: { min: number; max: number }
    finishRange?: { min: number; max: number }
    revealsPerStat?: { start: number; speed: number; stamina: number; finish: number }
  }
}

interface RawGlobalStats {
  totalRacesCreated?: number
  racesByPhase?: Record<string, number>
  totalEntries?: number
  uniqueRacers?: number
  totalEntryFeeVolumeWei?: string
}

// --- Normalizers ---

function normalizeRace(raw: RawRace): Race {
  return {
    raceId: String(raw.raceId),
    phase: (raw.phase ?? 0) as RacePhase,
    phaseName: raw.phaseName ?? '',
    entryFee: weiToEth(raw.entryFee),
    pool: weiToEth(raw.pool),
    fieldSize: raw.fieldSize ?? 8,
    petCount: raw.petCount ?? 0,
    trackLength: raw.trackLength ?? 0,
    raceTemp: (raw.raceTemp?.toLowerCase() ?? null) as RaceTemp,
    isPrivate: raw.isPrivate ?? false,
    payoutBps: raw.payoutBps ?? [],
    creator: raw.creator ?? '',
    entries: (raw.entries ?? []).map((e) => ({
      petId: e.petId,
      ownerAddress: e.ownerAddress,
      juiced: e.juiced ?? false,
    })),
  }
}

function normalizePet(raw: RawPet): PetStats {
  const rp = raw.racePublic ?? { id: raw.id, racesRun: 0, maxRaces: 0 }
  const rev = rp.revealsPerStat ?? { start: 0, speed: 0, stamina: 0, finish: 0 }
  return {
    petId: raw.id,
    name: raw.name,
    ownerAddress: raw.ownerAddress ?? '',
    imageUrl: raw.imgUrl ?? '',
    rarity: rarityNumToName(raw.rarity),
    rarityNum: raw.rarity ?? 1,
    faction: (raw.faction ?? 0) as FactionId,
    factionName: raw.factionName ?? '',
    elo: rp.elo ?? 1000,
    wins: rp.wins ?? 0,
    racesRun: rp.racesRun ?? 0,
    maxRaces: rp.maxRaces ?? 0,
    racesRemaining: (rp.maxRaces ?? 0) - (rp.racesRun ?? 0),
    start: makeStatRange(rp.startRange, rev.start),
    speed: makeStatRange(rp.speedRange, rev.speed),
    stamina: makeStatRange(rp.staminaRange, rev.stamina),
    finish: makeStatRange(rp.finishRange, rev.finish),
    traits: (rp.traits ?? []).map((t) => t.id),
  }
}

// --- Public API ---

export async function getOpenRaces(limit = 50): Promise<Race[]> {
  const data = await apiFetch<{ success: boolean; races?: RawRace[] }>(`/races?limit=${limit}`)
  const races = data.races ?? []
  return races.map(normalizeRace).filter((r) => r.phase === 1)
}

export async function getRaceDetail(raceId: string): Promise<RaceDetail> {
  const data = await apiFetch<{ success: boolean } & RawRace>(`/race/${raceId}`)
  return normalizeRace(data)
}

export async function getPets(petIds: number[]): Promise<PetStats[]> {
  if (petIds.length === 0) return []
  const data = await apiFetch<{ success: boolean; pets?: RawPet[] }>(
    `/pets?ids=${petIds.join(',')}`
  )
  return (data.pets ?? []).map(normalizePet)
}

export async function getRaceHistory(address: string, limit = 50): Promise<RaceHistoryEntry[]> {
  const data = await apiFetch<{ success: boolean; races?: RawRace[] }>(
    `/races/${address}?limit=${limit}`
  )
  return (data.races ?? []).map((r) => {
    const myPetIds = (r.entries ?? [])
      .filter((e) => e.ownerAddress?.toLowerCase() === address.toLowerCase())
      .map((e) => e.petId)

    let rank: number | null = null
    if (r.finalRanking && r.finalRanking.length > 0 && myPetIds.length > 0) {
      const placements = myPetIds
        .map((id) => r.finalRanking!.indexOf(id))
        .filter((i) => i !== -1)
        .map((i) => i + 1)
      if (placements.length > 0) rank = Math.min(...placements)
    }

    return {
      raceId: r.raceId,
      phase: r.phase,
      rank,
      myPetIds,
      raceTemp: (r.raceTemp?.toLowerCase() ?? null) as RaceTemp,
      trackLength: r.trackLength ?? 0,
      fieldSize: r.fieldSize ?? 0,
      entryFeeEth: weiToEth(r.entryFee),
      createdAt: r.createdAt ?? 0,
    }
  })
}

export async function getLeaderboard(limit = 20): Promise<LeaderboardEntry[]> {
  const data = await apiFetch<{ success: boolean; entries?: RawLeaderboardEntry[] }>(
    `/leaderboard/elo?limit=${limit}`
  )
  return (data.entries ?? []).map((e) => {
    const rev = e.racePublic?.revealsPerStat ?? { start: 0, speed: 0, stamina: 0, finish: 0 }
    return {
      rank: e.rank,
      petId: e.petId,
      elo: e.elo,
      racesRun: e.racesRun,
      wins: e.wins,
      rarity: rarityNumToName(e.rarity),
      rarityNum: e.rarity,
      faction: (e.faction ?? 0) as FactionId,
      start: makeStatRange(e.racePublic?.startRange, rev.start),
      speed: makeStatRange(e.racePublic?.speedRange, rev.speed),
      stamina: makeStatRange(e.racePublic?.staminaRange, rev.stamina),
      finish: makeStatRange(e.racePublic?.finishRange, rev.finish),
    }
  })
}

export async function getGlobalStats(): Promise<GlobalStats> {
  const data = await apiFetch<{ success: boolean; data?: RawGlobalStats }>('/stats')
  const s = data.data ?? {}
  const volumeEth = weiToEth(s.totalEntryFeeVolumeWei)
  return {
    totalRacesCreated: s.totalRacesCreated ?? 0,
    openRaces: s.racesByPhase?.['1'] ?? 0,
    totalEntries: s.totalEntries ?? 0,
    uniqueRacers: s.uniqueRacers ?? 0,
    totalEntryFeeVolumeEth: volumeEth,
    jackpotEth: volumeEth * 250 / 10000, // 2.5% jackpotBps
  }
}
