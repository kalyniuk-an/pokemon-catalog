import { useEffect, useState } from 'react'
import { fetchPokemonList, type Pokemon } from './api/pokemon'
import { PokemonCard } from './components/PokemonCard'
import styles from './App.module.css'

type CatalogState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; pokemon: Pokemon[] }

function App() {
  const [state, setState] = useState<CatalogState>({ status: 'loading' })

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

  return (
    <main className={styles.page}>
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
        <ul className={styles.grid}>
          {state.pokemon.map((pokemon) => (
            <PokemonCard key={pokemon.id} pokemon={pokemon} />
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
