import { Gamepad2, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface GameArtworkProps {
  name: string
  genre: string | null
  imageUrl?: string | null
  className?: string
  priority?: boolean
  showTitle?: boolean
}

const artworkThemes: Record<string, string> = {
  'Action RPG': 'game-art--action',
  Adventure: 'game-art--adventure',
  Fighting: 'game-art--fighting',
  'Open World': 'game-art--open-world',
  Platformer: 'game-art--platformer',
  Puzzle: 'game-art--puzzle',
  Racing: 'game-art--racing',
  RPG: 'game-art--rpg',
  Shooter: 'game-art--shooter',
  Simulation: 'game-art--simulation',
  Sports: 'game-art--sports',
  Stealth: 'game-art--stealth',
  Strategy: 'game-art--strategy',
  Survival: 'game-art--survival',
}

const artworkIcons: Record<string, LucideIcon> = {
  'Action RPG': Gamepad2,
  Adventure: Sparkles,
  Fighting: Zap,
  'Open World': Sparkles,
  Platformer: Gamepad2,
  Puzzle: Sparkles,
  Racing: Zap,
  RPG: ShieldCheck,
  Shooter: Zap,
  Simulation: Gamepad2,
  Sports: ShieldCheck,
  Stealth: ShieldCheck,
  Strategy: Sparkles,
  Survival: ShieldCheck,
}

export function GameArtwork({ name, genre, imageUrl, className = '', priority = false, showTitle = true }: GameArtworkProps) {
  const Mark = artworkIcons[genre ?? ''] ?? Gamepad2

  return (
    <div className={`game-art ${artworkThemes[genre ?? ''] ?? 'game-art--default'} ${className}`}>
      {imageUrl
        ? <img alt="" className="game-art__image" loading={priority ? 'eager' : 'lazy'} src={imageUrl} />
        : <>
            <div aria-hidden="true" className="game-art__planet" />
            <div aria-hidden="true" className="game-art__orbit" />
            <Mark aria-hidden="true" className="game-art__mark" strokeWidth={1} />
          </>}
      <div className="game-art__copy">
        <p>{genre ?? 'Game'}</p>
        {showTitle && <strong>{name}</strong>}
      </div>
    </div>
  )
}
