const POKEMON_LIST_URL = 'https://pokeapi.co/api/v2/pokemon?limit=16'
const REQUEST_TIMEOUT_MS = 10_000

export interface Pokemon {
  id: number
  name: string
  types: string[]
  imageUrl: string | null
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

async function fetchPokemon(url: string, signal: AbortSignal): Promise<Pokemon> {
  const data = await fetchJson<PokemonResponse>(url, signal)
  return {
    id: data.id,
    name: data.name,
    types: data.types.map(({ type }) => type.name),
    imageUrl: data.sprites.other['official-artwork'].front_default,
  }
}

export async function fetchPokemonList(signal: AbortSignal): Promise<Pokemon[]> {
  const list = await fetchJson<PokemonListResponse>(POKEMON_LIST_URL, signal)
  return Promise.all(list.results.map(({ url }) => fetchPokemon(url, signal)))
}
