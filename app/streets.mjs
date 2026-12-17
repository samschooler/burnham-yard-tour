// Protomaps Basemap, z15 roads · © OpenStreetMap contributors · ODbL.
// Local OSM replication time, not a survey date. Display attribution with
// the scene. Centerlines use the approximate IMP registration. Full widths
// and sidewalk presence are illustrative. Grade separations are unavailable.
import {boundary,xy} from './plan.mjs'
import {toPlan} from './registration.mjs'
import {bounds} from './geometry.mjs'
import {replacedHighway} from './sixth-edges.mjs'

const site=boundary.map(xy)
const {left,right,bottom,top}=bounds(site)
const margin=300 // across the surrounding roofprint context, in plan metres
const classes={
  // [named asphalt width, unnamed width, sidewalk width on each side]
  highway:[11,5,0],
  major_road:[11.5,5,2.2],
  minor_road:[7.2,3.6,1.65]
}
const walk=1,curb=2,road=3,excluded=4
const surfaces=[
  null,
  [.005,.73,.71,.665],
  [.005,.85,.825,.77],
  [.008,.39,.42,.435]
]
const windows=[[-747,1215,-630,1260],[525,1,737,39],[566,258,723,288]]
const project=p=>xy(toPlan(p))
const tileCorner=(x,y)=>[x/32768*360-180,Math.atan(Math.sinh(Math.PI*(1-y/16384)))*180/Math.PI]

// Trim tile buffers before widening, so duplicate ends cannot create
// extra spurs. Use the same segment clipping for the neighborhood extent.
function clip([x,y],[u,v],xmin,ymin,xmax,ymax) {
  let lo=0,hi=1
  const dx=u-x,dy=v-y
  for(const [p,d,min,max] of [[x,dx,xmin,xmax],[y,dy,ymin,ymax]]) {
    if(!d) {
      if(p<min || p>max) return
    } else {
      const a=(min-p)/d,b=(max-p)/d
      lo=Math.max(lo,Math.min(a,b))
      hi=Math.min(hi,Math.max(a,b))
    }
  }
  if(hi>lo) return [[x+dx*lo,y+dy*lo],[x+dx*hi,y+dy*hi]]
}

// A rounded strip around each source segment. The union below handles
// bends, tile joins and multi-way crossings without overlapping faces.
function strip([x,y],[u,v],r) {
  const angle=Math.atan2(v-y,u-x)
  const points=[]
  for(let end=0;end<2;end++) for(let i=0;i<=6;i++) {
    const a=angle+Math.PI*(end+.5+i/6)
    points.push([(end?u:x)+r*Math.cos(a),(end?v:y)+r*Math.sin(a)])
  }
  return points
}

function edgesFor(tiles) {
  const edges=[]
  function ring(points,kind) {
    let sum=0
    for(let i=0;i<points.length;i++) {
      const [x,y]=points[i],[u,v]=points[(i+1)%points.length]
      sum+=x*v-u*y
    }
    for(let i=0;i<points.length;i++) {
      const [x,y]=points[i],[u,v]=points[(i+1)%points.length]
      if(Math.abs(x-u)<1e-9) continue
      edges.push({lo:Math.min(x,u),hi:Math.max(x,u),bottom:Math.min(y,v),top:Math.max(y,v),
        x,y,slope:(v-y)/(u-x),kind,delta:Math.sign((u-x)*sum)})
    }
  }
  ring(site,excluded)
  for(const [l,t,r,b] of windows) ring([[l,t],[r,t],[r,b],[l,b]].map(xy),excluded)
  for(const {x,y,lines} of tiles) {
    const [west,north]=tileCorner(x,y),[east,south]=tileCorner(x+1,y+1)
    for(const [kind,name,path] of lines) {
      if(!Object.hasOwn(classes,kind)) continue
      const [named,unnamed,paving]=classes[kind]
      const radius=(name?named:unnamed)/2
      for(let i=1;i<path.length;i++) {
        const core=clip(path[i-1],path[i],west,south,east,north)
        if(!core) continue
        const span=clip(project(core[0]),project(core[1]),Math.min(left-margin,xy([-1120,0])[0]),bottom-margin,right+margin,top+margin)
        if(!span) continue
        // Replace the central freeway runs with grade-separated meshes.
        // Preserve approach pavement behind the first and last stations.
        if(name==='North Valley Highway'&&span.every(([x,y])=>x<xy([-300,0])[0]&&y<xy([0,940])[1]&&y>xy([0,1540])[1]))continue
        if(kind==='highway'&&replacedHighway(name,span))continue
        ring(strip(...span,radius),road)
        if(name && paving) {
          ring(strip(...span,radius+.2),curb)
          ring(strip(...span,radius+paving),walk)
        }
      }
    }
  }
  return edges
}

