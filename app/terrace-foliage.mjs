// Illustrative Turntable Lane roof planting. Local metres, Z up, soil at 0.
// Each vertex is XYZ, normal, sRGB, material, UV. Render leaves two-sided.
const tau=2*Math.PI
const add=(p,q,k=1)=>p.map((v,i)=>v+k*q[i])
const polar=(a,r,z=0)=>[Math.cos(a)*r,Math.sin(a)*r,z]
const tint=(c,f)=>c.map(v=>v*f)

export function terraceFoliage(seed=1){
  let state=2166136261
  for(const ch of String(seed))state=Math.imul(state^ch.charCodeAt(0),16777619)
  function rand(lo,hi){
    state=(Math.imul(1664525,state)+1013904223)>>>0
    return lo+(hi-lo)*state/4294967296
  }
  const vertices=[]
  function tri(a,b,c,material=4){
    const [x,y,z]=add(b[0],a[0],-1),[u,v,w]=add(c[0],a[0],-1)
    const n=[y*w-z*v,z*u-x*w,x*v-y*u]
    const normal=tint(n,1/Math.hypot(...n))
    for(const [p,rgb,s=0,t=0] of [a,b,c])vertices.push(...p,...normal,...rgb,material,s,t)
  }
  function quad(a,b,c,d,material){
    tri(a,b,c,material)
    tri(a,c,d,material)
  }

  // Three tussocks. Inner blades stand tall, outer blades roll and bend
  // down past the arch. Fit only the grass, preserving round flower heads.
  const blades=[]
  for(let i=-1;i<=1;i++){
    const base=[i*.33,rand(-.04,.04),0],phase=rand(0,tau)
    for(let j=0;j<11;j++){
      const a=phase+j*2.39996+rand(-.14,.14),outer=j/10
      const root=add(base,polar(a,.054*outer))
      const height=(i===0?.54:.43)*rand(.86,1.05)*(1-.38*outer)
      const reach=.04+outer*rand(.13,.205),roll=rand(-.79,.79)
      const width=rand(.011,.019)
      const color=tint(i===0?[.54,.651,.279]:[.433,.574,.225],rand(.83,1.09))
      const edge=(t,r,z,w,shade)=>[-1,1].map(s=>[
        add(add(root,polar(a,r*reach,z*height)),polar(a+tau/4+t*roll,s*w*width)),
        tint(color,shade)])
      blades.push([...edge(0,0,0,.49,.57),...edge(.4,.13,.49,1,.89),
        ...edge(.76,.52,.85,.65,1.04),
        [add(root,polar(a+.12*roll,reach,height*(1-.34*outer**2))),tint(color,1.19)]])
    }
  }
  const points=blades.flat().map(([p])=>p)
  for(const [axis,span] of [1,.45,.55].entries()){
    const values=points.map(p=>p[axis]),lo=Math.min(...values),hi=Math.max(...values)
    for(const p of points)p[axis]=span*((p[axis]-lo)/(hi-lo)-(axis===2?0:.5))
  }
  for(const [a,b,c,d,e,f,tip] of blades){
    quad(a,b,d,c)
    quad(c,d,f,e)
    tri(e,f,tip)
  }

  // Two staggered rows of low flowering shoots. Paired stem ribbons
  // support spiralling leaves, each folded along its raised midrib.
  for(let i=0;i<8;i++){
    const side=i%2?1:-1,phase=rand(0,tau)
    const root=[(i-3.5)*.096+rand(-.012,.012),side*rand(.056,.087),0]
    const stem=[rand(-.024,.024),side*rand(.008,.024),rand(.214,.343)]
    const top=add(root,stem),green=tint([.282,.486,.208],rand(.85,1.09))
    const flower=i%3===1?[1,.739,.327]:i%3===2?[.965,.688,.662]:[1,.957,.804]
    const radius=rand(.019,.028)
    for(const a of [phase,phase+tau/4]){
      const edge=polar(a,.003)
      quad([add(root,edge,-1),green],[add(root,edge),green],
        [add(top,edge),green],[add(top,edge,-1),green])
      const corner=(u,v)=>[add(top,polar(a,(2*u-1)*radius,(2*v-1)*radius)),flower,u,v]
      quad(corner(0,0),corner(1,0),corner(1,1),corner(0,1),15)
    }
    for(let j=0;j<8;j++){
      const t=.08+j*.095,a=phase+2.39996*j
      const start=add(root,stem,t),length=rand(.073,.111)*(1-.34*t)
      const tip=add(start,polar(a,length,length*(.27+.64*t)))
      const mid=add(start,polar(a,.47*length,.34*length*t))
      const width=polar(a+tau/4,length*.32,rand(-.011,.011))
      const base=[start,tint(green,.69)],end=[tip,tint(green,1.36)]
      tri(base,end,[add(mid,width),green])
      tri(base,[add(mid,width,-1),tint(green,.88)],end)
    }
  }
  // 33 blades × 5 plus 8 shoots × (4 stem + 16 leaf + 4 flower).
  return new Float32Array(vertices)
}
