export type Rarity = 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Relic' | 'Giga'
export type RaceTemp = 'hot' | 'cold' | 'rainy' | 'snowing' | 'average' | null
export type RacePhase = 0 | 1 | 2 | 3 | 4
export type FactionId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export interface StatRange {
  min: number
  max: number
  revealed: boolean
}

export interface PetStats {
  petId: number
  name: string
  ownerAddress: string
  rarity: Rarity
  rarityNum: number
  faction: FactionId
  factionName: string
  elo: number
  wins: number
  racesRun: number
  maxRaces: number
  racesRemaining: number
  start: StatRange | null
  speed: StatRange | null
  stamina: StatRange | null
  finish: StatRange | null
  traits: string[]
  imageUrl: string
}

export interface RaceEntrant {
  petId: number
  ownerAddress: string
  juiced: boolean
}

export interface Race {
  raceId: string
  phase: RacePhase
  phaseName: string
  entryFee: number
  pool: number
  fieldSize: number
  petCount: number
  trackLength: number
  raceTemp: RaceTemp
  isPrivate: boolean
  payoutBps: number[]
  creator: string
  entries: RaceEntrant[]
}

export interface RaceDetail extends Race {}

export interface RaceHistoryEntry {
  raceId: number
  phase: number
  rank: number | null       // 1-indexed finish position (null if race not settled)
  myPetIds: number[]
  raceTemp: RaceTemp
  trackLength: number
  fieldSize: number
  entryFeeEth: number
  createdAt: number         // unix timestamp seconds
}

export interface LeaderboardEntry {
  rank: number
  petId: number
  elo: number
  racesRun: number
  wins: number
  rarity: Rarity
  rarityNum: number
  faction: FactionId
  start: StatRange | null
  speed: StatRange | null
  stamina: StatRange | null
  finish: StatRange | null
}

export interface GlobalStats {
  totalRacesCreated: number
  openRaces: number
  totalEntries: number
  uniqueRacers: number
  totalEntryFeeVolumeEth: number
  jackpotEth: number
}

export interface CompatibilityScore {
  petId: number
  total: number
  reasons: CompatibilityReason[]
}

export interface CompatibilityReason {
  label: string
  emoji: string
  delta: number
  type: 'positive' | 'negative' | 'neutral'
}

export interface WeatherRecord {
  weather: NonNullable<RaceTemp>
  wins: number
  top3: number
  total: number
}

export interface DistanceRecord {
  distance: number
  top3: number
  total: number
}

export interface PetAnalytics {
  weatherRecords: WeatherRecord[]
  bestDistance: DistanceRecord | null
  settledRaces: number
}
