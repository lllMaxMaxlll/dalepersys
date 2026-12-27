import { ONDA } from './set-data'

/** Un estado de la mezcla: una foto (aspecto > 0) o un color liso (aspecto 0). */
export type Estado = {
  src?: string
  color: [number, number, number]
  /** Punto horizontal de interés, 0 a 1, para pantallas más angostas que la foto. */
  foco?: number
}

const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A,B,onda;
uniform vec2 res;
uniform vec4 pA,pB; // aspecto, zoom, foco, sin uso
uniform vec3 cA,cB;
uniform float t,dpr;
uniform int modo;
out vec4 sale;

float espejo(float x){ return abs(mod(x+1.,2.)-1.); }
float suave(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }

// Si la foto no llega a cubrir el ancho, se repite espejada como paneles de LED teñidos con su luz.
vec3 foto(sampler2D T,vec4 q,vec3 c,vec2 p){
  if(q.x<=0.) return c;
  float H=res.y, W=H*q.x, cubre=res.x/W;
  if(cubre<=1.35){ float s=max(1.,cubre); W*=s; H*=s; }
  p/=q.y;
  float u=p.x/W+.5;
  if(W>res.x) u+=(clamp(q.z,0.,1.)-.5)*(W-res.x)/W;
  float panel=floor(u);
  vec3 col=texture(T,vec2(espejo(u),espejo(p.y/H+.5))).rgb;
  if(panel!=0. && W<res.x){
    float l=dot(col,vec3(.3,.55,.15));
    col=c*smoothstep(.04,.8,l)*.6;
  }
  return col;
}

vec2 girar(vec2 p,float a){ float s=sin(a),c=cos(a); return mat2(c,-s,s,c)*p; }

vec3 mezcla(vec2 p){
  if(modo==0){ // la onda se abre desde el centro
    float n=max(24.,floor(res.x/(24.*dpr)+.5));
    float i=floor((p.x/res.x+.5)*n);
    float a=texture(onda,vec2((i+.5)/n,.5)).r;
    float h=suave(t*1.75-(1.-a)*.75)*res.y*.5;
    if(abs(p.y)<h) return foto(B,pB,cB,p);
    return foto(A,pA,cA,p-vec2(0.,sign(p.y)*h*.6));
  }
  if(modo==1){ // backspin: surcos que giran hacia atrás, de adentro hacia afuera
    float surco=floor(length(p)/(length(res)*.5)*16.)/16.;
    float e=suave(t*1.6-surco*.6);
    float giro=2.6-surco*.9;
    if(e<.5) return foto(A,pA,cA,girar(p,e*giro));
    return foto(B,pB,cB,girar(p,(e-1.)*giro));
  }
  // corte: franjas que se cruzan
  float k=floor((p.y/res.y+.5)*11.);
  float dir=mod(k,2.)*2.-1.;
  float dem=fract(sin(k*12.9898+4.)*43758.5453);
  float x=p.x+suave(t*1.5-dem*.5)*res.x*dir;
  if(abs(x)<=res.x*.5) return foto(A,pA,cA,vec2(x,p.y));
  return foto(B,pB,cB,vec2(x-dir*res.x,p.y));
}

void main(){
  vec2 p=gl_FragCoord.xy-res*.5;
  float sep=sin(t*3.14159)*res.x*.007;
  vec3 c=mezcla(p);
  if(sep>.5 && cB!=cA){ c.r=mezcla(p+vec2(sep,0.)).r; c.b=mezcla(p-vec2(sep,0.)).b; }
  sale=vec4(c,1.);
}`

export function crearMezcla(lienzo: HTMLCanvasElement, estados: Estado[], alFallar: () => void) {
  const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null

  const compilar = (tipo: number, fuente: string) => {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, fuente)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(prog))
    return null
  }
  gl.useProgram(prog)
  const u = Object.fromEntries(
    ['A', 'B', 'onda', 'res', 'pA', 'pB', 'cA', 'cB', 't', 'dpr', 'modo'].map((n) => [n, gl.getUniformLocation(prog, n)]),
  )
  gl.uniform1i(u.A, 0)
  gl.uniform1i(u.B, 1)
  gl.uniform1i(u.onda, 2)

  const textura = () => {
    const x = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, x)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    return x
  }

  gl.activeTexture(gl.TEXTURE2)
  textura()
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, ONDA.length, 1, 0, gl.RED, gl.UNSIGNED_BYTE,
    new Uint8Array(ONDA.map((v) => Math.round(v * 255))))

  const texturas: (WebGLTexture | null)[] = estados.map(() => null)
  const aspectos = estados.map(() => 0)
  let vivo = true
  let pedido = false

  const cargar = () => {
    if (pedido) return
    pedido = true
    const tope = window.innerWidth < 768 ? 1200 : 2000
    estados.forEach(async (e, i) => {
      if (!e.src) return
      const img = new window.Image()
      img.src = e.src
      try {
        await img.decode()
      } catch {
        return
      }
      if (!vivo) return
      const esc = Math.min(1, tope / Math.max(img.naturalWidth, img.naturalHeight))
      const c = document.createElement('canvas')
      c.width = Math.round(img.naturalWidth * esc)
      c.height = Math.round(img.naturalHeight * esc)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      gl.activeTexture(gl.TEXTURE3)
      texturas[i] = textura()
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      aspectos[i] = c.width / c.height
    })
  }

  const perdido = (e: Event) => {
    e.preventDefault()
    vivo = false
    alFallar()
  }
  lienzo.addEventListener('webglcontextlost', perdido)

  return {
    cargar,
    /** `s` es la posición en la lista de estados; la parte decimal es el avance hacia el siguiente. */
    dibujar(s: number, t: number, modo: number, dpr: number) {
      if (!vivo) return
      const i = Math.min(estados.length - 2, Math.floor(s))
      gl.viewport(0, 0, lienzo.width, lienzo.height)
      gl.uniform2f(u.res, lienzo.width, lienzo.height)
      gl.uniform1f(u.dpr, dpr)
      gl.uniform1f(u.t, t)
      gl.uniform1i(u.modo, modo)
      ;[i, i + 1].forEach((j, lado) => {
        gl.activeTexture(lado ? gl.TEXTURE1 : gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, texturas[j])
        const d = s - j
        gl.uniform4f(lado ? u.pB : u.pA, aspectos[j], 1.07 + d * 0.07, (estados[j].foco ?? 0.5) + d * 0.12, 0)
        gl.uniform3f(lado ? u.cB : u.cA, ...estados[j].color)
      })
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destruir() {
      vivo = false
      lienzo.removeEventListener('webglcontextlost', perdido)
      texturas.forEach((x) => gl.deleteTexture(x))
      gl.deleteProgram(prog)
    },
  }
}
