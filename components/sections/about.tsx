'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { altoBarra, limitar, tramo, volumen } from '@/lib/onda'
import { sinMovimiento } from '@/lib/scroll'
import { useEscena } from '@/lib/use-escena'

const parrafos = [
  'Dale Persys es DJ y productor de RKT y turreo: remixes y edits exclusivos que convierten los éxitos del momento en herramientas de pista.',
  'Un sonido 100% bolichero: graves al frente, vocales arriba, transiciones rápidas y frenadas que levantan a la gente.',
]
const aliados = ['Gonzaa Remixxx', 'Raccoon DJ', 'Nauperak DJ', 'Puro Fronteo']

const Palabras = ({ texto }: { texto: string }) =>
  texto.split(' ').map((p, i) => (
    <span key={i} data-palabra>
      {p}{' '}
    </span>
  ))

const BARRAS = 22

export function About() {
  const ref = useRef<HTMLElement>(null)
  const foto = useRef<HTMLDivElement>(null)

  useEscena(ref, () => {
    const el = ref.current
    if (!el || sinMovimiento()) return
    const vh = window.innerHeight

    el.querySelectorAll<HTMLElement>('[data-lectura]').forEach((bloque) => {
      const r = bloque.getBoundingClientRect()
      if (r.top > vh * 1.1 || r.bottom < -vh * 0.5) return
      const palabras = bloque.querySelectorAll<HTMLElement>('[data-palabra]')
      const avance = limitar((vh * 0.88 - r.top) / (r.height + vh * 0.32)) * (palabras.length + 3)
      palabras.forEach((p, i) => {
        p.style.opacity = String(0.14 + 0.86 * limitar((avance - i) / 3))
      })
    })

    el.querySelectorAll<HTMLElement>('[data-estira]').forEach((n) => {
      const r = n.getBoundingClientRect()
      const lejos = Math.abs((r.top + r.height / 2) / vh - 0.55)
      n.style.fontStretch = `${90 - tramo(lejos, 0, 0.5) * 40}%`
    })

    // El retrato se abre con la misma onda que une las secciones.
    const f = foto.current
    if (f) {
      const r = f.getBoundingClientRect()
      const t = limitar((vh * 0.95 - r.top) / (vh * 0.75))
      if (t >= 1) f.style.clipPath = 'none'
      else {
        const arriba: string[] = []
        const abajo: string[] = []
        for (let i = 0; i < BARRAS; i++) {
          const a = altoBarra(t, volumen(i, BARRAS)) * 50
          const x0 = ((i / BARRAS) * 100).toFixed(2)
          const x1 = (((i + 1) / BARRAS) * 100).toFixed(2)
          arriba.push(`${x0}% ${50 - a}%`, `${x1}% ${50 - a}%`)
          abajo.unshift(`${x0}% ${50 + a}%`)
          abajo.unshift(`${x1}% ${50 + a}%`)
        }
        f.style.clipPath = `polygon(${arriba.concat(abajo).join(',')})`
      }
      const img = f.firstElementChild as HTMLElement
      img.style.transform = `translate3d(0,${limitar(r.top / vh, -1, 1) * 5}%,0) scale(1.12)`
    }
  })

  return (
    <section
      ref={ref}
      id="sobre-mi"
      tabIndex={-1}
      data-telon="#eef1f4"
      className="relative overflow-clip bg-flash px-5 pb-[18vh] pt-[22vh] text-tinta outline-none md:px-8"
    >
      <h2
        data-lectura
        className="titular text-[clamp(2.5rem,8.8vw,9.5rem)] [font-stretch:50%] md:max-w-[94vw]"
      >
        <Palabras texto="Nacido en Argentina, criado al ritmo del barrio y la pista." />
      </h2>

      <div className="mt-[14vh] grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <div ref={foto} className="relative aspect-[3/4] overflow-hidden md:sticky md:top-[8vh] md:h-[84vh] md:w-full">
            <Image
              src="/portrait.jpg"
              alt="Dale Persys sonriendo en la cabina, con el cartel rojo del boliche detrás"
              fill
              sizes="(max-width: 768px) 100vw, 42vw"
              className="object-cover object-[50%_42%]"
            />
          </div>
        </div>
        <div className="space-y-[12vh] md:col-span-7 md:py-[16vh] md:pl-8">
          {parrafos.map((p) => (
            <p
              key={p}
              data-lectura
              className="text-[clamp(1.6rem,3.1vw,3.2rem)] font-semibold leading-[1.14] tracking-[-0.02em]"
            >
              <Palabras texto={p} />
            </p>
          ))}
        </div>
      </div>

      <div className="mt-[16vh]">
        <p className="max-w-lg text-xl font-semibold leading-snug md:text-2xl">
          Trabaja en comunidad con la movida urbana. Colaboraciones cruzadas con:
        </p>
        <ul className="titular mt-8 text-[min(7.8vw,9rem)]">
          {aliados.map((a) => (
            <li key={a} data-estira className="whitespace-nowrap [font-stretch:70%]">
              {a}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
