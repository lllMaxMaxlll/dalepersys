'use client'

import { Hoja } from '@/components/hoja'

export function Hero() {
  return (
    <Hoja id="hero" capa={40} lectura={0.35} semilla={11} primera>
      <div className="absolute inset-0 bg-[image:var(--flu-1)]" />
      <div className="tinta absolute inset-0 bg-[url(/trama/hero-movil.webp)] bg-[length:auto_84%] bg-[45%_100%] bg-no-repeat landscape:bg-[url(/trama/hero.webp)] landscape:bg-cover" />
      <h1 className="absolute inset-x-0 top-[10svh] flex justify-center landscape:top-[11svh]">
        <span className="sr-only">Dale Persys, DJ y productor de RKT</span>
        <span className="sobreimpreso block aspect-[1000/412] w-[min(94vw,128svh)]" aria-hidden="true">
          <span className="logo-mascara absolute inset-0 translate-x-[1.1%] translate-y-[3%] bg-tinta" />
          <span className="logo-mascara absolute inset-0 bg-white" />
        </span>
      </h1>
      <p className="grito absolute bottom-[4svh] left-[4vw] -rotate-3 bg-tinta px-[0.35em] pb-[0.12em] pt-[0.2em] text-[clamp(2rem,min(6.4vw,11svh),7rem)] text-amarillo">
        La pista no descansa
      </p>
      <p className="etiqueta absolute right-[5vw] top-[52svh] rotate-6 bg-verde landscape:top-[60svh]">
        RKT, turreo y remixes bolicheros
      </p>
      <span className="papel" />
    </Hoja>
  )
}
