'use client'

import { Hoja } from '@/components/hoja'
import { Linea } from '@/components/linea'
import { limitar } from '@/lib/onda'
import { sinMovimiento } from '@/lib/scroll'

// x, y: centro en % de la pantalla. La tanda termina con la pared llena.
const fotos = [
  { src: '/foto-1.jpg', r: 1300 / 1950, x: 24, y: 47, giro: -6, alt: 'Dale Persys en la bandeja, mirando a cámara bajo luces celestes' },
  { src: '/foto-4.jpg', r: 1.5, x: 66, y: 34, giro: 3, alt: 'Dale Persys de perfil mezclando bajo un haz de luz roja' },
  { src: '/foto-2.jpg', r: 1300 / 1950, x: 80, y: 62, giro: 7, alt: 'Retrato en blanco y negro de Dale Persys marcando el ritmo con la mano' },
  { src: '/foto-5.jpg', r: 1.5, x: 37, y: 72, giro: -3, alt: 'Dale Persys de espaldas frente a la pista, con luz blanca de frente' },
  { src: '/foto-6.jpg', r: 1066 / 1600, x: 55, y: 48, giro: 4, alt: 'Dale Persys inclinado sobre la controladora bajo luz verde' },
  { src: '/foto-3.jpg', r: 1300 / 1950, x: 13, y: 60, giro: -9, alt: 'Dale Persys con el micrófono frente a la pantalla del boliche' },
  { src: '/foto-7.jpg', r: 900 / 1600, x: 87, y: 44, giro: -4, alt: 'Dale Persys ajustando la mezcla, con velas y humo en la cabina' },
  { src: '/foto-8.jpg', r: 1.5, x: 49, y: 54, giro: -2, alt: 'Dale Persys de espaldas en la cabina, cruzado por un rayo de luz roja' },
]

/** Cada tramo de scroll pega una foto más en la pared, de un golpe. */
function pegar(raiz: HTMLElement, avance: number) {
  if (sinMovimiento()) return
  const s = avance * (fotos.length + 0.6)
  raiz.querySelectorAll<HTMLElement>('[data-foto]').forEach((f) => {
    const i = Number(f.dataset.foto)
    const t = limitar((s - i - 0.25) / 0.45)
    const cae = t * t * t
    f.style.visibility = t > 0 ? 'visible' : 'hidden'
    f.style.opacity = String(limitar(t * 3))
    f.style.transform = `translate(-50%,-50%) rotate(${fotos[i].giro + (1 - cae) * (i % 2 ? 22 : -22)}deg) scale(${1 + (1 - cae) * 0.9})`
    f.style.setProperty('--vuelo', `${(1 - cae) * 90 + 10}px`)
  })
}

export function Fotos() {
  return (
    <Hoja id="fotos" capa={10} lectura={5} semilla={53} primera etiqueta="Fotos" alMover={pegar}>
      <div className="pared absolute inset-0" />
      <h2 className="absolute inset-0 grid place-items-center px-[6vw]">
        <span className="block w-full max-w-[min(100%,125svh)]">
          <Linea className="ancha">Postales</Linea>
          <Linea>desde la pista</Linea>
        </span>
      </h2>
      <ul>
        {fotos.map((f, i) => (
          <li
            key={f.src}
            data-foto={i}
            className="foto invisible absolute motion-reduce:visible"
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              aspectRatio: f.r,
              '--h': f.r > 1 ? 0.62 : 0.78,
              '--r': f.r,
              transform: `translate(-50%,-50%) rotate(${f.giro}deg)`,
            } as React.CSSProperties}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.src} alt={f.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
            <span className="papel" />
          </li>
        ))}
      </ul>
    </Hoja>
  )
}
