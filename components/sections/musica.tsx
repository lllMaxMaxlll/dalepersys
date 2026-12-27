'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Play, X } from 'lucide-react'
import { Bandeja } from '@/components/bandeja'
import { scroll, sinMovimiento } from '@/lib/scroll'

const temas = [
  { id: 'J4Vnz6FKixQ', titulo: 'SET RKT #1', con: 'con Puro Fronteo', luz: '#2be04a' },
  { id: '4ojUVhtwqso', titulo: 'DAKITI RKT', con: 'con Gonzaa Remixxx y Nauperak DJ', luz: '#3df5dc' },
  { id: 'Rdz0e6iOeqE', titulo: 'EnKNTA2rA', con: 'con Gonzaa Remixxx y Raccoon DJ', luz: '#f39a2b' },
  { id: 'lAG01R7DGgQ', titulo: 'KoKo RKT', con: 'Remix', luz: '#ff3d78' },
]

const tapa = (id: string) => `https://img.youtube.com/vi/${id}/maxresdefault.jpg`

export function Musica() {
  const [activo, setActivo] = useState(0)
  const [viendo, setViendo] = useState<number | null>(null)
  const dialogo = useRef<HTMLDialogElement>(null)
  const plato = useRef<HTMLDivElement>(null)
  const cerrando = useRef(false)

  // La pantalla se abre como un círculo desde el disco.
  const circulo = (radio: string) => {
    const r = plato.current!.getBoundingClientRect()
    return `circle(${radio} at ${r.left + r.width / 2}px ${r.top + r.width / 2}px)`
  }

  useEffect(() => {
    const d = dialogo.current
    if (viendo === null || !d) return
    d.showModal()
    cerrando.current = false
    scroll.lenis?.stop()
    if (!sinMovimiento()) {
      d.animate(
        { clipPath: [circulo('0px'), circulo('150vmax')] },
        { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)' },
      )
    }
  }, [viendo])

  const cerrar = async () => {
    const d = dialogo.current
    if (!d || cerrando.current) return
    cerrando.current = true
    if (!sinMovimiento()) {
      await d
        .animate(
          { clipPath: [circulo('150vmax'), circulo('0px')] },
          { duration: 500, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' },
        )
        .finished.catch(() => {})
    }
    d.close()
    d.getAnimations().forEach((a) => a.cancel())
    scroll.lenis?.start()
    setViendo(null)
  }

  const abrir = (i: number) => {
    setActivo(i)
    setViendo(i)
  }

  const t = temas[activo]

  return (
    <section
      id="musica"
      tabIndex={-1}
      data-telon="#0b090a"
      className="relative bg-tinta px-5 pb-[16vh] pt-[14vh] text-white outline-none md:px-8"
      style={{ '--luz': t.luz } as React.CSSProperties}
    >
      <h2 className="titular max-w-[12ch] text-[clamp(2.5rem,7.2vw,7.6rem)] [font-stretch:55%]">
        Sets y remixes para romper la pista
      </h2>

      <div className="mt-[10vh] grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
        <div ref={plato} className="mx-auto w-full max-w-[34rem] lg:sticky lg:top-[12vh] lg:col-span-5 lg:max-w-[min(100%,66vh)]">
          <Bandeja tapa={tapa(t.id)} clave={t.id} frenado={viendo !== null} />
        </div>

        <ul className="lg:col-span-7">
          {temas.map((x, i) => (
            <li key={x.id} className="border-t border-white/15 last:border-b">
              <button
                type="button"
                onClick={() => abrir(i)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActivo(i)}
                onFocus={() => setActivo(i)}
                data-activo={i === activo}
                className="tema group flex w-full items-center justify-between gap-4 py-7 text-left md:py-9"
                aria-label={`Ver ${x.titulo}, ${x.con}`}
              >
                <span className="min-w-0">
                  <span className="tema-titulo titular block whitespace-nowrap normal-case">{x.titulo}</span>
                  <span className="mt-3 block text-base text-white/70 md:text-lg">{x.con}</span>
                </span>
                <span className="tema-play grid size-12 shrink-0 place-items-center rounded-full md:size-16">
                  <Play className="size-5 fill-current md:size-6" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-[14vh]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h3 className="titular text-[clamp(1.9rem,4vw,4.2rem)] [font-stretch:55%]">Todo en Spotify</h3>
          <a
            href="https://open.spotify.com/artist/1ovNq4y5Rd0pp4PKdxdc2y"
            target="_blank"
            rel="noopener noreferrer"
            className="boton bg-white text-tinta hover:bg-rojo"
          >
            Abrir perfil <ArrowUpRight className="size-5" />
          </a>
        </div>
        <iframe
          title="Dale Persys en Spotify"
          src="https://open.spotify.com/embed/artist/1ovNq4y5Rd0pp4PKdxdc2y?utm_source=generator&theme=0"
          width="100%"
          height={352}
          className="block rounded-xl border-0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      </div>

      <dialog
        ref={dialogo}
        onCancel={(e) => {
          e.preventDefault()
          cerrar()
        }}
        aria-label={viendo !== null ? temas[viendo].titulo : undefined}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-[var(--luz)] p-4 text-tinta backdrop:bg-transparent open:flex md:p-8"
      >
        {viendo !== null && (
          <div className="flex min-h-0 w-full flex-col gap-4 md:gap-6">
            <div className="flex items-start justify-between gap-4">
              <p className="titular text-[clamp(2rem,6vw,5.5rem)] normal-case [font-stretch:55%]">{temas[viendo].titulo}</p>
              <button type="button" onClick={cerrar} className="boton shrink-0 bg-tinta text-white hover:bg-white hover:text-tinta">
                <X className="size-5" /> Cerrar
              </button>
            </div>
            <div className="grid min-h-0 flex-1 place-items-center">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${temas[viendo].id}?rel=0&autoplay=1&playsinline=1`}
                title={temas[viendo].titulo}
                className="aspect-video max-h-full w-full max-w-[calc((100dvh-11rem)*16/9)] border-0 bg-black"
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
