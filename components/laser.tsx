'use client'

import { useState } from 'react'
import { ArrowUpRight, Play, Volume2, VolumeX } from 'lucide-react'
import { Recorrido, type Ayuda, type Escena, type Motor } from '@/components/recorrido'
import { Reproductor, type Tema } from '@/components/reproductor'
import { EMAIL, fotos, INSTAGRAM, SPOTIFY, temas, WHATSAPP } from '@/lib/contenido'
import { crearLaser, type Pase } from '@/lib/laser-gl'

const VERDE: Pase['color'] = [0.1, 1, 0.22]
const luces: { color: Pase['color']; css: string; figura: string; fondo: string }[] = [
  { color: [0.1, 1, 0.22], css: '#3dff5e', figura: 'set', fondo: '/foto-6.jpg' },
  { color: [0.05, 0.85, 1], css: '#3ddcff', figura: 'dakiti', fondo: '/foto-1.jpg' },
  { color: [1, 0.12, 0.1], css: '#ff5247', figura: 'enknta', fondo: '/foto-8.jpg' },
  { color: [0.55, 0.2, 1], css: '#b07cff', figura: 'koko', fondo: '/foto-3.jpg' },
]

const pases: Pase[] = [
  { figura: 'logo', color: VERDE, fondo: 'video' },
  { figura: 'pista', color: VERDE, fondo: '/portrait.jpg' },
  ...luces.map(({ figura, color, fondo }) => ({ figura, color, fondo })),
  ...fotos.map((f) => ({ figura: 'linea', color: VERDE, fondo: f.src, foto: true })),
  { figura: 'noche', color: VERDE, fondo: 'video' },
]

const MUSICA = 2
const FOTOS = MUSICA + temas.length
const CONTACTO = FOTOS + fotos.length

const menu = ({ ir, activa }: Ayuda) => (
  <nav aria-label="Principal" className="menu">
    {[
      ['Sobre mí', 1, 1],
      ['Música', MUSICA, FOTOS - 1],
      ['Fotos', FOTOS, CONTACTO - 1],
      ['Contacto', CONTACTO, CONTACTO],
    ].map(([t, desde, hasta]) => (
      <button key={t} type="button" onClick={() => ir(desde as number)} aria-current={(activa >= (desde as number) && activa <= (hasta as number)) || undefined}>
        {t}
      </button>
    ))}
  </nav>
)

const crear = (c: HTMLCanvasElement, v: HTMLVideoElement, alFallar: () => void): Promise<Motor | null> => crearLaser(c, v, pases, { alFallar })

export function Laser() {
  const [tema, setTema] = useState<Tema | null>(null)

  const escenas: Escena[] = [
    {
      id: 'hero',
      titulo: 'Dale Persys',
      contenido: ({ sonido, alternarSonido }) => (
        <>
          <p>RKT, turreo y remixes bolicheros. Desde Neuquén, la pista no descansa.</p>
          <button type="button" onClick={alternarSonido} aria-pressed={sonido} className="boton">
            {sonido ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
            {sonido ? 'Silenciar' : 'Con sonido'}
          </button>
        </>
      ),
    },
    {
      id: 'sobre-mi',
      titulo: 'Del barrio a la pista',
      largo: 1.2,
      contenido: () => (
        <p>
          DJ y productor de RKT y turreo. Remixes y edits exclusivos que convierten los éxitos del momento en herramientas de
          pista: graves al frente, vocales arriba, transiciones rápidas y frenadas que levantan a la gente. En comunidad con
          Gonzaa Remixxx, Raccoon DJ, Nauperak DJ y Puro Fronteo.
        </p>
      ),
    },
    ...temas.map((t, i): Escena => ({
      id: i ? undefined : 'musica',
      titulo: t.nombre,
      contenido: ({ sonido, alternarSonido }) => (
        <div style={{ '--luz': luces[i].css } as React.CSSProperties} className="contents">
          <p>{t.con}</p>
          <span className="fila">
            <button
              type="button"
              className="boton"
              onClick={() => {
                if (sonido) alternarSonido()
                setTema({ ...t, tinta: luces[i].css })
              }}
            >
              <Play className="size-5 fill-current" /> Ver video
            </button>
            <a href={SPOTIFY} target="_blank" rel="noopener noreferrer" className="boton hueco">
              Spotify <ArrowUpRight className="size-5" />
            </a>
          </span>
        </div>
      ),
    })),
    ...fotos.map((f, i): Escena => ({ id: i ? undefined : 'fotos', titulo: f.alt, largo: 0.8, imagen: f.src })),
    {
      id: 'contacto',
      titulo: 'Armemos la noche',
      contenido: () => (
        <>
          <p>Disponible para boliches, fiestas y eventos privados.</p>
          <span className="fila">
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="boton">Contratá al DJ <ArrowUpRight className="size-5" /></a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="boton hueco">@dale.persys</a>
            <a href={`mailto:${EMAIL}`} className="boton hueco">{EMAIL}</a>
          </span>
        </>
      ),
    },
  ]

  return (
    <>
      <Recorrido escenas={escenas} crear={crear} menu={menu} respaldo="/foto-6.jpg" />
      <Reproductor tema={tema} alCerrar={() => setTema(null)} />
    </>
  )
}
