// Reproduce un sample a cualquier velocidad, también hacia atrás, como un plato.
class Plato extends AudioWorkletProcessor {
  constructor() {
    super()
    this.audio = null
    this.pos = 0
    this.vel = 0
    this.meta = 0
    this.port.onmessage = ({ data }) => {
      if (data.audio) this.audio = data.audio
      if (data.vel !== undefined) this.meta = data.vel
    }
  }

  process(_, [salida]) {
    const canal = salida[0]
    const a = this.audio
    if (!a) return true
    const paso = this.audio.length
    for (let i = 0; i < canal.length; i++) {
      this.vel += (this.meta - this.vel) * 0.0025
      this.pos = (((this.pos + this.vel) % paso) + paso) % paso
      const n = Math.floor(this.pos)
      const f = this.pos - n
      const s = a[n] * (1 - f) + a[(n + 1) % paso] * f
      canal[i] = s * Math.min(1, Math.abs(this.vel) * 2.5) * 0.85
    }
    for (let c = 1; c < salida.length; c++) salida[c].set(canal)
    return true
  }
}

registerProcessor('plato', Plato)
