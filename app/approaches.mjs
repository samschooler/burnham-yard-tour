// December 2026 Denver SAP. Dashed planning symbols only. The stroke
// width, dash length and breaks are graphic choices, not facility dimensions.
// Coordinates are in the registered IMP p.50 crop. Street references from
// Protomaps z15, © OpenStreetMap contributors, ODbL (2026-12-16 sync).
import {scale} from './plan.mjs'

const priority=[.07,.66,.88],trail=[.13,.57,.23]

// SAP 86, 90–91, 94, 106. Rio Court already exists in streets.mjs.
// Use the middle of the mapped pair through the split. Break at the rail
// diagonal near v=-70 and the two side entries. No 13th or Colfax crossing.
// The December corridor symbol follows Rio. Do not also draw the distinct
// August IMP p.17 route by RTD or infer a connection through the buildings.
const rio=[
  [[517.9,4],[517.7,-10],[517.5,-24],[517.4,-58]],
  [[517.3,-83],[517.25,-111],[516.9,-126.7],[517,-238]],
  [[517,-251],[517.1,-319]],
  [[517,-332],[516.6,-348.3],[514.9,-367.2],[509.2,-386.3],[504.9,-396]]
]

// SAP 86, 88, 112. Follow mapped North Osage to the north approach
// of 3rd. Break at the west driveway. No new carriageway or bridge.
const osage=[
  [[708.7,2350],[709.9,2514]],
  [[710,2527],[710.2,2559],[709,2564]]
]

// SAP 77 Q3.B, 90, 94, 112–113. Green stroke west of the rail corridor.
// At p.112 rendered 4800 px tall, crop origin (2790,3190), Lipan/Kalamath
// are at x≈305/588 and 4th/3rd at y≈115/519. The green midline passes
// near (310,160) and (473,470). Leave the gap to the IMP trail end at
// [1215,2350] unresolved across the mapped industrial spur. Stop short
// of 3rd. Feasibility, alignment and phasing remain open.
const extension=[[1200,2350],[1313,2562]]

// Space dashes by arc length, preserving both ends even on short runs.
function dashed(strip,path,color){
  const distances=[0]
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i]
    distances.push(distances[i-1]+Math.hypot(u-x,v-y)*scale)
  }
  const length=distances.at(-1)
  const count=Math.max(1,Math.round((length+4)/11))
  const unit=length/(11*count-4)
  function at(d){
    if(d>=length)return path.at(-1)
    const j=distances.findIndex(m=>m>d)
    const t=(d-distances[j-1])/(distances[j]-distances[j-1])
    return path[j-1].map((v,k)=>v+t*(path[j][k]-v))
  }
  for(let i=0;i<count;i++){
    const a=11*i*unit,b=i===count-1?length:a+7*unit
    const inside=path.filter((_,j)=>distances[j]>a && distances[j]<b)
    strip([at(a),...inside,at(b)],1.65,color,.022)
  }
}

export function approaches({strip}){
  for(const path of [...rio,...osage])dashed(strip,path,priority)
  dashed(strip,extension,trail)
}
