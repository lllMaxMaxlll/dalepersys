import type { Motor } from '@/components/recorrido'
import { limitar, tramo } from './onda'

export type Pase = {
  /** Contorno que dibuja el láser; 'linea' es el barrido que revela fotos. */
  figura: string
  color: [number, number, number]
  /** Fondo: 'video' o una foto. */
  fondo: string
  /** Las fotos se ven enteras y con su color real; el resto queda como luz de fondo. */
  foto?: boolean
}

const COMUN = `#version 300 es
precision highp float; precision highp int;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float humo(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*ruido(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }
`
const V_PLENO = `#version 300 es
out vec2 q; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); q=p*2.-1.; gl_Position=vec4(q,0.,1.); }`

const F_FONDO = `${COMUN}
in vec2 q; out vec4 sale;
uniform sampler2D A,B; uniform vec3 iA,iB; // aspecto, es foto, luz
uniform vec3 cA,cB; uniform float t,seg,ar,barrido,golpe; uniform vec2 marco,fuente;
vec3 cubrir(sampler2D T,float a,vec2 p){ vec2 e=ar>a?vec2(1.,a/ar):vec2(ar/a,1.); return texture(T,p*.5*e*.94+.5).rgb; }
vec3 capa(sampler2D T,vec3 i,vec3 c,float visto){
  vec2 p=q*vec2(ar,1.);
  if(i.y>.5){
    float h=min(marco.y,marco.x/i.x); vec2 m=vec2(h*i.x,h);
    vec2 r=(p-vec2(0.,.06))/m;
    if(abs(r.x)>1.||abs(r.y)>1.) return vec3(0);
    vec3 f=texture(T,r*.5+.5).rgb;
    float l=dot(f,vec3(.3,.6,.1));
    return mix(c*pow(l,1.4)*.10,f,visto);
  }
  float l=dot(cubrir(T,i.x,q),vec3(.3,.6,.1));
  return c*pow(l,i.z>1.?1.:1.35)*(.34+.30*golpe)*i.z*smoothstep(1.5,.2,length(q*vec2(.8,1.)));
}
void main(){
  vec2 p=q*vec2(ar,1.);
  float pasa=smoothstep(.01,-.01,p.x-barrido);              // lo que el haz ya recorrio
  vec3 c;
  if(iA.y>.5&&iB.y>.5) c=mix(capa(A,iA,cA,1.),capa(B,iB,cB,1.),t<=0.?0.:t>=1.?1.:pasa);
  else c=capa(A,iA,cA,1.)*(1.-smoothstep(0.,.5,t))+(iB.y>.5?capa(B,iB,cB,1.)*(t>=1.?1.:pasa*step(.001,t)):capa(B,iB,cB,1.)*smoothstep(.5,1.,t));
  vec3 k=mix(cA,cB,t);
  float h=humo(p*1.3+vec2(seg*.05,-seg*.03));
  c+=k*h*h*.10*(1.+golpe*1.4)*exp(-length(p-fuente)*.55);
  c+=(hash(gl_FragCoord.xy+fract(seg)*91.)-.5)*.035;
  sale=vec4(c,1.);
}`

