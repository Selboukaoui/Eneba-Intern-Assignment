import { lazy, Suspense, useEffect, useState } from 'react'

// The WebGL effect is large, so it loads after the first paint.
const GlowCursor = lazy(() => import('./GlowCursor'))

/**
 * One glow-cursor layer for the whole website.
 * It is fixed to the viewport, never blocks clicks, and is skipped on touch
 * screens and for people who prefer reduced motion.
 */
export function SiteGlowCursor() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setEnabled(finePointer.matches && !reducedMotion.matches)

    update()
    finePointer.addEventListener('change', update)
    reducedMotion.addEventListener('change', update)

    return () => {
      finePointer.removeEventListener('change', update)
      reducedMotion.removeEventListener('change', update)
    }
  }, [])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
      <Suspense fallback={null}>
        <GlowCursor
        clickBurst={false}
        color="#ffffff"
        glow={0.5}
        hotspot={0.3}
        intensity={0.5}
        linger={0.6}
        maxDevicePixelRatio={1.5}
        quality="medium"
        secondaryColor="#94a3b8"
        trailWidth={1.5}
      />
      </Suspense>
    </div>
  )
}
