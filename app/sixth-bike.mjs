// August IMP 17 (bikeway), 41–42 (J.4 and K.1) and December SAP 86.
// The line, transition, paint and clearances are scene interpretations.
// Stay at grade beneath 6th. The decks and ramps belong to sixth.mjs.
import {xy,scale} from './plan.mjs'
import {osage} from './sixth.mjs'
import {mesh} from './streetlife.mjs'

const ft=.3048,white=[.96,.94,.84],green=[.22,.54,.405],gold=[.979,.77,.34]
const run=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const mix=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x))
const normal=(a,b)=>[(b[1]-a[1])/run(a,b),(a[0]-b[0])/run(a,b)]

// K.1 east of the road centre: two 11 ft lanes, 8.5 ft landscape and
// half of a 12 ft track. Intersect inside offsets and round outside turns.
const offset=36.5*ft/scale
const k1=osage.map((p,i)=>{
  const a=i?normal(osage[i-1],p):normal(p,osage[1])
  const b=i+1<osage.length?normal(p,osage[i+1]):a
  const d=offset/(1+a[0]*b[0]+a[1]*b[1])
  return p.map((v,j)=>v+d*(a[j]+b[j]))
})

// Share J.4's eastern edge pair at its final section. Turn below the
// Turntable block before crossing Osage, then follow its eastern buffer.
const [nx,ny]=normal([486,1385],[487,1660])
const start=[487+nx*34*ft/scale,1660+ny*34*ft/scale]
// Give the ribbon exactly the same first tangent as the J.4 strip. Its
// endpoint normal comes from its first chord in world.strip.
const line=[start,[start[0]-ny*.4,start[1]+nx*.4]]
function bend(b,c,d){
  const a=line.at(-1)
  const n=Math.ceil(Math.max(run(a,b),run(b,c),run(c,d))*scale*3/.27)
  for(let i=1;i<=n;i++){
    const t=i/n,h=1-t
    line.push(a.map((v,j)=>v*h**3+3*b[j]*h*h*t+3*c[j]*h*t*t+d[j]*t**3))
  }
}
// Peel away from the rising westbound ramp before widening, carrying
// one continuous southeast sweep past the southwest corner of the block.
bend([502.04,1669],[506.7,1673],[508,1684])
bend([510.6,1706],[509,1724],[516,1739])
bend([523,1754],[548,1757],[577,1764])
// A straight crossing makes the far edge of Osage visible on approach.
bend([606,1771],[623,1775.1],[643,1777.1])
line.push([666.5,1779.45])
bend([676.5,1780.45],[677.5,1792],[681,1802])
bend([684.5,1812],mix(k1[4],k1[3],.31),mix(k1[4],k1[3],.09))
for(let i=4;i<osage.length-1;i++){
  const p=osage[i],a=normal(osage[i-1],p),b=normal(p,osage[i+1])
  if(a[0]*b[1]<=a[1]*b[0])line.push(k1[i])
  else for(let j=0;j<=12;j++){
    const [x,y]=mix(a,b,j/12),d=offset/Math.hypot(x,y)
    line.push([p[0]+d*x,p[1]+d*y])
  }
}
line.push(k1.at(-1))

// Retain UV coordinates for the overview map. Densify straight runs for
// metre-spaced paint without changing the control line.
export const sixthBikeLine=line
const rows=[{p:line[0],d:0}]
for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],len=run(a,b)*scale,n=Math.ceil(len/.65)
  for(let j=1;j<=n;j++)rows.push({p:mix(a,b,j/n),d:rows.at(-1).d+len/n})
}
const track=rows.map(r=>r.p)
const width=i=>{
  const t=Math.max(0,Math.min(1,(rows[i].d-5)/26))
  return 6*ft*(1+t*t*(3-2*t))
}

