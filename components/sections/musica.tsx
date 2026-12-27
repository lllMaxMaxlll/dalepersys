'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { Linea } from '@/components/linea'
import { empapelar } from '@/components/pegatina'
import { scroll } from '@/lib/scroll'

const temas = [
  { id: 'J4Vnz6FKixQ', lineas: ['SET', 'RKT #1'], titulo: 'SET RKT #1', con: 'con Puro Fronteo', tinta: 'var(--flu-2)', giro: -2.5 },
  { id: '4ojUVhtwqso', lineas: ['DAKITI', 'RKT'], titulo: 'DAKITI RKT', con: 'con Gonzaa Remixxx y Nauperak DJ', tinta: 'var(--flu-1)', giro: 1.5 },
  { id: 'Rdz0e6iOeqE', lineas: ['EnKN', 'TA2rA'], titulo: 'EnKNTA2rA', con: 'con Gonzaa Remixxx y Raccoon DJ', tinta: 'var(--flu-3)', giro: -1 },
  { id: 'lAG01R7DGgQ', lineas: ['KoKo', 'RKT'], titulo: 'KoKo RKT', con: 'Remix', tinta: 'var(--flu-4)', giro: 2.5 },
]

export function Musica() {
  const [viendo, setViendo] = useState<number | null>(null)
  const dialogo = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialogo.current
    if (!d) return
    if (viendo !== null) {
      if (!d.open) d.showModal()
      scroll.lenis?.stop()
    } else {
      d.close()
      scroll.lenis?.start()
    }
  }, [viendo])

  const abrir = (i: number) =>
    empapelar({
      tinta: temas[i].tinta,
      alTapar: () => {
        dialogo.current?.showModal()
        setViendo(i)
      },
    })
  const cerrar = () =>
    empapelar({
      tinta: viendo === null ? undefined : temas[viendo].tinta,
      alTapar: () => {
        dialogo.current?.close()
        setViendo(null)
      },
    })

  return (
    <section
      id="musica"
      tabIndex={-1}
      data-llegada={1}
      className="hoja-base pared relative z-20 text-tinta outline-none"
    >
      <div className="sticky top-0 px-[4vw] pb-[14vh] pt-[12vh]">
        <h2 className="tira mx-auto w-full max-w-[1500px] -rotate-1 bg-white px-[2vw] py-[1.2vw]">
          <Linea>Sets y remixes para romper la pista</Linea>
        </h2>

        <ul className="mx-auto mt-[6vh] grid max-w-[1500px] grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-6">
          {temas.map((t, i) => (
            <li key={t.id} style={{ rotate: `${t.giro}deg` }}>
              <button type="button" onClick={() => abrir(i)} aria-label={`Ver ${t.titulo}, ${t.con}`} className="afiche group block w-full text-left">
                <span className="relative block aspect-[3/4.4] overflow-hidden" style={{ backgroundImage: t.tinta }}>
                  <span className="tinta absolute inset-x-0 bottom-0 h-[60%] bg-cover bg-top" style={{ backgroundImage: `url(/trama/tema-${i + 1}.webp)` }} />
                  <span className="absolute inset-x-[5%] top-[4%] block">
                    {t.lineas.map((l, j) => (
                      <Linea key={l} className={j ? 'ancha' : ''}>
                        {l}
                      </Linea>
                    ))}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 bg-tinta px-3 py-3 text-sm font-bold leading-tight text-white md:text-base">
                    {t.con}
                  </span>
                  <span className="papel" />
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="afiche mx-auto mt-[12vh] max-w-[1000px] rotate-[0.6deg] bg-white p-4 md:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="grito text-[clamp(2rem,4.5vw,4rem)]">Todo en Spotify</h3>
            <a
              href="https://open.spotify.com/artist/1ovNq4y5Rd0pp4PKdxdc2y"
              target="_blank"
              rel="noopener noreferrer"
              className="boton bg-tinta text-white hover:bg-rosa hover:text-tinta"
            >
              Abrir perfil <ArrowUpRight className="size-5" />
            </a>
          </div>
          <iframe
            title="Dale Persys en Spotify"
            src="https://open.spotify.com/embed/artist/1ovNq4y5Rd0pp4PKdxdc2y?utm_source=generator&theme=0"
            width="100%"
            height={352}
            className="block border-0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      </div>
      {/* Mientras se rasga el afiche de arriba, la pared espera quieta. */}
      <div className="h-[100vh] motion-reduce:hidden" />

      <dialog
        ref={dialogo}
        onCancel={(e) => {
          e.preventDefault()
          cerrar()
        }}
        aria-label={viendo !== null ? temas[viendo].titulo : undefined}
        className="pared fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none p-4 text-tinta open:flex md:p-8"
      >
        {viendo !== null && (
          <div className="flex min-h-0 w-full flex-col gap-4 md:gap-6">
            <div className="flex items-start justify-between gap-4">
              <p className="grito bg-white px-[0.3em] pb-[0.1em] pt-[0.18em] text-[clamp(2rem,6vw,5rem)] normal-case">{temas[viendo].titulo}</p>
              <button type="button" onClick={cerrar} className="boton shrink-0 bg-tinta text-white hover:bg-rosa hover:text-tinta">
                <X className="size-5" /> Cerrar
              </button>
            </div>
            <div className="grid min-h-0 flex-1 place-items-center">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${temas[viendo].id}?rel=0&autoplay=1&playsinline=1`}
                title={temas[viendo].titulo}
                className="aspect-video max-h-full w-full max-w-[calc((100dvh-11rem)*16/9)] -rotate-[0.6deg] border-[10px] border-white bg-black shadow-2xl"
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
