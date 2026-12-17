// Illustrative street tree inspired by the supplied Turntable Lane rendering.
// No surveyed specimen, species identification or site position is implied.
// Local metres, Z up. CCW wood, thin folded leaves (render two-sided).
// Vertex layout: XYZ, normal XYZ, sRGB, material (0 bark / 4 leaf), UV.
const tau=2*Math.PI
const up=[0,0,1]
const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
const sub=(a,b)=>add(a,b,-1)
const unit=a=>{
  const k=1/Math.hypot(...a)
  return [a[0]*k,a[1]*k,a[2]*k]
}
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const radial=(a,r,z=0)=>[r*Math.cos(a),r*Math.sin(a),z]
const mix=(a,b,t)=>add(a,sub(b,a),t)
const tint=([r,g,b],k)=>[r*k,g*k,b*k]

function generator(seed) {
  let state=2166136261
  for (const c of String(seed)) state=Math.imul(state^c.charCodeAt(0),16777619)
  return (low=0,high=1)=>{
    let n=state=(state+0x6d2b79f5)|0
    n=Math.imul(n^(n>>>15),n|1)
    n^=n+Math.imul(n^(n>>>7),n|61)
    return low+(high-low)*((n^(n>>>14))>>>0)/4294967296
  }
}

export function tree(seed=0) {
  const rand=generator(seed)
  // Capped leader, 14 scaffolds with six side branches each, three
  // shoots per side branch and 26 folded blades per shoot.
  const count=12*2*18+14*(6*2*6+6*(4*2*2+3*(3*2+26*2)))
  const out=new Float32Array(count*36)
  let at=0
  function vertex(p,n,rgb,material,u,v) {
    out[at++]=p[0];out[at++]=p[1];out[at++]=p[2]
    out[at++]=n[0];out[at++]=n[1];out[at++]=n[2]
    out[at++]=rgb[0];out[at++]=rgb[1];out[at++]=rgb[2]
    out[at++]=material;out[at++]=u;out[at++]=v
  }
  const bark=tint([.345,.275,.211],rand(.88,1.11))
  const warmth=rand(-.025,.03)
  const phase=rand(0,tau)

  // Transport the ring frame along each taper so the bark grain follows
  // the bends. Longitudinal ridges become shallow flutes at the root flare.
  function branch(points,radii,sides,capped=false) {
    const last=points.length-1
    const grain=Array.from({length:sides},()=>rand(.79,1.14))
    let prev,axis
    for(let j=0;j<=last;j++) {
      const before=Math.max(0,j-1),after=Math.min(last,j+1)
      const span=sub(points[after],points[before])
      const direction=unit(span)
      const taper=(radii[before]-radii[after])/Math.hypot(...span)
      const across=unit(cross(direction,axis??(Math.abs(direction[2])>.8?[1,0,0]:up)))
      axis=cross(across,direction)
      const ring=[]
      for(let k=0;k<=sides;k++) {
        const u=k/sides,angle=u*tau
        const ray=add(tint(axis,Math.cos(angle)),across,Math.sin(angle))
        const flare=points[j][2]<.2 ? (k%2 ? .93 : 1.12) : 1
        const pos=add(points[j],ray,radii[j]*flare)
        if(!points[j][2]) pos[2]=0
        const normal=unit(add(ray,direction,taper))
        const color=tint(bark,grain[k%sides]*rand(.94,1.06))
        ring.push([pos,normal,color,0,u,j/last])
        if(capped && k && (j===0 || j===last)) {
          const n=j===0 ? [0,0,-1] : direction
          vertex(points[j],n,bark,0,.5,.5)
          vertex(ring[j===0?k:k-1][0],n,bark,0,0,0)
          vertex(ring[j===0?k-1:k][0],n,bark,0,1,0)
        }
        if(prev && k) {
          vertex(...prev[k-1]);vertex(...prev[k]);vertex(...ring[k])
          vertex(...prev[k-1]);vertex(...ring[k]);vertex(...ring[k-1])
        }
      }
      prev=ring
    }
  }

  // Two triangles share a raised midrib. Leaves vary in pitch, roll, fold
  // and blade proportions, with a darker attachment and a lit growing tip.
  function blade(base,angle,pitch,size,color) {
    const dir=radial(angle,Math.cos(pitch),Math.sin(pitch))
    const side=radial(angle+Math.PI/2,1)
    const width=unit(add(side,cross(dir,side),rand(-.83,.83)))
    const normal=unit(cross(dir,width))
    const tip=add(base,dir,size)
    const fold=add(add(base,dir,size*rand(.36,.55)),normal,-size*rand(.035,.105))
    const root=tint(color,.81),end=tint(color,1.09)
    const half=size*rand(.24,.37)
    for(const sign of [-1,1]) {
      const p=add(fold,width,sign*half*rand(.9,1.1))
      const n=unit(add(normal,width,sign*.23))
      vertex(base,normal,root,4,.5,0)
      if(sign===1) vertex(tip,normal,end,4,.5,1)
      vertex(p,n,color,4,(sign+1)/2,.46)
      if(sign===-1) vertex(tip,normal,end,4,.5,1)
    }
  }

  function spray(start,azimuth,rise,shade,radius) {
    const tip=add(start,radial(azimuth,rand(.23,.42),rise))
    branch([start,tip],[radius,radius*.25],3)
    const phase=rand(0,tau),scale=rand(.9,1.1)
    for(let k=0;k<26;k++) {
      const t=(k+rand(.1,.95))/26
      const p=mix(start,tip,t)
      const angle=azimuth+Math.sin(k*2.4+phase)*1.85+rand(-.63,.63)
      const pitch=rand(-.96,.59)+rise*.73+t*.16
      const size=scale*rand(.157,.255)*(1-.12*t)
      const exposure=Math.max(0,Math.min(1,(p[2]-3)/5+.14*Math.hypot(p[0],p[1])))
      const hue=warmth+rand(-.035,.04)
      const color=mix([.275+hue,.315,.155],[.64+hue,.636,.295],exposure)
      blade(p,angle,pitch,size,tint(color,shade*rand(.86,1.1)*(.93+.11*t)))
    }
  }

  // A slightly wandering central leader with staggered scaffold limbs.
  // Lower limbs spread, while the youngest shoots grow more upright.
  const spine=[[0,0,0],[0,0,.13],[.005,0,.46],[.014,.005,1.26]]
  const radii=[.195,.147,.119,.108]
  for(let j=0;j<14;j++) {
    const z=2.04+j*.276+rand(-.07,.07)
    const p=add(spine.at(-1),radial(rand(0,tau),rand(.017,.055)))
    spine.push([p[0],p[1],z])
    radii.push(.099-.078*(j/13)**1.25)
  }
  branch(spine,radii,12,true)
  for(let j=0;j<14;j++) {
    const t=j/13,root=spine[j+4]
    const a=phase+j*2.39996+rand(-.23,.23)
    const reach=(1.25+.49*Math.sin(Math.PI*t)-.99*t**4)*rand(.9,1.1)
    const lift=rand(1.18,1.83)-.71*t*t
    const bend=rand(-.34,.34)
    const path=[root],widths=[1,.85,.67,.52,.39,.25,.12]
    for(let k=1;k<=6;k++) {
      const s=k/6
      const angle=a+bend*s+rand(-.09,.09)
      const z=lift*(s+.09*Math.sin(s*tau)+rand(-.028,.028))
      path.push(add(root,radial(angle,reach*s**1.15,z)))
    }
    const taper=widths.map(w=>w*(.058-.033*t))
    branch(path,taper,6)
    for(let k=0;k<6;k++) {
      const node=Math.min(6,k+2),start=path[node]
      const sign=(k+j)%2?1:-1
      const azimuth=a+bend+(k===5?0:sign*rand(.72,1.72))
      const length=rand(.31,.61)*(1-.22*t)
      const rise=rand(.01,.74)+.14*t+(k<3?.15:0)
      const elbow=add(start,radial(azimuth+rand(-.34,.34),length*.56,rise*.38))
      const end=add(start,radial(azimuth,length,rise))
      const base=Math.min(.018-.008*t,taper[node]*.88)
      branch([start,elbow,end],[base,base*.75,base*.52],4)
      const shade=rand(.9,1.12)
      for(let f=-1;f<=1;f++) {
        const angle=azimuth+f*rand(.78,1.55)+rand(-.28,.28)
        spray(f===sign?elbow:end,angle,rand(-.32,.5)+t*.14,shade,base*.39)
      }
    }
  }

  // Normalize each seed about the trunk without flattening crown asymmetry.
  // Apply inverse-transpose scaling to the normals as well.
  let xMin=Infinity,xMax=-Infinity,yMin=Infinity,yMax=-Infinity,top=0
  for(let i=0;i<at;i+=12) {
    xMin=Math.min(xMin,out[i]);xMax=Math.max(xMax,out[i])
    yMin=Math.min(yMin,out[i+1]);yMax=Math.max(yMax,out[i+1])
    top=Math.max(top,out[i+2])
  }
  const xy=5/Math.max(xMax-xMin,yMax-yMin),z=7.5/top
  for(let i=0;i<at;i+=12) {
    out[i]*=xy;out[i+1]*=xy;out[i+2]*=z
    const a=out[i+3]/xy,b=out[i+4]/xy,c=out[i+5]/z
    const norm=1/Math.sqrt(a*a+b*b+c*c)
    out[i+3]=a*norm;out[i+4]=b*norm;out[i+5]=c*norm
  }
  if(at!==out.length) throw Error('Unexpected tree vertex count')
  return out
}

