'use client'

import { useRef } from 'react'
import { ajustarLienzo, dibujarOnda, limitar } from '@/lib/onda'
import { scroll } from '@/lib/scroll'
import { useEscena } from '@/lib/use-escena'

const filas = [
  ['RKT', 'Turreo', 'Remixes'],
  ['Open format', 'Boliche', 'RKT'],
]

/** Cinta de géneros que el scroll empuja como un plato. La onda negra pasa por detrás e invierte las letras. */
export function Generos() {
  const ref = useRef<HTMLElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const cintas = useRef<(HTMLDivElement | null)[]>([])
  const pos = useRef(0)

  useEscena(ref, ({ p, dt }) => {
    const c = lienzo.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const { w, h, dpr } = ajustarLienzo(c)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    dibujarOnda(ctx, w, h, limitar((p - 0.3) / 0.6), '#0b090a')

    pos.current += scroll.v * 0.9 + 40 * dt * (scroll.v < 0 ? -1 : 1)
    cintas.current.forEach((cinta, i) => {
      if (!cinta) return
      const largo = cinta.scrollWidth / 4
      const x = (((pos.current * (i ? -1 : 1)) % largo) + largo) % largo
      const inclina = limitar(scroll.v * 0.25, -14, 14) * (i ? 1 : -1)
      cinta.style.transform = `translate3d(${-x}px,0,0) skewX(${inclina}deg)`
    })
  })

  return (
    <section
      ref={ref}
      aria-label="Géneros: RKT, turreo, remixes, open format, boliche"
      className="relative h-[230vh] bg-flash motion-reduce:h-[60vh]"
    >
      <div className="sticky top-0 isolate flex h-svh flex-col justify-center overflow-hidden bg-flash motion-reduce:h-[60vh]">
        <canvas ref={lienzo} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        <div aria-hidden="true" className="titular relative text-[clamp(7rem,36vh,24rem)] text-white mix-blend-difference">
          {filas.map((f, i) => (
            <div
              key={i}
              ref={(el) => {
                cintas.current[i] = el
              }}
              className="flex w-max will-change-transform"
            >
              {[0, 1, 2, 3].map((n) => (
                <div key={n} className="flex shrink-0">
                  {f.map((g, j) => (
                    <span
                      key={g}
                      className="whitespace-nowrap pr-[0.28em]"
                      style={{ fontStretch: (i + j) % 2 ? '120%' : '50%' }}
                    >
                      {g}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
