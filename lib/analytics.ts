import type { RaceHistoryEntry, PetAnalytics, WeatherRecord, RaceTemp } from './types'

export function computePetAnalytics(petId: number, history: RaceHistoryEntry[]): PetAnalytics {
  const petRaces = history.filter(
    (h) => h.myPetIds.includes(petId) && h.rank !== null && h.phase === 3
  )

  const weatherMap = new Map<string, { wins: number; top3: number; total: number }>()
  const distMap = new Map<number, { top3: number; total: number }>()

  for (const race of petRaces) {
    const w = race.raceTemp ?? 'average'
    const prev = weatherMap.get(w) ?? { wins: 0, top3: 0, total: 0 }
    weatherMap.set(w, {
      wins: prev.wins + (race.rank === 1 ? 1 : 0),
      top3: prev.top3 + (race.rank! <= 3 ? 1 : 0),
      total: prev.total + 1,
    })

    if (race.trackLength > 0) {
      const pd = distMap.get(race.trackLength) ?? { top3: 0, total: 0 }
      distMap.set(race.trackLength, {
        top3: pd.top3 + (race.rank! <= 3 ? 1 : 0),
        total: pd.total + 1,
      })
    }
  }

  const weatherRecords: WeatherRecord[] = Array.from(weatherMap.entries()).map(([w, v]) => ({
    weather: w as NonNullable<RaceTemp>,
    ...v,
  }))

  // Best distance: highest top3 rate with at least 2 races
  let bestDistance = null
  let bestRate = -1
  for (const [dist, v] of distMap.entries()) {
    if (v.total < 2) continue
    const rate = v.top3 / v.total
    if (rate > bestRate) {
      bestRate = rate
      bestDistance = { distance: dist, top3: v.top3, total: v.total }
    }
  }

  return { weatherRecords, bestDistance, settledRaces: petRaces.length }
}
