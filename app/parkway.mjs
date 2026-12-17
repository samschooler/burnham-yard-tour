// Burnham Yard IMP second submission, 17 Aug 2026. PDF pp. 15, 50–51
// supply conceptual alignment. Sections J.1–J.4 (pp. 38–41) supply widths.
// SAP meeting slide 34 informs the green bike paint and tree rows. Curves,
// taper lengths, markings, parking divisions and planting intervals inferred.
import {xy,scale,parkway} from './plan.mjs'

const ft=.3048
const road=[.36,.38,.39],concrete=[.76,.735,.68],bike=[.22,.54,.405]
const parking=[.435,.45,.448],lawn=[.50,.60,.285],gold=[1,.68,.14],white=[.96,.94,.84]
const sides=[-1,1]

// [v,u] down the p.50 crop. In the divided sections this is the centre of
// the reservation, not the line down either of the two carriageways.
const knots=parkway.slice(0,-1).map(([x,y])=>[y,x])
const ramp=(v,a,b)=>{
  const t=Math.max(0,Math.min(1,(v-a)/(b-a)))
  return t*t*(3-2*t)
}
function axis(v) {
  const i=Math.max(1,knots.findIndex(([y])=>y>=v))
  const [y,x]=knots[i-1],[w,u]=knots[i]
  const slope=k=>{
    const prev=knots[k-1],next=knots[k+1]
    if(!prev || !next || (prev[1]-knots[k][1])*(next[1]-knots[k][1])>=0) return 0
    return (next[1]-prev[1])/(next[0]-prev[0])
  }
  const t=(v-y)/(w-y),m=slope(i-1),n=slope(i)
  const a=(n+m)*(w-y)-2*(u-x),b=3*(u-x)-(2*m+n)*(w-y)
  return [x+(u-x)*ramp(v,y,w)+(w-y)*t*(1-t)*((1-t)*m-t*n),
    m+t*(3*a*t+2*b)/(w-y)]
}

// Signed offsets in feet, positive east. Each ruled band is perpendicular
// to the local tangent. Per-side widths interpolate through the two forks.
export function station(v) {
  const [u,dx]=axis(v),[x,y]=xy([u,v])
  const unit=ft/Math.hypot(1,dx)
  const at=d=>[x+d*unit,y+d*dx*unit]
  const north=1-ramp(v,590,750),j2=north*ramp(v,60,190)
  const south=ramp(v,1100,1195)
  const median=45*j2+10*south
  const divider=median+10+j2+south
  const travel=divider+10
  const cycle=travel+6
  const parallel=cycle+8*north
  const step=parallel+2.5*north
  const verge=step+8.5-.5*north
  // J.3 shows an 8 ft walk and a 10 ft walk. Assume 8 ft on the west.
  const west=verge+8+2*(north+south),east=verge+10
  return {v,at,median,divider,travel,cycle,parallel,step,verge,west,east,j2}
}

