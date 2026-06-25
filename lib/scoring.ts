import type { PetStats, Race, CompatibilityScore, CompatibilityReason } from './types'

function tempMatches(petTraits: string[], raceTemp: string | null): boolean {
  if (!raceTemp || raceTemp === 'average') return false
  if (raceTemp === 'hot' && petTraits.includes('heat-lover')) return true
  if ((raceTemp === 'cold' || raceTemp === 'rainy' || raceTemp === 'snowing') &&
      petTraits.includes('cold-lover')) return true
  return false
}

export function scorePet(pet: PetStats, race: Race): CompatibilityScore {
  const reasons: CompatibilityReason[] = []
  let total = 30 // base score

  // Weather match via traits
  if (race.raceTemp && race.raceTemp !== 'average') {
    if (tempMatches(pet.traits, race.raceTemp)) {
      total += 25
      reasons.push({ label: 'Weather match', emoji: '🌤️', delta: 25, type: 'positive' })
    } else {
      reasons.push({ label: 'Weather mismatch', emoji: '🌧️', delta: 0, type: 'negative' })
    }
  } else {
    total += 5
    reasons.push({ label: 'Neutral weather', emoji: '⛅', delta: 5, type: 'neutral' })
  }

  // Faction heart trait (boosts in faction races)
  if (pet.traits.includes('faction-heart')) {
    total += 15
    reasons.push({ label: 'Faction Heart', emoji: '⚡', delta: 15, type: 'positive' })
  }

  // ELO relative to other entrants — use entrant count as proxy
  if (pet.elo >= 1500) {
    total += 20
    reasons.push({ label: 'Elite ELO', emoji: '📈', delta: 20, type: 'positive' })
  } else if (pet.elo >= 1200) {
    total += 10
    reasons.push({ label: 'Good ELO', emoji: '📊', delta: 10, type: 'positive' })
  } else {
    reasons.push({ label: 'Low ELO', emoji: '📉', delta: 0, type: 'negative' })
  }

  // Career stage — penalize pets with very few races left
  if (pet.racesRemaining <= 0) {
    total -= 30
    reasons.push({ label: 'No races left!', emoji: '🚫', delta: -30, type: 'negative' })
  } else if (pet.racesRemaining < 5) {
    total -= 10
    reasons.push({ label: 'Low races left', emoji: '⚠️', delta: -10, type: 'negative' })
  } else if (pet.racesRemaining > 30) {
    total += 5
    reasons.push({ label: 'Fresh career', emoji: '🌱', delta: 5, type: 'positive' })
  }

  // Speed trait bonus for longer tracks
  if (race.trackLength >= 1000 && pet.traits.includes('surger')) {
    total += 8
    reasons.push({ label: 'Surger trait', emoji: '🦋', delta: 8, type: 'positive' })
  }

  // Clutch trait
  if (pet.traits.includes('clutch')) {
    total += 5
    reasons.push({ label: 'Clutch trait', emoji: '✊', delta: 5, type: 'positive' })
  }

  return { petId: pet.petId, total: Math.max(0, Math.min(100, total)), reasons }
}

export function rankPets(pets: PetStats[], race: Race): Array<{ pet: PetStats; score: CompatibilityScore }> {
  return pets
    .map((pet) => ({ pet, score: scorePet(pet, race) }))
    .sort((a, b) => b.score.total - a.score.total)
}
