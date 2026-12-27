import { Nav } from '@/components/nav'
import { Pegatina } from '@/components/pegatina'
import { SmoothScroll } from '@/components/smooth-scroll'
import { Hero } from '@/components/sections/hero'
import { About } from '@/components/sections/about'
import { Musica } from '@/components/sections/musica'
import { Fotos } from '@/components/sections/fotos'
import { Contact } from '@/components/sections/contact'

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <About />
        <Musica />
        <Fotos />
        <Contact />
      </main>
      <Pegatina />
    </>
  )
}
