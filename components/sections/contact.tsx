'use client'

import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Linea } from '@/components/linea'

const WHATSAPP = 'https://wa.me/5492994597274'
const canales = [
  { nombre: 'WhatsApp', valor: '299 459 7274', href: WHATSAPP },
  { nombre: 'Instagram', valor: '@dale.persys', href: 'https://instagram.com/dale.persys' },
  { nombre: 'Email', valor: 'booking@dalepersys.com', href: 'mailto:booking@dalepersys.com' },
]
const tiras = Array.from({ length: 12 }, (_, i) => canales[i % 3])

export function Contact() {
  const [sacadas, setSacadas] = useState<number[]>([])

  return (
    <section
      id="contacto"
      tabIndex={-1}
      data-llegada={1}
      className="hoja-base relative z-0 text-tinta outline-none"
    >
      <div className="pared sticky top-0 min-h-svh pb-6">
        <div className="relative">
          <div className="relative overflow-hidden bg-[image:var(--flu-1)] px-[4vw] pb-[5svh] pt-[11svh]">
            <div className="tinta absolute inset-x-0 bottom-0 h-[62%] bg-[url(/trama/contacto.webp)] bg-cover bg-top" />
            <h2 className="relative w-full max-w-[min(100%,108svh)]">
              <Linea>Armemos la</Linea>
              <Linea className="ancha">noche</Linea>
            </h2>
            <div className="relative mt-[3svh] flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-[34ch] bg-white px-4 py-3 text-lg font-bold leading-snug md:text-xl">
                Disponible para boliches, fiestas y eventos privados. Llevá el RKT y la energía de la pista a tu próxima fecha.
              </p>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="boton bg-tinta !px-7 !py-5 !text-xl text-amarillo hover:bg-white hover:text-tinta">
                Contratá al DJ <ArrowUpRight className="size-6" />
              </a>
            </div>
            <span className="papel" />
          </div>

          {/* Los papelitos para arrancar. Hay varios de cada uno; para teclado y lector alcanza el primero. */}
          <ul className="flex h-[17rem]">
            {tiras.map((c, i) => {
              const sacada = sacadas.includes(i)
              return (
                <li key={i} className={`relative flex-1 ${i > 5 ? 'hidden md:block' : ''}`} aria-hidden={i > 2 || undefined}>
                  <a
                    href={c.href}
                    target={c.href.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    tabIndex={i > 2 ? -1 : undefined}
                    data-sacada={sacada || undefined}
                    onClick={() => {
                      setSacadas((s) => [...s, i])
                      setTimeout(() => setSacadas((s) => s.filter((x) => x !== i)), 2600)
                    }}
                    className="papelito absolute inset-0 flex items-center justify-center bg-white"
                    style={{ '--giro': `${((i * 37) % 7) - 3}deg` } as React.CSSProperties}
                  >
                    <span className="flex flex-col gap-1 [writing-mode:vertical-rl]">
                      <span className="grito text-2xl">{c.nombre}</span>
                      <span className="text-lg font-bold">{c.valor}</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 px-[4vw] font-bold">
          <p>© {new Date().getFullYear()} Dale Persys</p>
          <a href="#hero" className="underline decoration-2 underline-offset-4">Volver a empezar</a>
        </footer>
      </div>
      <div className="h-[100vh] motion-reduce:hidden" />
    </section>
  )
}
