import type { Pokemon } from '../api/pokemon'
import styles from './PokemonCard.module.css'

interface PokemonCardProps {
  pokemon: Pokemon
}

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const { id, name, types, imageUrl } = pokemon

  return (
    <li className={styles.card}>
      <div className={styles.imageBox}>
        {imageUrl ? (
          <img className={styles.image} src={imageUrl} alt={name} />
        ) : (
          <div className={styles.noImage}>No image</div>
        )}
      </div>
      <span className={styles.number}>#{id}</span>
      <h2 className={styles.name}>{name}</h2>
      <ul className={styles.types}>
        {types.map((type) => (
          <li key={type} className={styles.type}>
            {type}
          </li>
        ))}
      </ul>
    </li>
  )
}
