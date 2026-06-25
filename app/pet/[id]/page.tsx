import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { StatBar } from '@/app/components/StatBar'
import type { RaceHistoryEntry } from '@/lib/types'
import { getPets, getRaceHistory } from '@/lib/api'
import { RARITY_COLORS, TEMP_LABEL } from '@/lib/constants'
import { computePetAnalytics } from '@/lib/analytics'
import { clsx } from 'clsx'
import { ShareButton } from './ShareButton'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function PetProfilePage({ params }: PageProps) {
  const { id } = await params
  const petId = Number(id)

  if (isNaN(petId)) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white flex items-center justify-center">
        <p className="text-slate-400">Invalid pet ID.</p>
      </div>
    )
  }

  let pet = null
  let history: RaceHistoryEntry[] = []
  try {
    const pets = await getPets([petId])
    pet = pets[0] ?? null
    if (pet?.ownerAddress) {
      history = await getRaceHistory(pet.ownerAddress, 50)
    }
  } catch {
    // show error below
  }

  if (!pet) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white flex items-center justify-center">
        <p className="text-slate-400">Pet #{petId} not found.</p>
      </div>
    )
  }

  const analytics = history.length > 0 ? computePetAnalytics(petId, history) : null
  const petRaces = history
    .filter((h) => h.myPetIds.includes(petId) && h.phase === 3)
    .slice(0, 10)

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      <header className="border-b border-slate-800 bg-[#0d0d1f]/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" className="text-purple-400 hover:text-purple-300 text-sm transition-colors">
            ← Gigling Scout
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-slate-400 text-sm font-mono">Pet #{petId}</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Hero */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex gap-6 items-start">
          <div className="shrink-0 w-24 h-24 rounded-xl overflow-hidden bg-slate-800 flex items-center justify-center">
            {pet.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-5xl">🐴</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold">{pet.name}</h1>
              <Badge variant="outline" className={clsx('border', RARITY_COLORS[pet.rarity])}>
                {pet.rarity}
              </Badge>
            </div>
            <p className="text-slate-400 mb-3">{pet.factionName} · {pet.racesRun} races run</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <div>
                <span className="text-slate-500">ELO</span>
                <span className="ml-2 font-bold text-amber-400 text-lg">{pet.elo}</span>
              </div>
              <div>
                <span className="text-slate-500">Wins</span>
                <span className="ml-2 font-bold text-teal-400">{pet.wins}</span>
              </div>
              <div>
                <span className="text-slate-500">Win rate</span>
                <span className="ml-2 font-bold">
                  {pet.racesRun > 0 ? `${((pet.wins / pet.racesRun) * 100).toFixed(1)}%` : '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Races left</span>
                <span className="ml-2 font-bold">{pet.racesRemaining}/{pet.maxRaces}</span>
              </div>
            </div>
          </div>
          <ShareButton petId={petId} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Stats */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-2">
            <h2 className="font-semibold text-slate-200 mb-3">📊 Stats</h2>
            <StatBar label="Start" stat={pet.start} />
            <StatBar label="Speed" stat={pet.speed} />
            <StatBar label="Stamina" stat={pet.stamina} />
            <StatBar label="Finish" stat={pet.finish} />
            {pet.traits.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-1.5">
                {pet.traits.map((t) => (
                  <span key={t} className="text-xs bg-slate-800 px-2 py-1 rounded-full text-slate-300">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Analytics */}
          {analytics && analytics.settledRaces > 0 && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="font-semibold text-slate-200">📈 Win Rate by Weather</h2>
              <div className="space-y-2">
                {analytics.weatherRecords.map((wr) => (
                  <div key={wr.weather} className="flex items-center gap-2">
                    <span className="text-sm w-28">{TEMP_LABEL[wr.weather]}</span>
                    <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-teal-400 rounded-full"
                        style={{ width: `${(wr.wins / wr.total) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-400 w-16 text-right">
                      {wr.wins}/{wr.total} wins
                    </span>
                  </div>
                ))}
              </div>
              {analytics.bestDistance && (
                <p className="text-sm text-teal-400 pt-1">
                  📏 Best at <strong>{analytics.bestDistance.distance}m</strong> — {Math.round(analytics.bestDistance.top3 / analytics.bestDistance.total * 100)}% top‑3 rate ({analytics.bestDistance.top3}/{analytics.bestDistance.total} races)
                </p>
              )}
            </div>
          )}
        </div>

        {/* Race history table */}
        {petRaces.length > 0 && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
            <h2 className="font-semibold text-slate-200 mb-4">🏁 Last {petRaces.length} Races</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-400 text-xs border-b border-slate-800">
                    <th className="text-left pb-2">Race</th>
                    <th className="text-center pb-2">Place</th>
                    <th className="text-left pb-2">Weather</th>
                    <th className="text-right pb-2">Distance</th>
                    <th className="text-right pb-2">Entry</th>
                    <th className="text-right pb-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {petRaces.map((r) => {
                    const date = r.createdAt
                      ? new Date(r.createdAt * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      : '—'
                    const placeLabel = r.rank === 1 ? '🥇 1st' : r.rank === 2 ? '🥈 2nd' : r.rank === 3 ? '🥉 3rd' : r.rank ? `#${r.rank}` : '—'
                    const placeClass = r.rank === 1 ? 'text-amber-400' : r.rank && r.rank <= 3 ? 'text-teal-400' : 'text-slate-400'
                    return (
                      <tr key={r.raceId} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-2 font-mono text-slate-400">#{r.raceId}</td>
                        <td className={clsx('py-2 text-center font-semibold', placeClass)}>{placeLabel}</td>
                        <td className="py-2 text-slate-400 text-xs">
                          {r.raceTemp ? TEMP_LABEL[r.raceTemp] : '—'}
                        </td>
                        <td className="py-2 text-right text-slate-400">{r.trackLength > 0 ? `${r.trackLength}m` : '—'}</td>
                        <td className="py-2 text-right text-slate-400">
                          {r.entryFeeEth > 0 ? `${r.entryFeeEth.toFixed(4)}Ξ` : 'Free'}
                        </td>
                        <td className="py-2 text-right text-slate-500 text-xs">{date}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
