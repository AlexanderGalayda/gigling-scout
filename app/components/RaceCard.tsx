'use client'

import type { Race } from '@/lib/types'
import { TEMP_LABEL } from '@/lib/constants'
import { Button } from '@/components/ui/button'

interface RaceCardProps {
  race: Race
  onScout: (race: Race) => void
}

export function RaceCard({ race, onScout }: RaceCardProps) {
  const fillPct = (race.petCount / race.fieldSize) * 100
  const tempLabel = race.raceTemp ? TEMP_LABEL[race.raceTemp] : '⛅ Average'

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 hover:border-teal-700/50 hover:shadow-lg hover:shadow-teal-900/20 transition-all">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="text-xs text-slate-500 font-mono">#{String(race.raceId)}</p>
          <p className="font-semibold text-sm mt-0.5">
            {race.entryFee > 0 ? `${race.entryFee.toFixed(4)} ETH` : 'Free'} entry
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => onScout(race)}
          className="bg-purple-600 hover:bg-purple-500 text-white text-xs h-7 px-3"
        >
          🔍 Scout
        </Button>
      </div>

      {/* Slots */}
      <div className="mb-2">
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>🏁 {race.petCount}/{race.fieldSize} horses</span>
          <span>Pool: {race.pool > 0 ? `${race.pool.toFixed(4)} ETH` : 'TBD'}</span>
        </div>
        <div className="bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-teal-400 rounded-full transition-all"
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      {/* Chips */}
      <div className="flex flex-wrap gap-1.5 text-xs">
        <span className="bg-slate-800 px-2 py-0.5 rounded-full">{tempLabel}</span>
        {race.trackLength > 0 && (
          <span className="bg-slate-800 px-2 py-0.5 rounded-full">📏 {race.trackLength}m</span>
        )}
        {race.isPrivate && (
          <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">🔒 Private</span>
        )}
        {race.payoutBps.length > 0 && (
          <span className="bg-teal-900/50 text-teal-300 px-2 py-0.5 rounded-full border border-teal-700/40">
            🏆 {(race.payoutBps[0] / 100).toFixed(0)}% 1st
          </span>
        )}
      </div>
    </div>
  )
}
