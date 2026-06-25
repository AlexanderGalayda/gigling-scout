'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { StatBar } from './StatBar'
import type { PetStats, RaceHistoryEntry } from '@/lib/types'
import { RARITY_COLORS, TEMP_LABEL } from '@/lib/constants'
import { computePetAnalytics } from '@/lib/analytics'
import { clsx } from 'clsx'

interface PetCardProps {
  pet: PetStats
  raceHistory?: RaceHistoryEntry[]
}

export function PetCard({ pet, raceHistory = [] }: PetCardProps) {
  const progress = pet.maxRaces > 0 ? (pet.racesRemaining / pet.maxRaces) * 100 : 100
  const progressColor =
    progress > 50 ? 'from-teal-500 to-teal-400' :
    progress > 20 ? 'from-amber-500 to-amber-400' :
    'from-rose-500 to-rose-400'

  const analytics = raceHistory.length > 0 ? computePetAnalytics(pet.petId, raceHistory) : null

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex gap-3 hover:border-purple-700/50 hover:shadow-lg hover:shadow-purple-900/20 transition-all">
      {/* Image */}
      <div className="shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-slate-800 flex items-center justify-center">
        {pet.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-3xl">🐴</span>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div>
            <p className="font-semibold text-sm truncate">{pet.name}</p>
            <p className="text-xs text-slate-400">ELO {pet.elo} · {pet.wins}W</p>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <Badge
              variant="outline"
              className={clsx('text-xs px-1.5 py-0 border', RARITY_COLORS[pet.rarity])}
            >
              {pet.rarity}
            </Badge>
            <span className="text-xs text-slate-400">{pet.factionName}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-0.5 mb-2">
          <StatBar label="Start" stat={pet.start} />
          <StatBar label="Speed" stat={pet.speed} />
          <StatBar label="Stamina" stat={pet.stamina} />
          <StatBar label="Finish" stat={pet.finish} />
        </div>

        {/* Win rate analytics */}
        {analytics && analytics.settledRaces > 0 && (
          <div className="mb-2 space-y-1">
            <div className="flex flex-wrap gap-1">
              {analytics.weatherRecords.map((wr) => (
                <span key={wr.weather} className="text-xs bg-slate-800/80 px-1.5 py-0.5 rounded-full text-slate-300">
                  {TEMP_LABEL[wr.weather].split(' ')[0]} {wr.wins}/{wr.total}W
                </span>
              ))}
            </div>
            {analytics.bestDistance && (
              <p className="text-xs text-teal-400">
                📏 Best at {analytics.bestDistance.distance}m ({Math.round(analytics.bestDistance.top3 / analytics.bestDistance.total * 100)}% top 3)
              </p>
            )}
          </div>
        )}

        {/* Traits + races remaining */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {pet.traits.slice(0, 2).map((t) => (
              <span key={t} className="text-xs bg-slate-800 px-1.5 py-0.5 rounded-full text-slate-400">
                {t}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-16 bg-slate-800 rounded-full h-1 overflow-hidden">
              <div
                className={clsx('h-full bg-gradient-to-r rounded-full transition-all', progressColor)}
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-slate-400 whitespace-nowrap">
              {pet.racesRemaining}/{pet.maxRaces}
            </span>
          </div>
        </div>

        <div className="mt-1.5">
          <Link
            href={`/pet/${pet.petId}`}
            className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
          >
            View Profile →
          </Link>
        </div>
      </div>
    </div>
  )
}