const V_HAZ = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D figA,figB; uniform vec4 trA,trB; // escala, y, es linea, sin uso
uniform float t,ar,seg,barrido,golpe,grueso,alto,visto,vel; uniform vec2 fuente; uniform int cono; uniform float n;
out vec2 borde; out float on; out float id; out float lejos;
float h1(float x){ return fract(sin(x*12.9898)*43758.5453); }
vec3 punto(float i){
  int k=int(i);
  vec3 a=texelFetch(figA,ivec2(k,0),0).xyz, b=texelFetch(figB,ivec2(k,0),0).xyz;
  float u=i/n;
  float linea=mix(-alto,alto,abs(fract(u*3.)*2.-1.))+.06;
  vec2 pa=trA.z>.5?vec2(barrido,linea):a.xy*trA.x+vec2(0.,trA.y);
  vec2 pb=trB.z>.5?vec2(barrido,linea):b.xy*trB.x+vec2(0.,trB.y);
  float oa=trA.z>.5?1.:a.z, ob=trB.z>.5?1.:b.z;
  // cada tramo del dibujo cambia a destiempo, y en el medio el haz se desordena
  float m=smoothstep(0.,1.,clamp(t*1.7-.7*h1(floor(i/36.)),0.,1.));
  float lio=trA.z*trB.z>.5?0.:sin(m*3.14159);
  vec2 p=mix(pa,pb,m);
  p+=lio*vec2(sin(u*31.+seg*2.),cos(u*23.-seg*1.7))*.16;
  p.y+=sin(p.x*3.+seg*1.4)*.006+sin(u*210.+seg*30.)*.0035*(golpe+abs(vel));
  return vec3(p,m<.5?oa:ob);
}
void main(){
  float i=float(gl_InstanceID);
  vec3 a=punto(i), b=punto(min(i+1.,n-1.));
  on=a.z*step(i/n,visto); id=i;
  vec2 p;
  if(cono==1){
    p=gl_VertexID==0?fuente:(gl_VertexID==1?a.xy:b.xy);
    lejos=gl_VertexID==0?0.:1.; borde=vec2(0);
  }else{
    vec2 d=b.xy-a.xy; float l=length(d); d=l>1e-5?d/l:vec2(1,0); vec2 nn=vec2(-d.y,d.x);
    float ex=float(gl_VertexID&1), ey=float(gl_VertexID>>1)*2.-1.;
    p=mix(a.xy-d*grueso*.25,b.xy+d*grueso*.25,ex)+nn*ey*grueso; borde=vec2(ex,ey); lejos=1.;
  }
  gl_Position=on<.5?vec4(2.,2.,2.,1.):vec4(p.x/ar,p.y,0.,1.);
}`

const F_HAZ = `${COMUN}
in vec2 borde; in float on; in float id; in float lejos; out vec4 sale;
uniform vec3 color; uniform int cono; uniform float seg,golpe,ar; uniform vec2 res;
void main(){
  if(cono==1){
    vec2 p=(gl_FragCoord.xy/res*2.-1.)*vec2(ar,1.);
    float h=humo(p*2.2+vec2(seg*.16,-seg*.10));
    float rayo=pow(hash(vec2(floor(id/5.),3.)),3.);                 // no todos los haces pegan igual
    float a=(.035+.42*rayo)*smoothstep(.28,.72,h)*(1.05-lejos*.55);
    sale=vec4(color*a*(.55+.75*golpe),1.);
  }else{
    float d=abs(borde.y);
    float nucleo=smoothstep(.20,.08,d), halo=exp(-d*d*9.)*.42*(1.+golpe*.8);
    sale=vec4(mix(color,vec3(1.),.72)*nucleo+color*halo*(1.-d),1.);
  }
}`

export async function crearLaser(
  lienzo: HTMLCanvasElement,
  video: HTMLVideoElement | null,
  pases: Pase[],
  { base = '', alFallar }: { base?: string; alFallar?: () => void } = {},
): Promise<Motor | null> {
  const gl = lienzo.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: !!base })
  if (!gl) return null
  const armar = (v: string, f: string) => {
    const p = gl.createProgram()!
    for (const [tipo, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(tipo)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p))
    const cache = new Map<string, WebGLUniformLocation | null>()
    return {
      p,
      ok: gl.getProgramParameter(p, gl.LINK_STATUS) as boolean,
      u: (n: string) => {
        if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n))
        return cache.get(n)!
      },
    }
  }
  const fondo = armar(V_PLENO, F_FONDO)
  const haz = armar(V_HAZ, F_HAZ)
  if (!fondo.ok || !haz.ok) return null

  const textura = (filtro: number) => {
    const t = gl.createTexture()!
    gl.activeTexture(gl.TEXTURE5)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro)
    return t
  }

  const { n, figuras } = (await (await fetch(`${base}/contornos.json`)).json()) as {
    n: number
    figuras: Record<string, { alto: number; p: number[] }>
  }
  const figs = new Map<string, { tex: WebGLTexture; alto: number }>()
  for (const [k, f] of Object.entries(figuras)) {
    const tex = textura(gl.NEAREST)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB32F, n, 1, 0, gl.RGB, gl.FLOAT, new Float32Array(f.p))
    figs.set(k, { tex, alto: f.alto })
  }

  const imgs = new Map<string, { tex: WebGLTexture; ar: number; pedida: boolean }>()
  for (const { fondo: f } of pases) {
    if (imgs.has(f)) continue
    const tex = textura(gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3))
    imgs.set(f, { tex, ar: 16 / 9, pedida: f === 'video' })
  }
  let vivo = true
  const cargar = async (f: string) => {
    const m = imgs.get(f)!
    if (m.pedida) return
    m.pedida = true
    const im = new Image()
    im.src = base + f
    await im.decode().catch(() => {})
    if (!vivo || !im.naturalWidth) return
    gl.activeTexture(gl.TEXTURE5)
    gl.bindTexture(gl.TEXTURE_2D, m.tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    m.ar = im.naturalWidth / im.naturalHeight
  }
  const perdido = (e: Event) => {
    e.preventDefault()
    vivo = false
    alFallar?.()
  }
  lienzo.addEventListener('webglcontextlost', perdido)

  let desde = -1
  let cuadroVideo = -1
  let lentos = 0
  let calidad = 1

  return {
    cuadro({ s, seg, dt, golpe, vel, px, py }) {
      if (!vivo) return
      lentos = dt > 0.026 ? lentos + 1 : Math.max(0, lentos - 2)
      if (lentos > 45 && calidad > 0.5 && !base) {
        calidad -= 0.17
        lentos = 0
      }
      const dpr = base ? window.devicePixelRatio : Math.min(1.5, window.devicePixelRatio || 1) * calidad
      const W = Math.round(lienzo.clientWidth * dpr)
      const H = Math.round(lienzo.clientHeight * dpr)
      if (lienzo.width !== W || lienzo.height !== H) {
        lienzo.width = W
        lienzo.height = H
      }
      const ar = W / H
      const i = Math.min(pases.length - 2, Math.floor(s))
      const a = pases[i]
      const b = pases[i + 1]
      const t = limitar((s - i - 0.24) / 0.52)
      ;[i, i + 1, i + 2].forEach((k) => pases[k] && cargar(pases[k].fondo))
      if (video && video.readyState >= 2 && video.currentTime !== cuadroVideo && (a.fondo === 'video' || b.fondo === 'video')) {
        cuadroVideo = video.currentTime
        gl.activeTexture(gl.TEXTURE5)
        gl.bindTexture(gl.TEXTURE_2D, imgs.get('video')!.tex)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
      }
      // Al entrar, el láser recorre el logo de punta a punta.
      if (desde < 0) desde = seg
      const visto = base ? 1.01 : Math.min(1.01, (seg - desde) / 1.6)

      const marco: [number, number] = [ar * 0.9, ar > 1 ? 0.74 : 0.6]
      // Con dos fotos seguidas el haz cruza la pantalla; quieto, espera al borde de la que se ve.
      const ancho = (p: Pase) => {
        const q = imgs.get(p.fondo)!.ar
        return Math.min(marco[1] * q, marco[0]) + 0.03
      }
      let barrido = 0
      if (a.foto && b.foto) barrido = -ancho(a) + (ancho(a) + ancho(b)) * tramo(t, 0, 1)
      else if (b.foto) barrido = -ancho(b) + 2 * ancho(b) * tramo(t, 0.35, 1)
      else if (a.foto) barrido = ancho(a)
      if (a.foto && b.foto && t <= 0) barrido = ancho(a)
      if (a.foto && b.foto && t > 0 && t < 0.18) barrido = ancho(a) - (ancho(a) + ancho(a)) * tramo(t, 0, 0.18)
      else if (a.foto && b.foto && t >= 0.18) barrido = -ancho(a) + (ancho(a) + ancho(b)) * tramo(t, 0.18, 1)
      const volviendo = a.foto && b.foto && t > 0 && t < 0.18
      const fuente: [number, number] = [px * ar * 0.35 + Math.sin(seg * 0.35) * 0.12, 1.28 + py * 0.1]

      gl.viewport(0, 0, W, H)
      gl.disable(gl.BLEND)
      gl.useProgram(fondo.p)
      ;[a, b].forEach((p, l) => {
        const m = imgs.get(p.fondo)!
        gl.activeTexture(gl.TEXTURE0 + l)
        gl.bindTexture(gl.TEXTURE_2D, m.tex)
        gl.uniform1i(fondo.u(l ? 'B' : 'A'), l)
        gl.uniform3f(fondo.u(l ? 'iB' : 'iA'), m.ar, p.foto ? 1 : 0, base ? 2 : 1)
        gl.uniform3f(fondo.u(l ? 'cB' : 'cA'), ...p.color)
      })
      gl.uniform1f(fondo.u('t'), volviendo ? 0 : t)
      gl.uniform1f(fondo.u('seg'), seg)
      gl.uniform1f(fondo.u('ar'), ar)
      gl.uniform1f(fondo.u('barrido'), barrido)
      gl.uniform1f(fondo.u('golpe'), golpe)
      gl.uniform2f(fondo.u('marco'), ...marco)
      gl.uniform2f(fondo.u('fuente'), ...fuente)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      gl.useProgram(haz.p)
      ;[a, b].forEach((p, l) => {
        const f = figs.get(p.figura) ?? figs.get('logo')!
        const linea = p.figura === 'linea'
        gl.activeTexture(gl.TEXTURE2 + l)
        gl.bindTexture(gl.TEXTURE_2D, f.tex)
        gl.uniform1i(haz.u(l ? 'figB' : 'figA'), 2 + l)
        const esc = Math.min(ar * 0.88, 0.62 / f.alto)
        gl.uniform4f(haz.u(l ? 'trB' : 'trA'), esc, ar > 1 ? 0.14 : 0.16, linea ? 1 : 0, 0)
      })
      const q = tramo(t, 0, 1)
      gl.uniform3f(haz.u('color'), ...([0, 1, 2].map((k) => a.color[k] * (1 - q) + b.color[k] * q) as [number, number, number]))
      gl.uniform1f(haz.u('t'), t)
      gl.uniform1f(haz.u('ar'), ar)
      gl.uniform1f(haz.u('seg'), seg)
      gl.uniform1f(haz.u('barrido'), barrido)
      gl.uniform1f(haz.u('golpe'), golpe)
      gl.uniform1f(haz.u('vel'), vel)
      gl.uniform1f(haz.u('visto'), visto)
      gl.uniform1f(haz.u('n'), n)
      gl.uniform1f(haz.u('alto'), marco[1])
      gl.uniform1f(haz.u('grueso'), (ar > 1 ? 0.022 : 0.015) * (base ? 1.6 : 1))
      gl.uniform2f(haz.u('fuente'), ...fuente)
      gl.uniform2f(haz.u('res'), W, H)
      gl.uniform1i(haz.u('cono'), 1)
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, n - 1)
      gl.uniform1i(haz.u('cono'), 0)
      // El trazo se queda con lo más brillante: sin esto cada unión entre segmentos se vería como un punto.
      gl.blendEquation(gl.MAX)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n - 1)
      gl.blendEquation(gl.FUNC_ADD)
    },
    destruir() {
      vivo = false
      lienzo.removeEventListener('webglcontextlost', perdido)
      figs.forEach((f) => gl.deleteTexture(f.tex))
      imgs.forEach((f) => gl.deleteTexture(f.tex))
      gl.deleteProgram(fondo.p)
      gl.deleteProgram(haz.p)
    },
  }
}
