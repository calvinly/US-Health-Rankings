/**
 * Tiered height system — 5 bands of 10 states each.
 *
 * The inter-tier jump is much larger than within-tier variation,
 * giving clear visual groupings while preserving exact rank order.
 *
 * Base height unit = 6 (Tier 3 / middle baseline).
 * Heights are in Three.js world units.
 */

// Heights relative to a 100-world-unit-wide map.
// Tier jumps are large so tiers are instantly readable;
// within-tier spread preserves exact rank order subtly.
const TIER_BASES = [
  9.5,  // Tier 1  ranks  1-10  (tall, glowing amber)
  2.6,  // Tier 2  ranks 11-20  (subtle warmth)
  1.4,  // Tier 3  ranks 21-30
  0.8,  // Tier 4  ranks 31-40
  0.35, // Tier 5  ranks 41-50  (nearly flat)
]

const TIER_SPREAD = [
  0.8,  // within-tier variation for Tier 1
  0.4,  // Tier 2
  0.3,  // Tier 3
  0.2,  // Tier 4
  0.1,  // Tier 5
]

export function rankToHeight(rank: number | null): number {
  if (rank === null) return TIER_BASES[4]
  const clampedRank = Math.max(1, Math.min(50, rank))
  const tierIndex = Math.floor((clampedRank - 1) / 10)
  const posInTier = ((clampedRank - 1) % 10) / 9  // 0 (best in tier) → 1 (worst in tier)
  const base = TIER_BASES[tierIndex]
  const spread = TIER_SPREAD[tierIndex]
  // Linear interpolation within the tier: best = base, worst = base - spread
  return base - posInTier * spread
}

export function getTier(rank: number | null): number {
  if (rank === null) return 5
  return Math.min(5, Math.floor((Math.max(1, rank) - 1) / 10) + 1)
}

/** Amber glow — only the top tier really radiates; tier 2 is a faint warmth. */
export function getGlowIntensity(rank: number | null): number {
  if (rank === null) return 0
  if (rank <= 3)  return 1.6                          // brightest amber top 3
  if (rank <= 5)  return 1.3                          // strong amber top 5
  if (rank <= 10) return 0.85 + (10 - rank) * 0.09   // 0.85 → 1.3 across ranks 6–10
  if (rank <= 15) return 0.30 - (rank - 10) * 0.04   // tier 2 head: 0.30 → 0.10
  return 0                                            // everything else: no glow
}
