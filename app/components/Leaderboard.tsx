'use client'

import useSWR from 'swr'
import { getLeaderboard } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { FACTION_NAMES, RARITY_COLORS } from '@/lib/constants'
import { clsx } from 'clsx'

export function Leaderboard() {
  const { data, isLoading, error } = useSWR('leaderboard', getLeaderboard, {
    refreshInterval: 60000,
  })

  if (error) return (
    <div className="text-center py-8 text-slate-400">Failed to load leaderboard.</div>
  )

  return (
    <div>
      <h2 className="font-bold text-lg mb-4">🏆 ELO Leaderboard</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-400 text-xs border-b border-slate-800">
              <th className="text-left pb-2 w-8">#</th>
              <th className="text-left pb-2">Pet ID</th>
              <th className="text-left pb-2">Rarity</th>
              <th className="text-left pb-2">Faction</th>
              <th className="text-right pb-2">ELO</th>
              <th className="text-right pb-2">Races</th>
              <th className="text-right pb-2">Win%</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {isLoading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="py-2">
                      <Skeleton className="h-8 w-full bg-slate-800" />
                    </td>
                  </tr>
                ))
              : data?.map((entry) => {
                  const winRate = entry.racesRun > 0
                    ? ((entry.wins / entry.racesRun) * 100).toFixed(1)
                    : '–'
                  return (
                    <tr key={entry.petId} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-2 text-slate-500">{entry.rank}</td>
                      <td className="py-2 font-mono text-slate-300">#{entry.petId}</td>
                      <td className="py-2">
                        <Badge
                          variant="outline"
                          className={clsx('text-xs px-1.5 py-0 border', RARITY_COLORS[entry.rarity])}
                        >
                          {entry.rarity}
                        </Badge>
                      </td>
                      <td className="py-2 text-slate-400 text-xs">{FACTION_NAMES[entry.faction]}</td>
                      <td className="py-2 text-right font-mono text-amber-400">{entry.elo}</td>
                      <td className="py-2 text-right text-slate-400">{entry.racesRun}</td>
                      <td className="py-2 text-right text-slate-400">{winRate}{winRate !== '–' ? '%' : ''}</td>
                    </tr>
                  )
                })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
