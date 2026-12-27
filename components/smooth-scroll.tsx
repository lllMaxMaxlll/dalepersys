'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { scroll, sinMovimiento } from '@/lib/scroll'

export function SmoothScroll() {
  useEffect(() => {
    if (sinMovimiento()) return

    const lenis = new Lenis({ lerp: 0.11 })
    scroll.lenis = lenis
    const raf = (t: number) => {
      lenis.raf(t * 1000)
      scroll.v = lenis.velocity
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      scroll.lenis = null
      scroll.v = 0
    }
  }, [])

  return null
}
