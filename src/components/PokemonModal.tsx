import { useEffect, useRef, useState, type MouseEvent } from 'react'
import {
  fetchPokemonSpecies,
  type Pokemon,
  type PokemonSpecies,
} from '../api/pokemon'
import styles from './PokemonModal.module.css'

const MAX_BASE_STAT = 255

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

type SpeciesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; species: PokemonSpecies }

interface PokemonModalProps {
  pokemon: Pokemon
  onClose: () => void
}

export function PokemonModal({ pokemon, onClose }: PokemonModalProps) {
  const {
    id,
    name,
    types,
    imageUrl,
    heightMeters,
    weightKilograms,
    abilities,
    stats,
    speciesUrl,
  } = pokemon
  const [state, setState] = useState<SpeciesState>({ status: 'loading' })
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressStartedOutside = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonSpecies(speciesUrl, controller.signal)
      .then((species) => {
        if (!controller.signal.aborted) setState({ status: 'success', species })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load Pokémon description:', error)
        setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [speciesUrl])

  // The content fills the whole dialog, so only a press on the backdrop has the
  // dialog itself as its target.
  function isOutside(event: MouseEvent<HTMLDialogElement>) {
    return event.target === event.currentTarget
  }

  // A drag from the content to the backdrop also ends in a click on the dialog,
  // so the press has to start outside too.
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (pressStartedOutside.current && isOutside(event)) {
      event.currentTarget.close()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="pokemon-modal-name"
      onMouseDown={(event) => {
        pressStartedOutside.current = isOutside(event)
      }}
      onClick={handleClick}
      onClose={onClose}
    >
      <button
        className={styles.close}
        type="button"
        aria-label="Close"
        title="Close"
        onClick={() => dialogRef.current?.close()}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      {/* Focusable so that the keyboard can scroll it in every browser. */}
      <div
        className={styles.content}
        role="region"
        aria-label="Pokémon details"
        tabIndex={0}
      >
        {imageUrl && <img className={styles.image} src={imageUrl} alt={name} />}
        <span className={styles.number}>#{id}</span>
        <h2 id="pokemon-modal-name" className={styles.name}>
          {name}
        </h2>

        {types.length > 0 && (
          <ul className={styles.types}>
            {types.map((type) => (
              <li key={type} className={styles.type}>
                {type}
              </li>
            ))}
          </ul>
        )}

        <div className={styles.species}>
          {state.status === 'loading' && (
            <div className={styles.loading} role="status">
              <span className={styles.spinner} aria-hidden="true" />
              Loading description…
            </div>
          )}

          {state.status === 'error' && (
            <p className={styles.error} role="alert">
              Could not load the description. Please try again later.
            </p>
          )}

          {state.status === 'success' && (
            <>
              {state.species.genus && (
                <p className={styles.genus}>{state.species.genus}</p>
              )}
              {state.species.description && (
                <p className={styles.description}>{state.species.description}</p>
              )}
            </>
          )}
        </div>

        {(heightMeters !== null || weightKilograms !== null) && (
          <dl className={styles.facts}>
            {heightMeters !== null && (
              <div>
                <dt className={styles.label}>Height</dt>
                <dd className={styles.value}>{heightMeters} m</dd>
              </div>
            )}
            {weightKilograms !== null && (
              <div>
                <dt className={styles.label}>Weight</dt>
                <dd className={styles.value}>{weightKilograms} kg</dd>
              </div>
            )}
          </dl>
        )}

        {abilities.length > 0 && (
          <section className={styles.section}>
            <h3 className={styles.heading}>Abilities</h3>
            <ul className={styles.abilities}>
              {abilities.map((ability) => (
                <li key={ability.name}>
                  <span className={styles.abilityName}>
                    {ability.name.replaceAll('-', ' ')}
                  </span>
                  {ability.isHidden && (
                    <span className={styles.hidden}> (hidden)</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {stats.length > 0 && (
          <section className={styles.section}>
            <h3 className={styles.heading}>Base stats</h3>
            <dl className={styles.stats}>
              {stats.map((stat) => (
                <div key={stat.name} className={styles.stat}>
                  <dt>{STAT_LABELS[stat.name] ?? stat.name}</dt>
                  <dd className={styles.statValue}>
                    {stat.value}
                    <span className={styles.track} aria-hidden="true">
                      <span
                        className={styles.bar}
                        style={{ width: `${(stat.value / MAX_BASE_STAT) * 100}%` }}
                      />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </dialog>
  )
}
