/** BrewMap v2 shared TypeScript types (replaces legacy Supabase schema types) */

export type ChampionRecipe = {
  id: string
  title: string
  champion: string
  year: number | null
  competition: string | null
  method: string
  origin: string | null
  dose_g: number
  water_ml: number
  temperature_c: number | null
  grind: string | null
  brew_time: string | null
  technique: string | null
  flavor_notes: string | null
  source: string | null
}

export type BrewRecommendation = {
  method: string
  ratio: string
  temperature: string
  grind: string
  brew_time: string
  technique: string
  summary: string
}

export type UserRecipe = {
  id: string
  userId: string
  method: string
  beanName: string
  doseG: number
  waterMl: number
  ratio: number
  temperatureC: number | null
  grind: string | null
  brewTime: string | null
  technique: string | null
  flavorNotes: string | null
  rating: number | null
  createdAt: string
  updatedAt: string
}

export type ExtractionCalculation = {
  id: string
  userId?: string | null
  doseG: number
  waterMl: number
  beverageWeightG: number
  tds: number
  extractionYield: number
  ratio: number
  comment?: string | null
  createdAt: string
}
