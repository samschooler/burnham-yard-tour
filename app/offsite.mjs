// North of 8th between Wyandot and Vallejo. Inset from the August IMP
// p. 50 envelope. Follow presentation slides 9–11 for the parking types.
// IMP p. 65 also shades this parcel for Phase 1 vertical development.
// Deck count, construction, stalls and setbacks are illustrative.
import {xy} from './plan.mjs'
import {paintStalls} from './stalls.mjs'

export const offsiteRing=[[-330,1002],[-231,1002],[-231,1209],[-330,1209]]
const pavement=[.493,.494,.482],deck=[.562,.556,.528],concrete=[.726,.704,.66]
const rim=[.866,.842,.785],shade=[.344,.341,.327],steel=[.525,.556,.556]
const footprint=offsiteRing.map(xy)
const [[west,north],,[east,south]]=footprint
const box=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]]
const inset=d=>box(west+d,north-d,east-d,south+d)

export function offsite({cap,quad,phase}){
  const base=.055,rise=3.42,levels=4
  phase(1)
  cap(footprint,base,pavement)
  paintStalls(quad,offsiteRing,base)

  phase(6)
  // One collision and source-picking envelope at the top parking deck.
  // The ground-level lot is unobstructed in the earlier snapshot.
  const garage=cap(footprint,levels*rise,deck,0,true)
  garage.name='Wyandot–Vallejo · Structured parking'
  cap(footprint,base,shade)
  paintStalls(quad,offsiteRing,base)

  // Clockwise rectangles in scene XY, starting at the northwest corner.
  const normals=[[0,1,0],[1,0,0],[0,-1,0],[-1,0,0]]
  function sides(ring,lo,hi,color){
    for(let i=0;i<4;i++){
      const a=ring[i],b=ring[(i+1)%4]
      quad([...a,lo],[...a,hi],[...b,hi],[...b,lo],color,0,normals[i])
    }
  }
  const rail=inset(.32)
  for(let i=1;i<=levels;i++){
    const z=i*rise
    const [a,b,c,d]=footprint.map(p=>[...p,z-.42])
    quad(a,b,c,d,shade,0,[0,0,-1])
    sides(footprint,z-.42,z-.31,shade)
    sides(footprint,z-.31,z,concrete)
    if(i<levels)cap(footprint,z,deck)
    paintStalls(quad,offsiteRing,z)
    sides(footprint,z,z+.19,rim)
    for(const h of [.38,.66,.94])sides(rail,z+h,z+h+.065,steel)
  }

  // Recessed perimeter piers frame the open bays. Keep the parking
  // surfaces free of assumed access ramps or vehicle entrances.
  const piers=inset(.57)
  for(let i=0;i<4;i++){
    const [x,y]=piers[i],[u,v]=piers[(i+1)%4]
    const bays=Math.round(Math.hypot(u-x,v-y)/7.4)
    for(let j=0;j<bays;j++){
      const a=x+(u-x)*j/bays,b=y+(v-y)*j/bays
      const pier=box(a-.27,b+.27,a+.27,b-.27)
      sides(pier,base,levels*rise+1.005,concrete)
      cap(pier,levels*rise+1.005,rim)
    }
  }
  phase(7)
}
