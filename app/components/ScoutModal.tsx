'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Race, PetStats } from '@/lib/types'
import { getRaceDetail, getPets } from '@/lib/api'
import { rankPets } from '@/lib/scoring'
import { TEMP_LABEL, RARITY_COLORS } from '@/lib/constants'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { clsx } from 'clsx'

interface ScoutModalProps {
  race: Race | null
  pets: PetStats[]
  onClose: () => void
}

export function ScoutModal({ race, pets, onClose }: ScoutModalProps) {
  const [detail, setDetail] = useState<Race | null>(null)
  const [loading, setLoading] = useState(false)
  const [fieldPets, setFieldPets] = useState<PetStats[]>([])

  useEffect(() => {
    if (!race) {
      setDetail(null)
      setFieldPets([])
      return
    }
    setLoading(true)
    getRaceDetail(race.raceId)
      .then((d) => {
        setDetail(d)
        // Fetch competitor pet stats
        if (d.entries.length > 0) {
          getPets(d.entries.map((e) => e.petId))
            .then(setFieldPets)
            .catch(() => setFieldPets([]))
        }
      })
      .catch(() => setDetail(null))
      .finally(() => setLoading(false))
  }, [race?.raceId])

  const ranked = detail && pets.length > 0 ? rankPets(pets, detail) : []
  const tempLabel = detail?.raceTemp ? TEMP_LABEL[detail.raceTemp] : '⛅ Average'

  function payoutEth(bps: number): string {
    if (!detail || detail.pool <= 0) return '–'
    return (detail.pool * bps / 10000).toFixed(4)
  }

  // Competitor analysis
  const avgFieldElo = fieldPets.length > 0
    ? Math.round(fieldPets.reduce((sum, p) => sum + p.elo, 0) / fieldPets.length)
    : null
  const difficultyBadge = avgFieldElo === null ? null
    : avgFieldElo < 1300 ? { label: '🟢 Easy field', cls: 'bg-teal-900/50 text-teal-300 border-teal-700/40' }
    : avgFieldElo <= 1600 ? { label: '🟡 Medium field', cls: 'bg-amber-900/50 text-amber-300 border-amber-700/40' }
    : { label: '🔴 Hard field', cls: 'bg-rose-900/50 text-rose-300 border-rose-700/40' }

  const juicedCount = detail?.entries.filter((e) => e.juiced).length ?? 0

  return (
    <Dialog open={!!race} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="bg-[#0d0d20] border-slate-700 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            🔍 Race Scout
            <span className="text-xs font-mono text-slate-500 font-normal">
              #{race?.raceId}
            </span>
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="space-y-3 py-4">
            <Skeleton className="h-20 w-full bg-slate-800" />
            <Skeleton className="h-20 w-full bg-slate-800" />
            <Skeleton className="h-20 w-full bg-slate-800" />
          </div>
        ) : detail ? (
          <div className="space-y-6 py-2">
            {/* Race overview */}
            <div className="bg-slate-900/60 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap gap-2 text-sm">
                <span className="bg-slate-800 px-2 py-1 rounded-lg">
                  {detail.entryFee > 0 ? `${detail.entryFee.toFixed(4)} ETH entry` : 'Free entry'}
                </span>
                <span className="bg-slate-800 px-2 py-1 rounded-lg">
                  🏁 {detail.petCount}/{detail.fieldSize} horses
                </span>
                <span className="bg-slate-800 px-2 py-1 rounded-lg">{tempLabel}</span>
                {detail.trackLength > 0 && (
                  <span className="bg-slate-800 px-2 py-1 rounded-lg">📏 {detail.trackLength}m</span>
                )}
              </div>

              {/* Payout distribution */}
              {detail.payoutBps.length > 0 && (
                <div>
                  <p className="text-xs text-slate-400 mb-2">🏆 Estimated payouts</p>
                  <div className="flex gap-3">
                    {detail.payoutBps.slice(0, 3).map((bps, i) => (
                      <div key={i} className="bg-slate-800 rounded-lg px-3 py-2 text-center">
                        <p className="text-xs text-slate-400">{['🥇', '🥈', '🥉'][i]} Place</p>
                        <p className="font-bold text-sm text-amber-400">
                          {payoutEth(bps)} ETH
                        </p>
                        <p className="text-xs text-slate-500">{(bps / 100).toFixed(0)}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Competitor analysis */}
            {detail.entries.length > 0 && (
              <div className="bg-slate-900/60 rounded-xl p-4 space-y-2">
                <p className="text-sm font-semibold">⚔️ Field Analysis</p>
                <div className="flex flex-wrap items-center gap-2">
                  {difficultyBadge && (
                    <span className={clsx('text-sm font-medium px-3 py-1 rounded-full border', difficultyBadge.cls)}>
                      {difficultyBadge.label}
                    </span>
                  )}
                  {avgFieldElo !== null && (
                    <span className="text-sm text-slate-400">avg ELO <span className="text-amber-400 font-mono">{avgFieldElo}</span></span>
                  )}
                  {fieldPets.length === 0 && (
                    <span className="text-xs text-slate-500">Loading field data…</span>
                  )}
                </div>
                {juicedCount > 0 && (
                  <p className="text-xs text-amber-400">
                    ⚡ {juicedCount} of {detail.entries.length} entrants are juiced — items may be used in this race.
                  </p>
                )}
              </div>
            )}

            {/* Compatibility picks */}
            {pets.length === 0 ? (
              <div className="text-center py-6 text-slate-400">
                <p>Load your wallet to see compatibility scores 🐴</p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold mb-3">Best picks for this race</p>
                <div className="space-y-2">
                  {ranked.map(({ pet, score }, idx) => (
                    <div
                      key={pet.petId}
                      className={clsx(
                        'bg-slate-900/60 border rounded-xl p-3',
                        idx === 0 ? 'border-amber-500/50 shadow-amber-900/20 shadow-lg' : 'border-slate-800'
                      )}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-lg">
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm">{pet.name}</p>
                            <Badge
                              variant="outline"
                              className={clsx('text-xs px-1.5 py-0 border', RARITY_COLORS[pet.rarity])}
                            >
                              {pet.rarity}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-400">ELO {pet.elo} · {pet.factionName}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">{score.total}</p>
                          <p className="text-xs text-slate-400">/ 100</p>
                        </div>
                      </div>

                      <div className="bg-slate-800 rounded-full h-1.5 mb-2 overflow-hidden">
                        <div
                          className={clsx(
                            'h-full rounded-full transition-all bg-gradient-to-r',
                            score.total >= 70 ? 'from-teal-500 to-teal-400' :
                            score.total >= 40 ? 'from-amber-500 to-amber-400' :
                            'from-slate-600 to-slate-500'
                          )}
                          style={{ width: `${score.total}%` }}
                        />
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {score.reasons.map((r) => (
                          <span
                            key={r.label}
                            className={clsx(
                              'text-xs px-2 py-0.5 rounded-full',
                              r.type === 'positive' ? 'bg-teal-900/50 text-teal-300' :
                              r.type === 'negative' ? 'bg-rose-900/50 text-rose-300' :
                              'bg-slate-800 text-slate-400'
                            )}
                          >
                            {r.emoji} {r.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Current entrants */}
            {detail.entries.length > 0 && (
              <div>
                <p className="text-sm font-semibold mb-2">Current entrants ({detail.entries.length})</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {detail.entries.map((e) => {
                    const fp = fieldPets.find((p) => p.petId === e.petId)
                    return (
                      <div key={e.petId} className="bg-slate-800/50 rounded-lg px-2 py-1.5 text-xs flex justify-between items-center">
                        <span className="font-mono">#{e.petId}</span>
                        <div className="flex items-center gap-1.5">
                          {fp && <span className="text-slate-400 font-mono">{fp.elo}</span>}
                          {e.juiced && <span className="text-amber-400">⚡</span>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <a
              href="https://giglingracing.com"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center bg-gradient-to-r from-purple-600 to-teal-600 hover:from-purple-500 hover:to-teal-500 text-white font-semibold py-3 rounded-xl transition-all"
            >
              🏁 Enter Race on Giglingracing.com
            </a>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400">
            <p>Failed to load race details.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