// White cycle glyphs, in local forward/side coordinates in each half.
function stencil(g,point,sign){
  const at=(x,y)=>point(sign*x,sign*(.91-y),.058)
  function stroke(x,y,u,v){
    const f=.029/Math.hypot(x-u,y-v),a=(v-y)*f,b=(x-u)*f
    g.quad(at(x+a,y+b),at(u+a,v+b),at(u-a,v-b),at(x-a,y-b),white)
  }
  for(const x of [-.5,.5])for(let i=0;i<16;i++){
    const t=i*Math.PI/8,k=t+Math.PI/8
    stroke(x+.268*Math.cos(t),-.14+.268*Math.sin(t),x+.268*Math.cos(k),-.14+.268*Math.sin(k))
  }
  for(const edge of [[-.5,-.14,-.18,.21],[-.5,-.14,-.04,-.14],[-.04,-.14,-.21,.3],
    [-.32,.3,-.09,.3],[-.18,.21,.31,.21],[-.04,-.14,.31,.21],
    [.5,-.14,.26,.35],[.24,.35,.44,.35]])stroke(...edge)
}

export function sixthBike({strip,batches,place}){
  // Continue the verge between the J.4 pavement and the Osage sidewalk.
  // A flush concrete margin opens gradually as the path leaves the ramp.
  const verge=[.49,.595,.32],slab=[.71,.696,.653]
  const approach=track.slice(0,track.findIndex(([u])=>u>=646))
  // Carry the east edge of the 111 ft J.4 section into the planting.
  const wing=(55.5-34)*ft-4.1
  strip(approach,i=>8.2+2*wing*Math.max(0,1-rows[i].d/21),verge,.025,8)
  strip(approach,i=>width(i)+.46*Math.min(1,rows[i].d/5),slab,.041)
  // K.1 landscape strips flank the cycle track south of the decks. Keep
  // the driveway and the park's east-west connector clear.
  for(const [a,b] of [[1838,2105],[2133,2330]]){
    const run=track.filter(([,v])=>v>=a&&v<=b)
    strip(run,8.5*ft,verge,.034,8,10.25*ft)
    strip(run,6*ft,verge,.034,8,-9*ft)
  }
  // Carry J.4's actual ribbon and both 110 mm edge markings through the
  // seam. Cover the Osage road stripes only at the at-grade crossing.
  strip(track,width,green,.049)
  strip(track.filter(([u])=>u>=643&&u<=668),12*ft,green,.051)
  const g=mesh()
  const edges=track.map((p,i)=>{
    const [x,y]=xy(p),[a,b]=normal(track[i-1]||p,track[i+1]||p)
    const at=r=>[x+r*a,y-r*b,.053]
    const half=width(i)/2
    return [-half,half].map(r=>[at(r-.055),at(r+.055)])
  })
  for(let i=1;i<edges.length;i++)for(let s=0;s<2;s++){
    const [a,b]=edges[i-1][s],[c,d]=edges[i][s]
    g.quad(a,c,d,b,white)
  }
  // Small drifts of flowering grass along the open segment, outside the
  // painted edges and separated from the ramp parapet and road mouth.
  for(let i=0;i<rows.length;i++){
    const {p,d}=rows[i]
    if(d<13||p[0]>630||Math.floor(d/2)===Math.floor(rows[i-1].d/2))continue
    const j=Math.floor(d/2)
    if(j%8>=5)continue
    const [a,b]=normal(track[i-1],track[i+1]),[x,y]=xy(p)
    const r=3
    place?.('verge',x-r*a,y+r*b,.84+.08*Math.sin(j),Math.atan2(-b,a),.025)
  }
  let next=42
  for(let i=1;i<rows.length;i++){
    const {p,d}=rows[i],[u,v]=p
    if(d<33||u>639&&u<672||Math.abs(v-2113)<8)continue
    const [x,y]=xy(p),[a,b]=xy(rows[i-1].p),length=d-rows[i-1].d
    const dx=(x-a)/length,dy=(y-b)/length
    const at=(f,r,z=.056)=>[x+dx*f+dy*r,y+dy*f-dx*r,z]
    // Clip dashes in metres rather than rounding to the next curve sample.
    const start=Math.floor(d/4.8)*4.8-d
    const left=Math.max(-length,start),right=Math.min(0,start+1.6)
    if(right-left>.001)g.quad(at(left,.045),at(right,.045),at(right,-.045),at(left,-.045),gold)
    if(d>=next){
      for(const sign of [-1,1])stencil(g,at,sign)
      next=d+62
    }
  }
  batches.push({vertices:g.finish()})
}