// Low-detail crowns at distance so an aerial view retains the same planting.
export function crown(seed){
  const rnd=generator(seed),out=[]
  const triangle=(a,b,c,color,material)=>{
    const n=unit(cross(sub(b,a),sub(c,a)))
    for(const p of [a,b,c])out.push(...p,...n,...color,material,0,0)
  }
  function stack(x,y,levels,count,col,m){
    let prev
    for(const [r,z] of levels){
      const row=Array.from({length:count},(_,i)=>add([x,y,z],radial(i*tau/count,r*rnd(.91,1.09))))
      if(prev)for(let i=0;i<count;i++){
        const j=(i+1)%count,c=tint(col,rnd(.89,1.1))
        triangle(prev[i],prev[j],row[j],c,m)
        triangle(prev[i],row[j],row[i],c,m)
      }
      prev=row
    }
  }
  stack(0,0,[[.152,0],[.063,5]],5,[.36,.26,.22],0)
  for(let i=0;i<9;i++){
    const a=i*2.4,r=i===8?0:1.19-i*.053,z=i===8?5.95:3.7+i*.28
    stack(r*Math.cos(a),r*Math.sin(a),[[.15,z-1.1],[.94,z-.5],[1.12,z+.2],[.71,z+1],[.07,z+1.52]],6,[.39,.463+i*.011,.152],4)
  }
  return new Float32Array(out)
}

