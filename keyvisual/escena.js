"use strict";(()=>{var S=(i,d=0,p=1)=>Math.min(p,Math.max(d,i)),A=(i,d,p)=>{let c=S((i-d)/(p-d));return c*c*(3-2*c)};var j=`#version 300 es
precision highp float; precision highp int;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float humo(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*ruido(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }
`,Q=`#version 300 es
out vec2 q; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); q=p*2.-1.; gl_Position=vec4(q,0.,1.); }`,ee=`${j}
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
}`,oe=`#version 300 es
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
}`,te=`${j}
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
}`;async function z(i,d,p,{base:c="",alFallar:M}={}){let e=i.getContext("webgl2",{alpha:!1,antialias:!0,preserveDrawingBuffer:!!c});if(!e)return null;let G=(o,r)=>{let n=e.createProgram();for(let[v,X]of[[e.VERTEX_SHADER,o],[e.FRAGMENT_SHADER,r]]){let E=e.createShader(v);e.shaderSource(E,X),e.compileShader(E),e.getShaderParameter(E,e.COMPILE_STATUS)||console.error(e.getShaderInfoLog(E)),e.attachShader(n,E)}e.linkProgram(n),e.getProgramParameter(n,e.LINK_STATUS)||console.error(e.getProgramInfoLog(n));let b=new Map;return{p:n,ok:e.getProgramParameter(n,e.LINK_STATUS),u:v=>(b.has(v)||b.set(v,e.getUniformLocation(n,v)),b.get(v))}},u=G(Q,ee),t=G(oe,te);if(!u.ok||!t.ok)return null;let F=o=>{let r=e.createTexture();return e.activeTexture(e.TEXTURE5),e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,o),r},{n:I,figuras:H}=await(await fetch(`${c}/contornos.json`)).json(),P=new Map;for(let[o,r]of Object.entries(H)){let n=F(e.NEAREST);e.texImage2D(e.TEXTURE_2D,0,e.RGB32F,I,1,0,e.RGB,e.FLOAT,new Float32Array(r.p)),P.set(o,{tex:n,alto:r.alto})}let h=new Map;for(let{fondo:o}of p){if(h.has(o))continue;let r=F(e.LINEAR);e.texImage2D(e.TEXTURE_2D,0,e.RGB,1,1,0,e.RGB,e.UNSIGNED_BYTE,new Uint8Array(3)),h.set(o,{tex:r,ar:16/9,pedida:o==="video"})}let U=!0,Y=async o=>{let r=h.get(o);if(r.pedida)return;r.pedida=!0;let n=new Image;n.src=c+o,await n.decode().catch(()=>{}),!(!U||!n.naturalWidth)&&(e.activeTexture(e.TEXTURE5),e.bindTexture(e.TEXTURE_2D,r.tex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGB,e.RGB,e.UNSIGNED_BYTE,n),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),r.ar=n.naturalWidth/n.naturalHeight)},q=o=>{o.preventDefault(),U=!1,M?.()};i.addEventListener("webglcontextlost",q);let w=-1,V=-1,R=0,N=1;return{cuadro({s:o,seg:r,dt:n,golpe:b,vel:v,px:X,py:E}){if(!U)return;R=n>.026?R+1:Math.max(0,R-2),R>45&&N>.5&&!c&&(N-=.17,R=0);let C=c?window.devicePixelRatio:Math.min(1.5,window.devicePixelRatio||1)*N,y=Math.round(i.clientWidth*C),D=Math.round(i.clientHeight*C);(i.width!==y||i.height!==D)&&(i.width=y,i.height=D);let x=y/D,_=Math.min(p.length-2,Math.floor(o)),a=p[_],f=p[_+1],l=S((o-_-.24)/.52);[_,_+1,_+2].forEach(s=>p[s]&&Y(p[s].fondo)),d&&d.readyState>=2&&d.currentTime!==V&&(a.fondo==="video"||f.fondo==="video")&&(V=d.currentTime,e.activeTexture(e.TEXTURE5),e.bindTexture(e.TEXTURE_2D,h.get("video").tex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGB,e.RGB,e.UNSIGNED_BYTE,d)),w<0&&(w=r);let K=c?1.01:Math.min(1.01,(r-w)/1.6),L=[x*.9,x>1?.74:.6],m=s=>{let g=h.get(s.fondo).ar;return Math.min(L[1]*g,L[0])+.03},T=0;a.foto&&f.foto?T=-m(a)+(m(a)+m(f))*A(l,0,1):f.foto?T=-m(f)+2*m(f)*A(l,.35,1):a.foto&&(T=m(a)),a.foto&&f.foto&&l<=0&&(T=m(a)),a.foto&&f.foto&&l>0&&l<.18?T=m(a)-(m(a)+m(a))*A(l,0,.18):a.foto&&f.foto&&l>=.18&&(T=-m(a)+(m(a)+m(f))*A(l,.18,1));let $=a.foto&&f.foto&&l>0&&l<.18,O=[X*x*.35+Math.sin(r*.35)*.12,1.28+E*.1];e.viewport(0,0,y,D),e.disable(e.BLEND),e.useProgram(u.p),[a,f].forEach((s,g)=>{let B=h.get(s.fondo);e.activeTexture(e.TEXTURE0+g),e.bindTexture(e.TEXTURE_2D,B.tex),e.uniform1i(u.u(g?"B":"A"),g),e.uniform3f(u.u(g?"iB":"iA"),B.ar,s.foto?1:0,c?2:1),e.uniform3f(u.u(g?"cB":"cA"),...s.color)}),e.uniform1f(u.u("t"),$?0:l),e.uniform1f(u.u("seg"),r),e.uniform1f(u.u("ar"),x),e.uniform1f(u.u("barrido"),T),e.uniform1f(u.u("golpe"),b),e.uniform2f(u.u("marco"),...L),e.uniform2f(u.u("fuente"),...O),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(t.p),[a,f].forEach((s,g)=>{let B=P.get(s.figura)??P.get("logo"),Z=s.figura==="linea";e.activeTexture(e.TEXTURE2+g),e.bindTexture(e.TEXTURE_2D,B.tex),e.uniform1i(t.u(g?"figB":"figA"),2+g);let J=Math.min(x*.88,.62/B.alto);e.uniform4f(t.u(g?"trB":"trA"),J,x>1?.14:.16,Z?1:0,0)});let W=A(l,0,1);e.uniform3f(t.u("color"),...[0,1,2].map(s=>a.color[s]*(1-W)+f.color[s]*W)),e.uniform1f(t.u("t"),l),e.uniform1f(t.u("ar"),x),e.uniform1f(t.u("seg"),r),e.uniform1f(t.u("barrido"),T),e.uniform1f(t.u("golpe"),b),e.uniform1f(t.u("vel"),v),e.uniform1f(t.u("visto"),K),e.uniform1f(t.u("n"),I),e.uniform1f(t.u("alto"),L[1]),e.uniform1f(t.u("grueso"),(x>1?.022:.015)*(c?1.6:1)),e.uniform2f(t.u("fuente"),...O),e.uniform2f(t.u("res"),y,D),e.uniform1i(t.u("cono"),1),e.drawArraysInstanced(e.TRIANGLES,0,3,I-1),e.uniform1i(t.u("cono"),0),e.blendEquation(e.MAX),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,I-1),e.blendEquation(e.FUNC_ADD)},destruir(){U=!1,i.removeEventListener("webglcontextlost",q),P.forEach(o=>e.deleteTexture(o.tex)),h.forEach(o=>e.deleteTexture(o.tex)),e.deleteProgram(u.p),e.deleteProgram(t.p)}}}var re={seg:5,dt:.016,vel:0,px:0,py:0};async function ae(i,d,p){for(let c=0;c<8;c++)i.cuadro({...re,s:d,golpe:p}),await new Promise(M=>setTimeout(M,120));await document.fonts.ready,document.title+=" ok"}var ne=document.querySelector("canvas"),k={figura:"logo",color:[.1,1,.22],fondo:"/foto-6.jpg"};z(ne,null,[k,k],{base:"../public"}).then(i=>ae(i,0,1));})();
