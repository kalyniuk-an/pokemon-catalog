const POKEMON_LIST_URL = 'https://pokeapi.co/api/v2/pokemon?limit=16'
const REQUEST_TIMEOUT_MS = 10_000

export interface Pokemon {
  id: number
  name: string
  types: string[]
  imageUrl: string | null
  heightMeters: number | null
  weightKilograms: number | null
  abilities: { name: string; isHidden: boolean }[]
  stats: { name: string; value: number }[]
  speciesUrl: string
}

export interface PokemonSpecies {
  description: string | null
  genus: string | null
}

interface PokemonListResponse {
  results: { name: string; url: string }[]
}

interface PokemonResponse {
  id: number
  name: string
  types: { slot: number; type: { name: string } }[]
  sprites: {
    other: {
      'official-artwork': { front_default: string | null }
    }
  }
  height: number | null
  weight: number | null
  abilities: { is_hidden: boolean; ability: { name: string } }[]
  stats: { base_stat: number; stat: { name: string } }[]
  species: { url: string }
}

interface PokemonSpeciesResponse {
  flavor_text_entries: { flavor_text: string; language: { name: string } }[]
  genera: { genus: string; language: { name: string } }[]
}

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
  })
  // fetch does not reject on HTTP error statuses, so they are checked here.
  if (!response.ok) {
    throw new Error(`Request to ${url} failed with status ${response.status}`)
  }
  return response.json() as Promise<T>
}

// The API gives height in decimetres and weight in hectograms.
// It uses 0 for an unknown value (e.g. the weight of eternatus-eternamax).
function tenthsToUnits(value: number | null): number | null {
  return value === null || value === 0 ? null : value / 10
}

async function fetchPokemon(url: string, signal: AbortSignal): Promise<Pokemon> {
  const data = await fetchJson<PokemonResponse>(url, signal)
  return {
    id: data.id,
    name: data.name,
    types: data.types.map(({ type }) => type.name),
    imageUrl: data.sprites.other['official-artwork'].front_default,
    heightMeters: tenthsToUnits(data.height),
    weightKilograms: tenthsToUnits(data.weight),
    abilities: data.abilities.map(({ ability, is_hidden }) => ({
      name: ability.name,
      isHidden: is_hidden,
    })),
    stats: data.stats.map(({ stat, base_stat }) => ({
      name: stat.name,
      value: base_stat,
    })),
    speciesUrl: data.species.url,
  }
}

export async function fetchPokemonList(signal: AbortSignal): Promise<Pokemon[]> {
  const list = await fetchJson<PokemonListResponse>(POKEMON_LIST_URL, signal)
  return Promise.all(list.results.map(({ url }) => fetchPokemon(url, signal)))
}

export async function fetchPokemonSpecies(
  url: string,
  signal: AbortSignal,
): Promise<PokemonSpecies> {
  const data = await fetchJson<PokemonSpeciesResponse>(url, signal)
  // Entries are ordered by game version, so the last one is the newest.
  const description = data.flavor_text_entries.findLast(
    ({ language }) => language.name === 'en',
  )?.flavor_text
  const genus = data.genera.find(({ language }) => language.name === 'en')?.genus
  return {
    // \s also covers the \n and \f that old games use to break lines and pages.
    description: description?.replace(/\s+/g, ' ').trim() || null,
    genus: genus || null,
  }
}
