// IMP Exhibit 3.04, p. 18. Primary paths through the gaps on pp. 9/50.
// The arrow widths aren't dimensions. Grade, paving, contrast markings
// and refuge details illustrate continuity without assigning a signal.
import {xy,uv} from './plan.mjs'
import {plazaWalks} from './concourse.mjs'
import {station} from './parkway.mjs'
export const radials=[
  {v:679,slope:-.38,west:[450,699],east:[[527,668],[588,646]]},
  {v:851,slope:.255,west:[469,833],east:[[565,860],[604,870],[629,877]]},
  {v:971,slope:-.20,west:[469,985],east:[[565,965],[599,956],[616,952]]}
]
const paving=[.857,.801,.719],band=[.506,.458,.415],white=[.974,.954,.855]
function path({v,slope,west,east}){
  // Intersect the skew approach with each edge of the actual swept ROW.
  const p=station(v),[u]=uv(p.at(0))
  const point=d=>{
    let t=v
    for(let i=0;i<8;i++){
      const [x,y]=uv(station(t).at(d))
      t+=v+slope*(x-u)-y
    }
    return uv(station(t).at(d))
  }
  return [west,point(-p.cycle),point(p.cycle),...east]
}
export const walks=radials.map(path)
export function stadiumWalks({strip,place}){
  // Both rows follow the same east edge used to sweep the promenade.
  const apron=plazaWalks[0].filter(([u])=>u>=456)
  strip(apron,11.3,paving,.029,5)
  for(const s of [-1,1]){
    strip(apron,.2,band,.031,0,s*4.98)
    let distance=0,next=24
    for(let i=1;i<apron.length;i++){
      const [x,y]=xy(apron[i-1]),[a,b]=xy(apron[i])
      const dx=a-x,dy=b-y,l=Math.hypot(dx,dy)
      for(;next<distance+l;next+=11){
        const t=(next-distance)/l
        const [u,v]=uv([x+t*dx-s*5.65*dy/l,y+t*dy+s*5.65*dx/l])
        if(v<795||v>1058||Math.abs(v-835)<12||Math.abs(v-983)<12)continue
        place('tree'+i%3,...xy([u,v]),.96,next,.034)
      }
      distance+=l
    }
  }
  walks.forEach(([west,a,b,...east],i)=>{
    for(const points of [[west,a],[b,...east]]){
      strip(points,5.25,paving,.069,5)
      for(const side of [-1,1])strip(points,.14,band,.071,0,side*2.43)
    }
    const len=Math.hypot(...xy(b).map((v,j)=>v-xy(a)[j]))
    const n=Math.round(len/.94)
    const at=t=>a.map((v,k)=>v+(b[k]-v)*t)
    if(i===0){
      const m=station(radials[i].v).median*.3048/len
      strip([at(.5-m),at(.5+m)],5.25,paving,.073,5)
    }
    for(let k=0;k<n;k++)strip([at((k+.23)/n),at((k+.77)/n)],4.9,white,.077)
    for(const t of [0,1]){
      const d=(t?1:-1)/len
      strip([at(t+.14*d),at(t+.7*d)],4.7,[.96,.658,.195],.079)
    }
    for(const t of [.19,.69])place('ped'+((i*2+(t>.5?1:0))%6),...xy(at(t)),1,t>.5?1.4:-1.4,.079)
  })
  // Shared street ends at the Parkway. No stripe across the southern median.
  strip([[506,1148],[590,1178],[654,1178]],8,[.746,.679,.591],.048,5)
}
