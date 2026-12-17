// Broncos community meeting, August 12, 2026, slides 9–11. The paired
// tanks and low block persist, as does the garage along the Mile High Line.
// Slides 9–10 show structured parking on the CoCo pad before the full
// buildout massing. The caller controls visibility. Heights, floor counts,
// bays and finishes are illustrative. No equipment or access layout inferred.
import {sites,xy} from './plan.mjs'
import {paintStalls} from './stalls.mjs'
import {northForms} from './forms-north.mjs'
import {turntableForms} from './forms-turntable.mjs'

const concrete=[.726,.704,.66],rim=[.866,.842,.785],shadow=[.344,.341,.327]
const roof=[.562,.556,.528],steel=[.525,.556,.556],grass=[.512,.61,.33]
const names={24:'Central plant concept',31:'Turntable garage',34:'CoCo-side garage'}
const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)

// Clockwise in scene XY. Offset both adjacent edges equally, including
// the recessed corner on the west edge of the CoCo pad.
function normal([x,y],[u,v]){
  const length=Math.hypot(u-x,v-y)
  return [(y-v)/length,(u-x)/length,0]
}
function inset(ring,d){
  return ring.map((p,i)=>{
    const a=normal(ring.at(i-1),p),b=normal(p,ring[(i+1)%ring.length])
    const t=d/(1+a[0]*b[0]+a[1]*b[1])
    return p.map((x,j)=>x-t*(a[j]+b[j]))
  })
}

export function phaseStructure(id,{cap,quad}){
  function solid(ring,lo,hi,color,mat=0){
    const record=cap(ring,hi,color,mat,true)
    Object.assign(record,{name:names[id],site:id,bottom:lo})
  }
  function walls(ring,lo,hi,color,mat=0){
    ring.forEach((p,i)=>{
      const q=ring[(i+1)%ring.length]
      quad([...p,lo],[...p,hi],[...q,hi],[...q,lo],color,mat,normal(p,q),
        hi-lo,Math.hypot(q[0]-p[0],q[1]-p[1]))
    })
  }
  function lip(ring,z,width,color){
    const inner=inset(ring,width)
    ring.forEach((p,i)=>{
      const j=(i+1)%ring.length
      quad([...p,z],[...inner[i],z],[...inner[j],z],[...ring[j],z],color)
    })
  }

  if(id===24){
    const [yard,north,south,block,upper]=northForms[24]
    cap(yard.ring.map(xy),.038,grass,8)
    for(const drum of [north,south]){
      const ring=drum.ring.map(xy)
      solid(ring,0,20,concrete)
      walls(ring,0,.55,shadow)
      walls(ring,.55,.76,steel)
      walls(ring,.76,19.68,[.825,.832,.8])
      walls(ring,19.68,19.81,steel)
      walls(ring,19.81,20,rim)
      lip(ring,20.018,.34,rim)
    }
    // A shallow step in the broad roof and parallel roof bands follow
    // the oblique view. The drawing does not identify the bands' purpose.
    for(const [part,lo,hi] of [[block,0,6.8],[upper,6.8,10.2]]){
      const ring=part.ring.map(xy)
      solid(ring,lo,hi,roof)
      walls(ring,lo,hi-.48,concrete)
      walls(ring,hi-.48,hi-.34,shadow)
      walls(ring,hi-.34,hi,rim)
      lip(ring,hi+.015,.27,rim)
    }
    for(let v=449;v<513;v+=11){
      const band=[[294,v],[332,v],[332,v+6],[294,v+6]].map(xy)
      walls(band,10.2,10.42,steel)
      cap(band,10.42,[.714,.725,.709])
    }
    return
  }

  // Open sides with recessed piers, rail bands and full-depth slabs.
  // Only the enclosing volume participates in picking and collision.
  function garage(outline,from,to,green=false){
    const ring=outline.map(xy),floor=3.42,base=from*floor,top=to*floor
    solid(ring,base,top,roof,green?14:0)
    cap(ring,base+.055,shadow)
    const angle=id===31?-.256:0
    paintStalls(quad,outline,base+.055,angle)
    const rails=inset(ring,.32),piers=inset(ring,.85)
    for(let i=from;i<to;i++){
      const z=(i+1)*floor
      cap(ring,z-.36,[.46,.448,.422])
      if(i+1<to)cap(ring,z,concrete)
      if(i+1<to||!green)paintStalls(quad,outline,z,angle)
      walls(ring,z-.78,z-.64,shadow)
      walls(ring,z-.64,z-.12,concrete)
      walls(ring,z-.12,z,rim)
      for(const h of [.25,.58,.91])walls(rails,z-floor+h,z-floor+h+.065,shadow)
    }
    lip(ring,top+.016,.28,rim)
    piers.forEach((p,i)=>{
      const q=piers[(i+1)%piers.length]
      const bays=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/7.4))
      for(let j=0;j<bays;j++){
        const [x,y]=mix(p,q,j/bays)
        walls([[x-.29,y+.29],[x+.29,y+.29],[x+.29,y-.29],[x-.29,y-.29]],
          base,top-.36,concrete)
      }
    })
  }
  if(id===31){
    // Retain the lower terrace between the north tip and long bar.
    for(const {ring,from,to,green} of turntableForms[31])garage(ring,from,to,green)
  }else if(id===34){
    garage(sites[34][4].pad,0,3)
  }
}
