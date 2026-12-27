import type Lenis from 'lenis'

/** Estado del scroll compartido entre escenas. `v` es la velocidad en px por cuadro. */
export const scroll: { lenis: Lenis | null; v: number } = { lenis: null, v: 0 }

export const sinMovimiento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
