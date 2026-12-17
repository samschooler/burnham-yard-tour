// Denver Building Outlines 2022 in the approximate IMP paper frame.
// These are dated roof-eave observations with level caps above a flat datum.
// Omissions near the conceptual perimeter do not imply demolition.
import {published} from './publisher.mjs'
import {bounds,buildMesh,occupied,prepare} from './geometry.mjs'
import {boundary,xy} from './plan.mjs'
import {toPlan} from './registration.mjs'
import {catalog} from './sources.mjs'

const source='../data/derived/building-outlines-2022/burnham-yard-building-outlines-2022.geojson'
const perimeter=boundary.map(xy)
perimeter.push(perimeter[0])
// occupied uses closed rings and ignores zero-height objects. Treat both
// footprints as filled for clearance, even for a flat foundation record.
const site=[{parts:[[perimeter]],box:bounds(perimeter),height:1}]
const clearance=5, outerLimit=250

function side([x,y],[u,v],[a,b]) {
  return (u-x)*(b-y)-(v-y)*(a-x)
}

export function inContext(record) {
  // Reject whole records at both limits. Check endpoint to segment distance
  // in BOTH directions: a long wall can pass close to a perimeter corner
  // even when its two ends are far away. Also catch complete containment.
  const footprint=[{...record,height:1}]
  for(const rings of record.parts) for(const ring of rings) {
    for(let i=1;i<ring.length;i++) {
      const a=ring[i-1],b=ring[i]
      if(!occupied(site,...a,outerLimit) || occupied(site,...a,clearance)) return false
      // Proper crossings can have no endpoint near the other segment.
      // Touching and collinear overlaps are covered by the distance tests.
      for(let j=1;j<perimeter.length;j++) {
        const c=perimeter[j-1],d=perimeter[j]
        if(side(a,b,c)*side(a,b,d)<0 && side(c,d,a)*side(c,d,b)<0) return false
      }
    }
  }
  return !perimeter.some(p=>occupied(footprint,...p,clearance))
}

function projectRecord(record,frame) {
  let area=0
  const parts=record.parts.map(rings=>rings.map((ring,index)=>{
    const points=ring.map(p=>xy(toPlan(frame.unproject(p))))
    let twice=0
    for(let i=1;i<points.length;i++) {
      const [x,y]=points[i-1],[u,v]=points[i]
      twice+=x*v-y*u
    }
    // buildMesh faces the wall to the right of each directed edge.
    // Traverse the exterior counterclockwise and the courtyards clockwise.
    if((twice>0)!==(index===0)) points.reverse()
    area+=(index===0?1:-1)*Math.abs(twice)/2
    return points
  }))
  return {...record,parts,area,box:bounds(parts.flat(2))}
}

function interleave(faces) {
  const vertices=new Float32Array(faces.length/5*12)
  const wall=[.79,.754,.691],roof=[.56,.635,.672]
  let at=0
  // Calculate normals after conversion to float32, as drawn. buildMesh
  // drops collapsed triangles and triangulates roof holes by even-odd fill.
  for(let i=0;i<faces.length;i+=15) {
    const x=faces[i],y=faces[i+1],z=faces[i+2]
    const ax=faces[i+5]-x,ay=faces[i+6]-y,az=faces[i+7]-z
    const bx=faces[i+10]-x,by=faces[i+11]-y,bz=faces[i+12]-z
    const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
    const length=Math.hypot(nx,ny,nz)
    const rgb=nz>0?roof:wall
    for(let j=i;j<i+15;j+=5) {
      vertices[at++]=faces[j]
      vertices[at++]=faces[j+1]
      vertices[at++]=faces[j+2]
      vertices[at++]=nx/length
      vertices[at++]=ny/length
      vertices[at++]=nz/length
      vertices.set(rgb,at)
      at+=6 // RGB followed by zero diffuse material and unused UV
    }
  }
  return vertices
}

export async function context({fullBuildout=false}={}) {
  if(published){
    const response=await fetch('./context.json')
    if(!response.ok)throw Error('Surrounding map unavailable')
    const records=(await response.json()).map(r=>({...r,box:bounds(r.parts.flat(2))}))
    const vertices=interleave(buildMesh(records).faces)
    return {vertices,count:vertices.length/12,records}
  }
  const response=await fetch(source)
  if(!response.ok) throw Error('Local 2022 roofprints unavailable')
  const data=await response.json()
  const meta=data.metadata
  if(meta?.observation_year!==2022 || meta.source_url!==catalog ||
    meta.epistemic_category!=='vector_roofprint_observation' || meta.feature_count!==data.features.length)
    throw Error('Unrecognized Denver roofprint subset')
  const survey=prepare(data)
  // The phase-switching proposal uses one shared context mesh. Both the
  // early paving and later garages overlap these dated envelopes. Hiding
  // whole records in that view makes no claim about demolition.
  const reserved=fullBuildout?new Set([
    2272425,2270143,           // west of Osage
    2285544,2285543,2283303   // between Wyandot and Vallejo
  ]):new Set()
  const records=survey.records.filter(r=>!reserved.has(r.id)).map(r=>projectRecord(r,survey.frame)).filter(inContext)
  const vertices=interleave(buildMesh(records).faces)
  return {vertices,count:vertices.length/12,records} // drawArrays vertex count
}
