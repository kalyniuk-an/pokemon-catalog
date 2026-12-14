import { useEffect, useState } from 'react'
import { fetchPokemonList, type Pokemon } from './api/pokemon'
import { PokemonCard } from './components/PokemonCard'
import { PokemonModal } from './components/PokemonModal'
import { ThemeToggle } from './components/ThemeToggle'
import styles from './App.module.css'

type CatalogState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; pokemon: Pokemon[] }

function App() {
  const [state, setState] = useState<CatalogState>({ status: 'loading' })
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Pokemon | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonList(controller.signal)
      .then((pokemon) => {
        if (!controller.signal.aborted) setState({ status: 'success', pokemon })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load Pokémon:', error)
        setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [])

  const searchTerm = query.trim()
  const normalizedTerm = searchTerm.toLowerCase()
  const matches =
    state.status === 'success'
      ? state.pokemon.filter(({ name }) =>
          name.toLowerCase().includes(normalizedTerm),
        )
      : []

  return (
    <main className={styles.page}>
      <ThemeToggle />
      <h1 className={styles.title}>Pokémon Catalog</h1>

      {state.status === 'loading' && (
        <div className={styles.loading} role="status">
          <span className={styles.spinner} aria-hidden="true" />
          Loading Pokémon…
        </div>
      )}

      {state.status === 'error' && (
        <p className={styles.error} role="alert">
          Could not load Pokémon. Please try again later.
        </p>
      )}

      {state.status === 'success' && (
        <>
          <input
            className={styles.search}
            type="search"
            aria-label="Search by name"
            placeholder="Search by name"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          {matches.length > 0 ? (
            <ul className={styles.grid}>
              {matches.map((pokemon) => (
                <PokemonCard
                  key={pokemon.id}
                  pokemon={pokemon}
                  onSelect={setSelected}
                />
              ))}
            </ul>
          ) : (
            <p className={styles.empty} role="status">
              No Pokémon found for “{searchTerm}”.
            </p>
          )}
        </>
      )}

      {selected && (
        <PokemonModal pokemon={selected} onClose={() => setSelected(null)} />
      )}
    </main>
  )
}

export default App
