'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { PetCard } from './components/PetCard'
import { RaceCard } from './components/RaceCard'
import { ScoutModal } from './components/ScoutModal'
import { Leaderboard } from './components/Leaderboard'
import { getOpenRaces, getRaceHistory, getPets, getGlobalStats } from '@/lib/api'
import type { Race, PetStats, RaceHistoryEntry } from '@/lib/types'
import { toast } from 'sonner'

export default function Home() {
  const router = useRouter()
  const [address, setAddress] = useState('')
  const [petSearch, setPetSearch] = useState('')
  const [scoutRace, setScoutRace] = useState<Race | null>(null)
  const [pets, setPets] = useState<PetStats[]>([])
  const [raceHistory, setRaceHistory] = useState<RaceHistoryEntry[]>([])
  const [petsLoading, setPetsLoading] = useState(false)
  const [petsError, setPetsError] = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('gigling-scout-address')
    if (saved) setAddress(saved)
  }, [])

  const { data: races, isLoading: racesLoading } = useSWR(
    'open-races',
    () => getOpenRaces(50),
    { refreshInterval: 30000 }
  )

  const { data: globalStats } = useSWR('global-stats', getGlobalStats, {
    refreshInterval: 60000,
  })

  const loadPets = useCallback(async (addr: string) => {
    if (!addr.startsWith('0x') || addr.length < 10) {
      toast.error('Enter a valid 0x wallet address')
      return
    }
    setPetsLoading(true)
    setPetsError(null)
    setPets([])
    setRaceHistory([])
    localStorage.setItem('gigling-scout-address', addr)

    try {
      const history = await getRaceHistory(addr, 50)
      if (history.length === 0) {
        setPetsError("No races found for this address. Make sure you've raced at least once.")
        return
      }
      const petIds = [...new Set(
        history.flatMap((h) => h.myPetIds ?? []).filter((id) => id > 0)
      )]
      if (petIds.length === 0) {
        setPetsError('Could not find your pet IDs in race history.')
        return
      }
      const fetched = await getPets(petIds)
      setPets(fetched)
      setRaceHistory(history)
      toast.success(`Loaded ${fetched.length} Giglings 🐴`)
    } catch {
      setPetsError('Failed to load pet data. Please try again.')
      toast.error('Failed to load pets')
    } finally {
      setPetsLoading(false)
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loadPets(address)
  }

  const handlePetSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const id = petSearch.trim().replace(/^#/, '')
    if (id && !isNaN(Number(id))) {
      router.push(`/pet/${id}`)
      setPetSearch('')
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0d0d1f]/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="shrink-0">
              <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-teal-400 bg-clip-text text-transparent">
                🐴 Gigling Scout
              </h1>
              <p className="text-xs text-slate-500">Race intelligence for Gigaverse</p>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2 max-w-xs sm:max-w-sm flex-1">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Paste your 0x wallet address…"
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
              />
              <button
                type="submit"
                disabled={petsLoading}
                className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shrink-0"
              >
                {petsLoading ? '…' : 'Load'}
              </button>
            </form>

            <form onSubmit={handlePetSearch} className="flex gap-1.5 shrink-0">
              <input
                type="text"
                value={petSearch}
                onChange={(e) => setPetSearch(e.target.value)}
                placeholder="🔍 Pet #..."
                className="w-28 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
              />
            </form>

            {globalStats && (
              <div className="flex flex-wrap gap-2 text-xs shrink-0">
                <span className="bg-slate-800 px-2 py-1 rounded-full">
                  🏁 {races?.length ?? globalStats.openRaces} open to join
                </span>
                <span className="bg-slate-800 px-2 py-1 rounded-full">
                  👥 {(globalStats.uniqueRacers ?? 0).toLocaleString()} racers
                </span>
                <span className="bg-slate-800 px-2 py-1 rounded-full">
                  💰 {globalStats.totalEntryFeeVolumeEth.toFixed(1)} ETH vol
                </span>
                {globalStats.jackpotEth > 0 && (
                  <span className="bg-amber-900/40 border border-amber-600/40 text-amber-300 px-2 py-1 rounded-full font-medium">
                    🏆 {globalStats.jackpotEth.toFixed(2)} ETH jackpot
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs defaultValue="scout">
          <TabsList className="bg-slate-800/50 border border-slate-700 mb-6">
            <TabsTrigger value="scout" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
              🏇 Scout
            </TabsTrigger>
            <TabsTrigger value="leaderboard" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
              🏆 Leaderboard
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scout">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* My Giglings — 40% */}
              <section className="lg:col-span-2">
                <h2 className="font-bold text-base mb-3 text-slate-200">
                  🐴 My Giglings
                  {pets.length > 0 && (
                    <span className="ml-2 text-xs text-slate-400 font-normal">({pets.length})</span>
                  )}
                </h2>

                {petsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-32 w-full bg-slate-800 rounded-xl" />
                    ))}
                  </div>
                ) : petsError ? (
                  <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 text-center">
                    <p className="text-slate-400 text-sm">{petsError}</p>
                  </div>
                ) : pets.length === 0 ? (
                  <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 text-center">
                    <p className="text-4xl mb-3">🐴</p>
                    <p className="text-slate-400 text-sm">
                      Enter your wallet address to load your Giglings
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[80vh] overflow-y-auto pr-1">
                    {pets.map((pet) => (
                      <PetCard key={pet.petId} pet={pet} raceHistory={raceHistory} />
                    ))}
                  </div>
                )}
              </section>

              {/* Open Races — 60% */}
              <section className="lg:col-span-3">
                <h2 className="font-bold text-base mb-3 text-slate-200">
                  🏁 Open Races
                  {races && (
                    <span className="ml-2 text-xs text-slate-400 font-normal">({races.length} open)</span>
                  )}
                </h2>

                {racesLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-28 w-full bg-slate-800 rounded-xl" />
                    ))}
                  </div>
                ) : !races || races.length === 0 ? (
                  <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 text-center">
                    <p className="text-slate-400 text-sm">No open races right now. Check back soon!</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[80vh] overflow-y-auto pr-1">
                    {races.map((race) => (
                      <RaceCard key={race.raceId} race={race} onScout={setScoutRace} />
                    ))}
                  </div>
                )}
              </section>
            </div>
          </TabsContent>

          <TabsContent value="leaderboard">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
              <Leaderboard />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <ScoutModal race={scoutRace} pets={pets} onClose={() => setScoutRace(null)} />
    </div>
  )
}
