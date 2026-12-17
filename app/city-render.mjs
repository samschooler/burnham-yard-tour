import {published} from './publisher.mjs'
import {groundLayers} from './world.mjs'
import {focal} from './camera.mjs'
import {lane,concept} from './plan.mjs'

const vs=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec3 attr;
layout(location=4) in vec4 instance;
uniform vec3 eye,forward,rightDir,upDir,anchor;
uniform float aspect,focal;
uniform bool casting;
uniform float verticalScale;
layout(location=5) in float base;
out vec3 N,C,P,light;
out vec2 uv;
flat out int kind;
void main(){
  float cs=cos(instance.w),sn=sin(instance.w);
  mat2 rot=mat2(cs,sn,-sn,cs);
  P=vec3(rot*pos.xy,pos.z)*instance.z+vec3(instance.xy,0.);
  P.z=P.z*verticalScale+base;
  N=vec3(rot*normal.xy,normal.z/verticalScale);
  C=color;
  uv=attr.yz;
  kind=int(attr.x);
  vec3 q=P-anchor;
  light=vec3((q.x+q.z*.74)/108.,(q.y-q.z*.63)/108.,-q.z/140.);
  if(casting){gl_Position=vec4(light,1.);return;}
  vec3 p=P-eye;
  float d=dot(p,forward);
  // Clip conventionally, then write logarithmic fragment depth.
  float nearZ=.06;
  float farZ=max(4000.,eye.z+3000.);
  gl_Position=vec4(dot(p,rightDir)*focal/aspect,dot(p,upDir)*focal,
    ((farZ+nearZ)*d-2.*farZ*nearZ)/(farZ-nearZ),d);
}`
const skyVS=`#version 300 es
out vec2 ndc;
void main(){
 ndc=vec2((gl_VertexID==1)?3.:-1.,(gl_VertexID==2)?3.:-1.);
 gl_Position=vec4(ndc,1.,1.);
}`
const common=`
precision highp float;
uniform float dusk;
out vec4 frag;
vec3 sun=normalize(vec3(-.74,.63,1.));
vec3 sky(vec3 v){
 float h=max(0.,v.z);
 float glare=pow(max(0.,dot(v,sun)),6.);
 vec3 horizon=mix(vec3(.965,.92,.834),vec3(.963,.69,.49),dusk);
 vec3 zenith=mix(vec3(.32,.59,.82),vec3(.15,.21,.38),dusk);
 return mix(horizon,zenith,sqrt(min(1.,h*1.45)))+glare*vec3(.36,.29,.21);
}
`
const skyFS='#version 300 es\n'+common+`
in vec2 ndc;
uniform vec3 forward,rightDir,upDir;
uniform float aspect,focal;
void main(){frag=vec4(sky(normalize(forward+(ndc.x*aspect*rightDir+ndc.y*upDir)/focal)),1.);}
`
const fs='#version 300 es\n'+common+`
in vec3 N,C,P,light;
in vec2 uv;
flat in int kind;
uniform vec3 eye;
uniform sampler2D ref,movie,game;
uniform highp sampler2DShadow depthMap;
uniform bool textured;
float shadow(){
  vec3 p=light*.5+.5;
  if(any(greaterThan(abs(light),vec3(.992))))return 1.;
  float s=0.;
  for(int i=-1;i<=1;++i)for(int j=-1;j<=1;++j)
    s+=texture(depthMap,p+vec3(vec2(i,j)/vec2(textureSize(depthMap,0)),-.001));
  return mix(s/9.,1.,smoothstep(.77,.99,max(abs(light.x),abs(light.y))));
}
float hash(vec2 p){return fract(sin(dot(p,vec2(31.63,87.34)))*43758.55);}
float noise2(vec2 p){
 vec2 a=floor(p),b=fract(p);
 b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),
            mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);
}
float grout(vec2 p){
 vec2 w=max(fwidth(p),vec2(.001)),dist=abs(fract(p-.5)-.5);
 return (1.-smoothstep(.0,1.,min(dist.x/w.x,dist.y/w.y)))*(1.-smoothstep(.25,.8,max(w.x,w.y)));
}
vec3 sampleArea(vec2 origin,vec2 size,vec2 st){
 return texture(ref,(origin+size*st)/vec2(1224.,689.)).rgb;
}
void main(){
 // Per-fragment log depth retains fine facade relief in distant views.
 // Using the reciprocal clip W also handles triangles cut by the near plane.
 gl_FragDepth=log2(1.+1./gl_FragCoord.w)/15.;
 vec3 n=normalize(N),v=normalize(eye-P),col=C;
 float sunlight=max(0.,dot(n,sun)),ambient=.68+.12*n.z;
 float distanceToEye=length(eye-P);
 if(kind==15){
   vec2 p=2.*uv-1.;
   float r=length(p);
   if(r>.83+.15*cos(5.*atan(p.y,p.x)))discard;
   col=mix(vec3(.98,.685,.18),col,smoothstep(.16,.34,r));
 }
 if(kind==14){
   vec2 p=P.xy/vec2(1.19,3.6);
   col*=.974+.04*hash(floor(p))-.093*grout(p);
 }
 if(kind==16||kind==17){
   float facet=kind==16?uv.x:uv.x*.85;
   float rib=fract(facet/.415);
   col*=1.+(.066*cos(6.283*rib)-.12*step(.92,rib))*(1.-smoothstep(.05,.63,fwidth(facet)));
 }
 if(kind==1){
   vec2 brick=uv/vec2(.234,.082);
   brick.x+=.5*mod(floor(brick.y),2.);
   float a=1.-smoothstep(15.,65.,distanceToEye);
   col*=1.+a*(.1*(hash(floor(brick))-.5)+.16*grout(brick));
   if(textured)col*=mix(vec3(1.),.51+.85*sampleArea(vec2(207,60),vec2(37,193),fract(uv*vec2(1.8,-.43))),a*.65);
 }
 if(kind==5){
   vec2 p=P.xy/vec2(.44,.24);
   p.x+=.5*mod(floor(p.y),2.);
   col*=1.+(.15*(hash(floor(p))-.5)-.22*grout(p))*(1.-smoothstep(10.,48.,distanceToEye));
   if(textured)col*=mix(vec3(1.),.38+1.25*sampleArea(vec2(711,612),vec2(122,56),fract(P.xy/vec2(3.,-2.))),.56);
 }
 if(kind==8)col*=.93+.13*hash(floor(P.xy*15.))*(1.-smoothstep(10.,50.,distanceToEye));
 if(kind==4){sunlight=.47+.46*abs(dot(n,sun));ambient=.69;}
 float s=shadow();
 vec3 shade=mix(vec3(.79,.82,.90),vec3(.65,.64,.75),dusk)*ambient;
 vec3 lit=col*(shade+vec3(.64,.535,.36)*sunlight*s*(1.-.66*dusk));
 if(kind==2||kind==7){
   vec2 st=vec2(uv.x/(kind==2?4.35:3.65),1.-uv.y/(kind==2?4.22:2.75));
   st=clamp(st,0.,1.);
   vec3 room=kind==2 ? sampleArea(vec2(563,306),vec2(62,37),st) : sampleArea(vec2(981,189),vec2(43,45),st);
   if(!textured)room=vec3(.63,.48,.33);
   float windowId=hash(floor(P.xy/5.)+floor(P.z/4.));
   room*=mix(vec3(.64,.72,.76),vec3(1.48,1.22,.96),windowId);
   float fresnel=pow(1.-abs(dot(n,v)),3.);
   vec3 reflection=sky(reflect(-v,n))*(.53+.19*s);
   lit=mix(room*vec3(1.,.92,.8)*(.62+.5*dusk),reflection,.23+.48*fresnel);
 }
 // Real sightlines through the shop. Fine steel lights are filtered
 // at distance, the larger sash members are three-dimensional.
 if(kind==11){
   vec2 st=vec2(dot(P.xy,vec2(-n.y,n.x)),P.z)/.4064;
   float lattice=grout(st)*.59;
   float f=pow(1.-abs(dot(n,v)),3.);
   float warmth=.82+.18*noise2(st*.32);
   vec3 tint=mix(vec3(.57,.72,.81),vec3(1.7,1.12,.56)*warmth,dusk);
   vec3 reflection=sky(reflect(-v,n));
   frag=vec4(mix(tint*.66+reflection*.34,vec3(.105),lattice),.28+.34*f+.31*lattice+.18*dusk);
   return;
 }
 if(kind==12){
   vec2 slab=P.xy/3.68;
   // Subtle cast slab variation inferred from the LDR interior.
   lit*=.92-.18*grout(slab)+.065*(hash(floor(slab))-.5)
        +.135*noise2(P.xy*.93)+.07*noise2(P.xy*8.);
   lit+=vec3(.055,.068,.09)*pow(1.-abs(v.z),4.);
   lit+=vec3(.13,.087,.042)*dusk;
 }
 if(kind==13){
   lit*=1.-.095*grout(P.xy/vec2(.63,4.2));
 }
 if(kind==10){
   vec2 q=P.xy+.35*sin(P.yx*2.3+cos(P.xy*.87));
   float wave=sin(dot(q,vec2(4.1,2.3))+sin(q.y*4.2))+.47*sin(9.1*q.y+q.x*2.);
   vec3 ripple=normalize(vec3(.08*wave,.06*sin(P.x+P.y*5.),1.));
   lit=mix(lit,sky(reflect(-v,ripple)),.18+.46*pow(1.-abs(v.z),3.))+.043*wave;
 }
 if(kind==9){
   vec2 p=vec2(1.-uv.x,uv.y);
   vec2 a=mix(mix(vec2(943.,346.),vec2(1170.,295.),p.x),mix(vec2(943.,224.),vec2(1127.,65.),p.x),p.y);
   vec2 b=mix(mix(vec2(858.,321.),vec2(1133.,279.),p.x),mix(vec2(855.,188.),vec2(1086.,15.),p.x),p.y);
   lit=textured?mix(texture(game,b/vec2(1224.,689.)).rgb,texture(movie,a/vec2(1224.,689.)).rgb,dusk):vec3(.3,.42,.51);
 }
 if(kind==3)lit=vec3(1.,.88,.53);
 float fog=1.-exp(-distanceToEye*.00104/(1.+max(eye.z,0.)*.0045));
 frag=vec4(mix(lit,sky(-v),fog),1.);
}`

export async function cityRenderer(canvas,world) {
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
  if(!gl)throw Error('WebGL 2 required')
  function program(vertex,fragment){
    const p=gl.createProgram()
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(p,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    const uniforms={}
    for(const name of 'eye forward rightDir upDir aspect focal anchor casting ref depthMap dusk textured verticalScale movie game'.split(' '))uniforms[name]=gl.getUniformLocation(p,name)
    return {p,...uniforms}
  }
  const main=program(vs,fs),sky=program(skyVS,skyFS)
  const depth=program(vs,'#version 300 es\nprecision highp float; void main(){}')
  function texture(unit,filter){
    const id=gl.createTexture()
    gl.activeTexture(gl.TEXTURE0+unit)
    gl.bindTexture(gl.TEXTURE_2D,id)
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    return id
  }
  const handheld=matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<800
  const shadowSize=handheld?1024:2048
  const map=texture(1,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
  const fb=gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,map,0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth buffer unavailable')
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  for(const [unit,url] of [[0,lane],[2,concept[3]],[3,concept[4]]]){
  texture(unit,gl.LINEAR_MIPMAP_LINEAR)
  const img=published?null:new Image()
  if(img){
    img.src=url
    await img.decode().catch(()=>{})
  }
  if(!img?.naturalWidth){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]))
    gl.generateMipmap(gl.TEXTURE_2D)
    continue
  }
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
  gl.generateMipmap(gl.TEXTURE_2D)
  }
  const groups=groundLayers(world.batches).map(({vertices,instances,stadium,ground,distant,glazing,december,detailed,parkingOnly,stages})=>{
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12)
    }
    const transform=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,transform)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0]),gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(4)
    gl.vertexAttribPointer(4,4,gl.FLOAT,false,20,0)
    gl.vertexAttribDivisor(4,1)
    gl.enableVertexAttribArray(5)
    gl.vertexAttribPointer(5,1,gl.FLOAT,false,20,16)
    gl.vertexAttribDivisor(5,1)
    return {vao,transform,stadium,ground,distant,glazing,december,detailed,parkingOnly,stages,count:vertices.length/12,instances}
  })
  groups.sort((a,b)=>Number(!!a.glazing)-Number(!!b.glazing))
  let stage=4,height=208,detail=true,route=false,lawnUse=0,anchor=[1e6,1e6,0]
  function draw(eye,shadows,forward,aspect){
    for(const {vao,transform,count,instances,stadium,ground,distant,glazing,december,detailed,parkingOnly,stages} of groups){
      if(stages&&!(stages&stage))continue
      if(parkingOnly&&lawnUse!==2)continue
      if(detailed!==undefined&&detailed!==detail)continue
      if(december!==undefined&&december!==route)continue
      if((ground||glazing)&&shadows)continue
      if(glazing){
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
        gl.depthMask(false)
      }
      if(ground)gl.depthFunc(gl.ALWAYS)
      gl.uniform1f((shadows?depth:main).verticalScale,stadium?height/208:1)
      gl.bindVertexArray(vao)
      let n=1
      if(instances){
        const active=instances.filter(({x,y,type,event,stages})=>{
          if(stages&&!(stages&stage))return false
          if(event>lawnUse)return false
          const dx=x-eye[0],dy=y-eye[1],distance=Math.hypot(dx,dy)
          const range=Math.hypot(distance,eye[2])
          if(type.startsWith('tree')){
            if((range>73)!==!!distant)return false
          }else if(type==='verge'&&range>75)return false
          if(shadows)return distance<154
          if(type==='train'||type==='shelter'||type==='pole')return true
          if(!distant&&range>220)return false
          const along=dx*forward[0]+dy*forward[1]-eye[2]*forward[2]
          return along+16>Math.hypot(distance,eye[2])/Math.sqrt(1+(aspect*aspect+1)/(focal*focal))
        })
        n=active.length
        if(!n)continue
        gl.bindBuffer(gl.ARRAY_BUFFER,transform)
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(active.flatMap(({x,y,size,theta,z})=>[x,y,size,theta,z])),gl.DYNAMIC_DRAW)
      }
      gl.drawArraysInstanced(gl.TRIANGLES,0,count,n)
      if(glazing){gl.depthMask(true);gl.disable(gl.BLEND)}
      if(ground)gl.depthFunc(gl.LESS)
    }
    gl.bindVertexArray(null)
  }
  return (camera,dusk,textured,ft=208)=>{
    if(stage!==world.stage||ft!==height||detail!==world.detailed||route!==world.december||lawnUse!==world.lawnUse){
      stage=world.stage; height=ft;detail=world.detailed;route=world.december;lawnUse=world.lawnUse;anchor=[1e6,1e6,0]
    }
    const ratio=Math.min(handheld?1.25:1.6,devicePixelRatio)
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio)
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
    const {eye,forward,right,up}=camera.pose()
    gl.enable(gl.DEPTH_TEST)
    const point=camera.mode==='walk'?eye:camera.target
    if(Math.hypot(point[0]-anchor[0],point[1]-anchor[1])>28){
      anchor=[point[0],point[1],0]
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
      gl.viewport(0,0,shadowSize,shadowSize)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.useProgram(depth.p)
      gl.uniform1i(depth.casting,1)
      gl.uniform3fv(depth.anchor,anchor)
      draw(anchor,true)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    gl.viewport(0,0,w,h)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    for(const p of [sky,main]){
      gl.useProgram(p.p)
      gl.uniform3fv(p.forward,forward);gl.uniform3fv(p.rightDir,right);gl.uniform3fv(p.upDir,up)
      gl.uniform1f(p.aspect,w/h);gl.uniform1f(p.focal,focal);gl.uniform1f(p.dusk,dusk)
      if(p===sky)gl.drawArrays(gl.TRIANGLES,0,3)
    }
    gl.enable(gl.DEPTH_TEST)
    gl.uniform3fv(main.eye,eye);gl.uniform3fv(main.anchor,anchor)
    gl.uniform1i(main.movie,2);gl.uniform1i(main.game,3)
    gl.uniform1i(main.depthMap,1);gl.uniform1i(main.ref,0);gl.uniform1i(main.textured,!published&&textured)
    draw(eye,false,forward,w/h)
  }
}
