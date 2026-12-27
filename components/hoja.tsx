'use client'

import { useRef, type ReactNode } from 'react'
import { limitar } from '@/lib/onda'
import { moverMitades, rasgar } from '@/lib/papel'
import { sinMovimiento } from '@/lib/scroll'
import { useEscena } from '@/lib/use-escena'

/**
 * Un afiche a pantalla completa pegado sobre el siguiente. Queda fijo durante
 * `lectura` pantallas de scroll y después se rasga al medio.
 * El contenido se dibuja dos veces, una por mitad; la copia aparece recién al rasgar.
 */
export function Hoja({
  id,
  capa,
  lectura,
  semilla,
  primera,
  etiqueta,
  children,
  alMover,
}: {
  id: string
  capa: number
  lectura: number
  semilla: number
  primera?: boolean
  etiqueta?: string
  children: ReactNode
  /** Recibe las dos copias y el avance de la lectura, de 0 a 1. */
  alMover?: (raiz: HTMLElement, avance: number) => void
}) {
  const ref = useRef<HTMLElement>(null)
  const izq = useRef<HTMLDivElement>(null)
  const der = useRef<HTMLDivElement>(null)
  const corte = useRef(rasgar(semilla))
  const abierta = useRef<boolean | null>(null)

  useEscena(ref, ({ caja }) => {
    const a = izq.current
    const b = der.current
    if (!a || !b || !ref.current) return
    const vh = window.innerHeight
    // Las hojas que no son la primera pasan una pantalla tapadas por la anterior.
    const s = -caja.top / vh - (primera ? 0 : 1)
    alMover?.(ref.current, limitar(s / lectura))
    if (sinMovimiento()) return
    const t = limitar(s - lectura)
    const rota = t > 0
    if (rota !== abierta.current) {
      abierta.current = rota
      const { izq: i, der: d } = corte.current
      ;([[a, i], [b, d]] as const).forEach(([el, c]) => {
        const papel = el.firstElementChild as HTMLElement
        const tinta = papel.firstElementChild as HTMLElement
        papel.style.clipPath = rota ? c.papel : 'none'
        tinta.style.clipPath = rota ? c.tinta : 'none'
      })
      b.style.visibility = rota ? 'visible' : 'hidden'
      a.inert = rota
    }
    moverMitades(a, b, t)
    a.parentElement!.style.visibility = t >= 1 ? 'hidden' : 'visible'
  })

  const mitad = (
    <div className="h-full w-full bg-white">
      <div className="relative h-full w-full overflow-hidden">{children}</div>
    </div>
  )

  return (
    <section
      ref={ref}
      id={id}
      tabIndex={-1}
      aria-label={etiqueta}
      data-llegada={primera ? 0 : 1}
      className="hoja pointer-events-none relative outline-none"
      style={{ zIndex: capa, '--alto': `${(lectura + (primera ? 2 : 3)) * 100}vh` } as React.CSSProperties}
    >
      <div className="sticky top-0 h-svh overflow-clip">
        <div ref={izq} className="mitad pointer-events-auto absolute inset-0 origin-[42%_100%]">
          {mitad}
        </div>
        <div ref={der} aria-hidden="true" inert className="mitad invisible absolute inset-0 origin-[58%_100%]">
          {mitad}
        </div>
      </div>
    </section>
  )
}