export function parkwayRoads({strip,place,batches,phase=()=>{}}) {
  const vertices=[]
  function triangle(a,b,c,z,rgb,mat) {
    const area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if(Math.abs(area)<1e-8) return
    for(const p of area>0?[a,b,c]:[a,c,b]) vertices.push(...p,z,0,0,1,...rgb,mat,0,0)
  }
  // Use shared edge stations, so every band meets the next throughout
  // the curved and divided sections without overlapping at the tapers.
  function band(a,b,l,r,z,color,material=0) {
    const p=a.at(l(a)),q=a.at(r(a)),s=b.at(l(b)),t=b.at(r(b))
    triangle(p,s,t,z,color,material)
    triangle(p,t,q,z,color,material)
  }
  const junctions=[23,273,530,786,1039,1385]
  const clear=(v,r)=>junctions.every(y=>Math.abs(y-v)>r)
  for(let v=23;v<1385;v+=2) {
    const a=station(v),b=station(v+2)
    const patch=(l,r,...style)=>band(a,b,l,r,...style)
    patch(p=>-p.median,p=>p.median,.042,lawn,8)
    patch(p=>-5*p.j2,p=>5*p.j2,.046,concrete,5)
    for(const side of sides) {
      const stripe=(l,r,...style)=>patch(p=>side*l(p),p=>side*r(p),...style)
      const paint=(f,w,color)=>stripe(p=>f(p)-w/2,p=>f(p)+w/2,.058,color)
      // J.2 median half: 5 path, 8 landscape, 12 tailgate, 18 parking,
      // 2 roll curb. Interpret both event bands as asphalt.
      stripe(p=>13*p.j2,p=>25*p.j2,.045,parking)
      stripe(p=>25*p.j2,p=>43*p.j2,.045,parking)
      stripe(p=>43*p.j2,p=>45*p.j2,.046,concrete)
      stripe(p=>p.median,p=>p.travel,.047,road)
      stripe(p=>p.travel,p=>p.cycle,.05,bike)
      stripe(p=>p.cycle,p=>p.parallel,.047,parking)
      stripe(p=>p.parallel,p=>p.step,.048,concrete)
      stripe(p=>p.step,p=>p.verge,.044,lawn,8)
      stripe(p=>p.verge,p=>side<0?p.west:p.east,.043,concrete)
      if(v%12<6 && clear(v,12)) paint(p=>p.divider,.34,white)
      if(a.median===0 && b.median===0) paint(()=>.32,.30,gold)
      for(const key of ['travel','cycle']) paint(p=>p[key],.34,white)
    }
  }
  // Phase 1 (IMP p.65). The sections give parking widths, not stall
  // lengths. Use a 10 UV (~6.9 m) example pitch for new parallel bays.
  const pitch=10,paintFt=.34,paintUV=paintFt*ft/scale
  for(const s of sides) {
    // J.1, p.38: one straight bay between the 13th mouth and the fork
    // at v=60. The existing outer bike stripe already marks its edge.
    for(const v of [48,48+pitch]){
      band(station(v),station(v+paintUV),()=>s*26.25,()=>s*33.75,.054,white)
    }
    // Leave J.2's existing tailgate stalls and parallel bays unchanged.
    for(let v=194;v<588;v+=4) {
      if(!clear(v,20)) continue
      const stall=(l,r)=>band(station(v),station(v+.13),()=>s*l,()=>s*r,.054,white)
      stall(25,43)
      if((v-194)%8===0) stall(72,80)
    }
    for(let v=53,i=0;v<=1360;v+=15,i++) {
      if(!clear(v,23)||v>1350||[679,851,971,1141].some(t=>Math.abs(t-v)<11)) continue
      const p=station(v)
      const tree=(d,size)=>place('tree'+(i+(s+1))%3,...p.at(d),size,i,.045)
      if(s!==-1||v!==1268)tree(s*(p.verge+p.step)/2,.97)
      if(p.j2===1) tree(s*9,1.12)
      if(s===1 && v>=1200) tree(0,.96)
    }
  }
  batches.push({vertices:new Float32Array(vertices)})

  // Street sections A, B, C (IMP pp. 22–26). All intersections overlay
  // the continuous north/south bands. Coordinates stop at adjacent modules.
  const across=(l,r,v,w,color,z,off=0,mat=0)=>strip([[l,v],[r,v]],w*ft,color,z,mat,off*ft)
  const crossing=(u,v,span)=>{
    for(let i=-4;i<=4;i++) across(u-span/2,u+span/2,v,1.2,white,.088,i*2.25)
  }
  // IMP pp.23,33. Keep paint in the 8 ft parking bands outside the
  // two 10 ft travel lanes. Leave the 2.5 ft step-outs unpainted.
  function curbside(v,runs){
    for(const s of sides)for(const [l,r] of runs){
      across(l-paintUV/2,r+paintUV/2,v,paintFt,white,.082,s*(10+paintFt/2))
      for(let u=l;u<=r;u+=pitch){
        const point=d=>[u,v+s*d*ft/scale]
        strip([point(10+paintFt),point(17.75)],paintFt*ft,white,.082)
      }
    }
  }
  // 13th: 11 + 10 turn + 11 and paired 6 ft bike lanes.
  across(335,535,23,77,concrete,.07)
  across(335,535,23,32,road,.076)
  for(const s of sides) {
    across(335,535,23,6,bike,.079,s*19)
    for(const d of [16,22]) across(335,535,23,.34,white,.082,s*d)
    across(335,493,23,.33,gold,.082,s*5)
    across(522,535,23,.33,gold,.082,s*5)
  }
  // Extend the Parkway mouth through the south sidewalk at the T.
  across(507-20*ft/scale,507+20*ft/scale,35,24,road,.074)
  for(const s of sides) {
    const u=507+s*23*ft/scale
    strip([[u,33],[u,41]],6*ft,bike,.081)
  }
  crossing(490,23,4)
  crossing(524,23,4)
  // 12th: parked west approach, two 11 ft through lanes, then
  // transition to the 20 ft pedestrian/fire promenade on the east.
  across(260,442,273,73,concrete,.07)
  across(260,436,273,36,parking,.073)
  for(const s of sides) across(260,435,273,8,lawn,.074,s*24.5,8)
  across(442,518,273,55,concrete,.07)
  phase(6)
  across(518,526,273,52,[.81,.77,.7],.07,0,5)
  phase(7)
  across(260,442,273,20,road,.076)
  across(442,518,273,22,road,.076)
  // Break opposite the parcel gap and stop short of both junctions.
  curbside(273,[[296,336],[366,426]])
  // Roundhouse Way west of the Parkway: the straight 36 ft pavement
  // in south.mjs. Stay inside its three verge runs and clear of the
  // western crosswalk at u126 and the streets at u230 and u369.
  curbside(1506,[[135,205],[255,345],[395,445]])
  phase(6)
  across(518,526,273,20,[.63,.56,.47],.076,0,5)
  phase(7)
  // 11th connects only to the adjacent streets, with no RTD crossing.
  // C.1 (p. 25) sets aside parallel parking on both sides of west 11th.
  across(279,442,530,36,parking,.073)
  across(279,442,530,20,road,.076)
  curbside(530,[[295,335],[365,425]])
  across(442,518,530,53,concrete,.07)
  across(442,518,530,20,road,.076)
  phase(6)
  across(518,532,530,53,concrete,.07)
  across(518,532,530,20,road,.076)
  phase(7)
  for(const v of [273,530]) {
    for(const s of sides) {
      const u=487+s*55.5*ft/scale
      strip([[u,v-13],[u,v+13]],21*ft,road,.078)
      const cycle=487+s*69*ft/scale
      strip([[cycle,v-13],[cycle,v+13]],6*ft,bike,.081)
      crossing(487+s*38*ft/scale,v,4)
      if(s===1)phase(6)
      crossing(487+s*80*ft/scale,v,4)
      phase(7)
    }
    across(476,498,v,.32,gold,.082)
  }
  // Close the gap to the eastbound 10th and 9th approaches.
  for(const [u,v] of [[527,786],[524,1039]]) {
    across(u,u+23,v,22,road,.075)
    crossing(u+16,v,4)
  }
}
