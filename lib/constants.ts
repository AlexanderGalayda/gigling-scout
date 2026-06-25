import type { FactionId, Rarity, RaceTemp } from './types'

export const FACTION_NAMES: Record<FactionId, string> = {
  0: 'None',
  1: 'Crusader',
  2: 'Overseer',
  3: 'Athena',
  4: 'Archon',
  5: 'Foxglove',
  6: 'Summoner',
  7: 'Chobo',
  8: 'Gigus',
}

export const RARITY_COLORS: Record<Rarity, string> = {
  Uncommon: 'bg-slate-500/30 text-slate-300 border-slate-500',
  Rare: 'bg-blue-500/30 text-blue-300 border-blue-500',
  Epic: 'bg-violet-500/30 text-violet-300 border-violet-500',
  Legendary: 'bg-amber-500/30 text-amber-300 border-amber-500',
  Relic: 'bg-rose-500/30 text-rose-300 border-rose-500',
  Giga: 'bg-yellow-400/30 text-yellow-200 border-yellow-400',
}

export const TEMP_LABEL: Record<NonNullable<RaceTemp>, string> = {
  hot: '🔥 Hot',
  cold: '❄️ Cold',
  rainy: '🌧️ Rainy',
  snowing: '❄️ Snowing',
  average: '⛅ Average',
}