// Grasses, flowers and seed heads along the Mile High Line. One 2 m clump.
export function verge(seed){
  const rnd=generator(seed),out=[]
  function leaf(a,b,c,col){
    const n=unit(cross(sub(b,a),sub(c,a)))
    for(const p of [a,b,c])out.push(...p,...n,...col,4,0,0)
  }
  for(let i=0;i<23;i++){
    const root=[rnd(-.5,.5),rnd(-1,1),.035],h=rnd(.15,.57)
    for(let k=0;k<26;k++){
      const t=rnd(0,tau),base=add(root,radial(t,rnd(.01,.12)))
      const mid=add(base,radial(t,rnd(.03,.16),h*.66)),tip=add(mid,radial(t,rnd(.04,.14),h*rnd(-.22,.52)))
      const w=radial(t+1.57,.022),c=tint([.51,.57,.27],rnd(.62,1.16))
      leaf(sub(base,w),add(base,w),add(mid,w),c)
      leaf(sub(base,w),add(mid,w),sub(mid,w),c)
      leaf(sub(mid,w),add(mid,w),tip,tint(c,1.13))
    }
    const color=i%2?[.71,.49,.88]:[.95,.69,.2]
    for(let k=0;k<6;k++){
      const t=rnd(0,tau),top=add(root,radial(t,rnd(.04,.2),h+.14))
      leaf(root,add(root,[.018,0,0]),top,[.34,.45,.12])
      for(let j=0;j<4;j++)leaf(top,add(top,radial(j*1.57,.04,.05)),add(top,radial(j*1.57+1.57,.042,.08)),color)
    }
  }
  return new Float32Array(out)
}
