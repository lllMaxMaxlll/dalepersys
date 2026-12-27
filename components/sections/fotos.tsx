'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { crearMezcla, type Estado } from '@/lib/mezcla-gl'
import { ajustarLienzo, limitar, tramo } from '@/lib/onda'
import { ONDA } from '@/lib/set-data'
import { scroll, sinMovimiento } from '@/lib/scroll'
import { useEscena } from '@/lib/use-escena'

// `modo` es la transición con la que entra cada foto: 0 onda, 1 backspin, 2 corte.
const fotos = [
  { src: '/foto-1.jpg', luz: '#1fc4cf', foco: 0.4, modo: 0, alt: 'Dale Persys en la bandeja, mirando a cámara bajo luces celestes' },
  { src: '/foto-4.jpg', luz: '#ff3b30', foco: 0.62, modo: 1, alt: 'Dale Persys de perfil mezclando bajo un haz de luz roja' },
  { src: '/foto-2.jpg', luz: '#d9d9d9', foco: 0.5, modo: 2, alt: 'Retrato en blanco y negro de Dale Persys marcando el ritmo con la mano' },
  { src: '/foto-5.jpg', luz: '#8fc1ff', foco: 0.55, modo: 0, alt: 'Dale Persys de espaldas frente a la pista, con luz blanca de frente' },
  { src: '/foto-6.jpg', luz: '#2fd06e', foco: 0.5, modo: 1, alt: 'Dale Persys inclinado sobre la controladora bajo luz verde' },
  { src: '/foto-3.jpg', luz: '#5b5bff', foco: 0.5, modo: 2, alt: 'Dale Persys con el micrófono frente a la pantalla del boliche' },
  { src: '/foto-7.jpg', luz: '#56b3a4', foco: 0.5, modo: 0, alt: 'Dale Persys ajustando la mezcla, con velas y humo en la cabina' },
  { src: '/foto-8.jpg', luz: '#ff2340', foco: 0.55, modo: 1, alt: 'Dale Persys de espaldas en la cabina, cruzado por un rayo de luz roja' },
]

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]

// La mezcla arranca en el negro de Música y termina en el rojo de Contacto.
const estados: Estado[] = [
  { color: rgb('#0b090a') },
  ...fotos.map((f) => ({ src: f.src, color: rgb(f.luz), foco: f.foco })),
  { color: rgb('#ff3324') },
]
const PASOS = estados.length - 1
const REPOSO = 0.36

export function Fotos() {
  const ref = useRef<HTMLElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const pista = useRef<HTMLCanvasElement>(null)
  const barra = useRef<HTMLDivElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const mezcla = useRef<ReturnType<typeof crearMezcla>>(null)
  // Sin WebGL o con movimiento reducido queda la tira de fotos común.
  const [simple, setSimple] = useState(false)

  useEffect(() => {
    if (sinMovimiento() || !lienzo.current) {
      setSimple(true)
      return
    }
    const m = crearMezcla(lienzo.current, estados, () => setSimple(true))
    if (!m) {
      setSimple(true)
      return
    }
    mezcla.current = m
    const io = new IntersectionObserver(([e]) => e.isIntersecting && m.cargar(), { rootMargin: '250% 0px' })
    io.observe(ref.current!)
    return () => {
      io.disconnect()
      m.destruir()
      mezcla.current = null
    }
  }, [])

  useEscena(ref, ({ p }) => {
    const c = lienzo.current
    if (!c || !mezcla.current) return
    const { dpr } = ajustarLienzo(c, 1.5)
    const s = p * PASOS
    const i = Math.min(PASOS - 1, Math.floor(s))
    const t = limitar((s - i - REPOSO) / (1 - REPOSO))
    mezcla.current.dibujar(s, t, i < fotos.length ? fotos[i].modo : 0, dpr)

    if (titulo.current) {
      const sale = tramo(s, 0.5, 0.95)
      titulo.current.style.fontStretch = `${50 + tramo(s, -0.2, 0.5) * 45}%`
      titulo.current.style.opacity = String(1 - sale)
    }

    // El set completo como línea de tiempo, con lo ya recorrido pintado del color de la foto.
    const b = pista.current
    const ctx = b?.getContext('2d')
    if (!b || !ctx || !barra.current) return
    barra.current.style.opacity = String(tramo(s, 0.6, 1) * (1 - tramo(s, PASOS - 0.75, PASOS - 0.45)))
    const m = ajustarLienzo(b, 2)
    ctx.setTransform(m.dpr, 0, 0, m.dpr, 0, 0)
    ctx.clearRect(0, 0, m.w, m.h)
    const n = Math.min(ONDA.length, Math.floor(m.w / 5))
    const visto = limitar((s - 0.5) / fotos.length)
    const luz = fotos[limitar(Math.round(s) - 1, 0, fotos.length - 1)].luz
    for (let k = 0; k < n; k++) {
      const a = Math.max(3, ONDA[Math.floor((k / n) * ONDA.length)] * m.h)
      ctx.fillStyle = k / n <= visto ? luz : 'rgba(255,255,255,.45)'
      ctx.fillRect((k * m.w) / n, (m.h - a) / 2, Math.max(2, m.w / n - 2), a)
    }
  })

  const irA = (k: number) => {
    const el = ref.current
    if (!el) return
    const largo = el.offsetHeight - window.innerHeight
    const y = el.getBoundingClientRect().top + window.scrollY + (largo * (k + 1.12)) / PASOS
    if (scroll.lenis) scroll.lenis.scrollTo(y, { duration: 1.4 })
    else window.scrollTo(0, y)
  }

  if (simple) {
    return (
      <section id="fotos" tabIndex={-1} className="bg-tinta py-24 text-white outline-none">
        <h2 className="titular px-5 text-[clamp(2.8rem,8vw,8.5rem)] md:px-8">Postales desde la pista</h2>
        <ul className="mt-10 flex snap-x gap-4 overflow-x-auto px-5 pb-6 md:px-8">
          {fotos.map((f) => (
            <li key={f.src} className="relative h-[70vh] w-[80vw] max-w-lg shrink-0 snap-center">
              <Image src={f.src} alt={f.alt} fill sizes="80vw" className="object-cover" />
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section
      ref={ref}
      id="fotos"
      tabIndex={-1}
      data-telon="#0b090a"
      className="relative h-[820vh] bg-tinta text-white outline-none"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={lienzo} role="img" aria-label="Fotos de Dale Persys en vivo" className="absolute inset-0 h-full w-full" />
        <ul className="sr-only">
          {fotos.map((f) => (
            <li key={f.src}>{f.alt}</li>
          ))}
        </ul>
        <h2
          ref={titulo}
          className="titular pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center text-[min(13vw,24vh)]"
        >
          <span>Postales</span>
          <span>desde</span>
          <span>la pista</span>
        </h2>
        <div ref={barra} className="absolute inset-x-5 bottom-5 h-12 opacity-0 md:inset-x-8 md:bottom-8 md:h-16">
          <canvas ref={pista} aria-hidden="true" className="h-full w-full" />
          <div className="absolute inset-0 flex">
            {fotos.map((f, k) => (
              <button
                key={f.src}
                type="button"
                onClick={() => irA(k)}
                aria-label={`Ir a la foto ${k + 1} de ${fotos.length}`}
                className="h-full flex-1 cursor-pointer"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
