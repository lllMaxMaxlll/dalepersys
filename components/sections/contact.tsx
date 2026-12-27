'use client'

import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { limitar, tramo } from '@/lib/onda'
import { sinMovimiento } from '@/lib/scroll'
import { useEscena } from '@/lib/use-escena'

const WHATSAPP = 'https://wa.me/5492994597274'

const canales = [
  { nombre: 'WhatsApp', valor: '+54 9 299 4597274', href: WHATSAPP },
  { nombre: 'Instagram', valor: '@dale.persys', href: 'https://instagram.com/dale.persys' },
  { nombre: 'Email', valor: 'booking@dalepersys.com', href: 'mailto:booking@dalepersys.com' },
]

export function Contact() {
  const ref = useRef<HTMLElement>(null)
  const lineas = useRef<(HTMLSpanElement | null)[]>([])

  useEscena(ref, () => {
    if (sinMovimiento()) return
    const vh = window.innerHeight
    lineas.current.forEach((l, i) => {
      if (!l) return
      const r = l.parentElement!.getBoundingClientRect()
      const t = tramo(limitar((vh * (1 - i * 0.06) - r.top) / (vh * 0.7)), 0, 1)
      l.style.fontStretch = `${50 + t * (i === 1 ? 15 : 35)}%`
    })
  })

  return (
    <section
      ref={ref}
      id="contacto"
      tabIndex={-1}
      data-telon="#ff3324"
      className="relative overflow-clip bg-rojo px-5 pb-[12vh] pt-[16vh] text-tinta outline-none md:px-8"
    >
      <h2 className="titular text-[min(14vw,17rem)]">
        {['Armemos', 'la', 'noche'].map((t, i) => (
          <span
            key={t}
            ref={(el) => {
              lineas.current[i] = el
            }}
            className="block whitespace-nowrap [font-stretch:80%]"
          >
            {t}
          </span>
        ))}
      </h2>

      <div className="mt-[8vh] grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <p className="max-w-md text-xl font-semibold leading-snug md:text-2xl">
            Disponible para boliches, fiestas y eventos privados. Llevá el RKT y la energía de la pista a tu próxima fecha.
          </p>
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="boton mt-8 bg-tinta !px-8 !py-5 !text-lg text-white hover:bg-white hover:text-tinta"
          >
            Contratá al DJ <ArrowUpRight className="size-6" />
          </a>
        </div>
        <ul className="md:col-span-7">
          {canales.map((c) => (
            <li key={c.nombre} className="border-t-2 border-tinta last:border-b-2">
              <a
                href={c.href}
                target={c.href.startsWith('mailto:') ? undefined : '_blank'}
                rel={c.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                className="canal flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5 md:py-6"
              >
                <span className="text-lg font-semibold">{c.nombre}</span>
                <span className="text-xl font-semibold md:text-3xl">{c.valor}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** El cierre vuelve al principio: el logo como ventana a la fiesta. */
export function Footer() {
  const ref = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)

  useEscena(ref, ({ caja }) => {
    const v = video.current
    if (!v || sinMovimiento()) return
    const visible = caja.top < window.innerHeight && caja.bottom > 0
    if (visible && v.paused) v.play().catch(() => {})
    else if (!visible && !v.paused) v.pause()
  })

  return (
    <footer ref={ref} className="bg-rojo px-5 pb-6 text-tinta md:px-8 md:pb-8">
      <div className="logo-mascara aspect-[1000/412] w-full bg-tinta">
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          poster="/movie-poster.jpg"
          aria-hidden="true"
          className="h-full w-full object-cover"
        >
          <source src="/movie-1.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 font-semibold">
        <p>© {new Date().getFullYear()} Dale Persys</p>
        <a href="#hero" className="underline decoration-2 underline-offset-4 hover:decoration-white">
          Volver a empezar
        </a>
      </div>
    </footer>
  )
}
