import { Nav } from '@/components/nav'
import { SmoothScroll } from '@/components/smooth-scroll'
import { Telon } from '@/components/telon'
import { Hero } from '@/components/sections/hero'
import { About } from '@/components/sections/about'
import { Generos } from '@/components/sections/generos'
import { Musica } from '@/components/sections/musica'
import { Fotos } from '@/components/sections/fotos'
import { Contact, Footer } from '@/components/sections/contact'

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <About />
        <Generos />
        <Musica />
        <Fotos />
        <Contact />
      </main>
      <Footer />
      <Telon />
    </>
  )
}