const at=(edge,x)=>edge.y+(x-edge.x)*edge.slope

// Between endpoint and intersection events the vertical order of all
// edges is fixed. Sweep from south to north, prioritizing exclusions,
// then asphalt, curb and sidewalk. This clips the complete paved surface
// against the concave boundary, including the two open trench windows.
function mesh(edges) {
  edges.sort((a,b)=>a.lo-b.lo)
  const cuts=new Set()
  let active=[]
  for(const a of edges) {
    cuts.add(a.lo)
    cuts.add(a.hi)
    active=active.filter(b=>b.hi>a.lo)
    for(const b of active) {
      if(a.bottom>b.top || b.bottom>a.top || a.slope===b.slope) continue
      const x=a.lo+(at(b,a.lo)-at(a,a.lo))/(a.slope-b.slope)
      if(x>a.lo && x<Math.min(a.hi,b.hi)) cuts.add(x)
    }
    active.push(a)
  }
  const events=[...cuts].sort((a,b)=>a-b)
  const vertices=[]
  function emit({lower,upper,lo,hi,kind}) {
    const [z,r,g,b]=surfaces[kind]
    const point=(e,x)=>[Math.fround(x),Math.fround(at(e,x)),z,0,0,1,r,g,b,0,0,0]
    const a=point(lower,lo),d=point(upper,lo),p=point(lower,hi),q=point(upper,hi)
    if(a[0]>=p[0]) return
    if(p[1]<q[1]) vertices.push(...a,...p,...q)
    if(a[1]<d[1]) vertices.push(...a,...q,...d)
  }
  // Coalesce unchanged spans across unrelated events on distant blocks.
  let previous=new Map(),cursor=0
  active=[]
  for(let i=1;i<events.length;i++) {
    const lo=events[i-1],hi=events[i],mid=(lo+hi)/2
    if(hi-lo<1e-10) continue
    while(cursor<edges.length && edges[cursor].lo<=lo) active.push(edges[cursor++])
    active=active.filter(e=>e.hi>=hi)
    for(const e of active) e.level=at(e,mid)
    active.sort((a,b)=>a.level-b.level)
    const next=new Map(),counts=[0,0,0,0,0]
    let lower,kind=0
    for(const e of active) {
      counts[e.kind]+=e.delta
      let layer=excluded
      while(layer && !counts[layer]) layer--
      if(layer===kind) continue
      if(kind && kind!==excluded && lower.level<e.level) {
        const span=previous.get(lower)
        if(span && span.upper===e && span.kind===kind) {
          previous.delete(lower)
          span.hi=hi
          next.set(lower,span)
        } else next.set(lower,{lower,upper:e,lo,hi,kind})
      }
      kind=layer
      lower=e
    }
    for(const span of previous.values()) emit(span)
    previous=next
  }
  for(const span of previous.values()) emit(span)
  return new Float32Array(vertices)
}

export async function streets() {
  const response=await fetch('./protomaps.json')
  if(!response.ok) throw Error('Local Protomaps roads unavailable')
  const {tiles,osmReplication,attribution}=await response.json()
  if(osmReplication!=='2026-12-16T04:00:00Z' || !/Protomaps.*© OpenStreetMap contributors.*ODbL/.test(attribution) ||
     !Array.isArray(tiles) || tiles.length!==16 || new Set(tiles.map(({x,y})=>x+','+y)).size!==16 ||
     tiles.some(({x,y,lines})=>!Number.isInteger(x) || !Number.isInteger(y) ||
       x<6824 || x>6827 || y<12435 || y>12438 || !Array.isArray(lines) || !lines.length))
    throw Error('Unexpected Protomaps source or coverage')
  return {vertices:mesh(edgesFor(tiles))}
}
