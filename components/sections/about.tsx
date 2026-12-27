'use client'

import { Hoja } from '@/components/hoja'
import { Linea } from '@/components/linea'

const aliados = ['Gonzaa Remixxx', 'Raccoon DJ', 'Nauperak DJ', 'Puro Fronteo']

export function About() {
  return (
    <Hoja id="sobre-mi" capa={30} lectura={0.9} semilla={29} etiqueta="Sobre mí">
      <div className="absolute inset-0 bg-[image:var(--flu-2)]" />
      <div className="absolute inset-0 grid grid-rows-[1fr_auto] landscape:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] landscape:grid-rows-1">
        <div className="flex flex-col justify-center px-[4vw] pt-[9svh] landscape:py-[9svh]">
          <h2 className="w-full max-w-[min(100%,104svh)] text-tinta landscape:max-w-[92svh]">
            <Linea>Nacido en</Linea>
            <Linea className="ancha">Argentina</Linea>
            <Linea>criado al ritmo del barrio</Linea>
            <Linea className="ancha">y la pista</Linea>
          </h2>
          <p className="mt-[2.5svh] max-w-[46ch] text-[clamp(1rem,min(1.45vw,2.6svh),1.6rem)] font-bold leading-snug">
            Dale Persys es DJ y productor de RKT y turreo: remixes y edits exclusivos que convierten los éxitos del momento en
            herramientas de pista. Un sonido 100% bolichero: graves al frente, vocales arriba, transiciones rápidas y frenadas
            que levantan a la gente.
          </p>
        </div>
        <div className="tinta relative h-[27svh] bg-[url(/trama/retrato.webp)] bg-cover bg-[50%_20%] landscape:h-auto landscape:bg-[50%_36%]" />
      </div>
      <p className="etiqueta absolute bottom-[3svh] left-[4vw] right-[4vw] -rotate-1 bg-rosa text-center landscape:left-auto landscape:right-[3vw] landscape:max-w-[40vw] landscape:rotate-2">
        Junto a {aliados.slice(0, 3).join(', ')} y {aliados[3]}
      </p>
      <span className="papel" />
    </Hoja>
  )
}
