// August 2026 IMP pp. 15, 19, 22, 26–29, 31–32, 35, 50.
// Outside anchors rounded in the p.50 frame from local Protomaps z15,
// © OpenStreetMap contributors, ODbL, replication 2026-12-16 04:00 UTC.
// The transitions between conceptual and mapped corridors are illustrative.
// Context widths match streets.mjs. Neither elevations nor curb surveys
// are available. Leave all rail crossings and bridge profiles to the scene.
import {xy} from './plan.mjs'
import {landing,bridgeGreen} from './bridge.mjs'
import {mesh} from './streetlife.mjs'

const road=[.39,.42,.435],walk=[.73,.71,.665],curb=[.85,.825,.77]
const ft=.3048

// Eastbound section. Offsets are metres to the right of its reference
// point, so an asymmetric roadway can meet the exact edge of a plan strip.
function section(u,v,slope,left,right,north,south){
  const [x,y]=xy([u,v]),k=Math.hypot(1,slope)
  return [left,north-.2,north,south,south+.2,right].map(d=>[x-slope*d/k,y-d/k])
}

export function connections({strip,batches,phase=()=>{}}){
  const {quad,finish}=mesh()
  function join(a,b,z){
    for(const [i,color] of [walk,curb,road,curb,walk].entries()){
      quad([...a[i],z],[...a[i+1],z],[...b[i+1],z],[...b[i],z],color)
    }
  }
  const major=(u,v,slope)=>section(u,v,slope,-7.95,7.95,-5.75,5.75)

  // 13th meets Osage at the east cut in streets.mjs. Restore the
  // north/south asphalt through the notch, including the cut-off corner.
  join(section(737,23,0,-38.5*ft,38.5*ft,-16*ft,16*ft),major(763,21,0),.044)
  strip([[737.9,0],[737.9,8.4],[736.6,20.6]],11.5,road,.081)
  strip([[736.6,20.6],[735.6,27.5],[735.7,40]],7.2,road,.082)
  strip([[728,23],[744,23]],32*ft,road,.083)

  // 12th is a pedestrian passage. Cover the remaining short car stub
  // between the cut and Osage's west curb, leaving Osage itself clear.
  phase(6)
  const promenade=[[723,273],[730.8,273]]
  strip(promenade,52*ft,[.81,.77,.7],.048,5)
  strip(promenade,20*ft,[.63,.56,.47],.057,5)

  phase(7)
  // Osage curves into 10th inside the neighborhood mask. The plan
  // continues to Navajo, although named z15 10th stops at u=756.6.
  strip([[736.6,769],[738.6,777.8],[741,781.8],[745.3,784.8],[750.3,786.7],[756.6,787]],
    7.2,road,.069)
  // 9th follows the unnamed segment up to the start of named 9th.
  // Stop sidewalks at the west curb of Navajo on both approaches.
  for(const [u,v,x,y] of [[818,786,884.7,787],[848,1039,885.7,1040.8]]){
    const end=x-5.2
    join(section(u,v,0,-8,8,-4,4),section(end,y,0,-5.25,5.25,-3.6,3.6),.04)
    strip([[end,y],[x,y]],7.2,road,.043)
  }

  // Tie into West 8th Avenue Viaduct before Mariposa, not the separate
  // local West 8th at v≈1291. Match the offset in mobility.mjs.
  // Limit the north paving to the available space beside the frontage road.
  join(section(972,1304,-36/133,-4.7,45*ft,1.95-18*ft,1.95+18*ft),
    section(999.7,1305.7,-6.6/41.4,-6.25,7.95,-5.75,5.75),.064)

  // At the west foot of the bridge, the south 10 ft of the 40 ft deck
  // is a path. Match the main avenue, clear of the spur at v≈1227.

  // August p.17 ends the Burnham facility at the Mariposa city bikeway.
  // Follow the final tangent on p.50 into this mapped intersection. The
  // tie-ins are schematic, including the overlap with the old local street.
  const cycle=[.22,.54,.405]
  const stripBetween=(a,b,z,color)=>{
    const pt=p=>[...p,z]
    quad(pt(a[0]),pt(b[0]),pt(b[1]),pt(a[1]),color)
  }
  const side=(u,v,slope,mid,w)=>{
    const [x,y]=xy([u,v]),k=Math.hypot(1,slope)
    return [-1,1].map(s=>[x+slope*(mid+s*w)/k,y+(mid+s*w)/k])
  }
  const east=[
    side(972,1304,-36/133,4.44+6*ft,6*ft),
    side(984,1305.2,.13,6.94,5.6*ft),
    side(1000,1305.7,-.12,7.46,5.4*ft),
    side(1018,1302.75,-.16,7.46,5.4*ft),
    side(1031,1300.7,-.16,7.46,5.4*ft),
    side(1041.08,1299.07,0,7.46,5.4*ft)
  ]
  const between=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
  for(let i=1;i<east.length;i++){
    const a=east[i-1],b=east[i]
    stripBetween(a,b,.089,cycle)
    for(const t of [0,.967]){
      const stripe=row=>[between(...row,t),between(...row,t+.033)]
      stripBetween(stripe(a),stripe(b),.091,[.96,.94,.84])
    }
    const section=t=>[.487,.513].map(k=>between(between(...a,k),between(...b,k),t))
    for(const start of [.1,.57])stripBetween(section(start),section(start+.21),.092,[1,.7,.14])
  }
  // Indicate the existing city route north to 9th on the mapped street.
  // The network diagram provides no local lane section here.
  for(let i=0;i<22;i++){
    const at=t=>[1041.08-1.58*t/22,1288.27-247*t/22]
    strip([at(i),at(i+.56)],.84,[.13,.57,.23],.096)
  }
  // At the west abutment the illustrative south-side bikeway becomes
  // the 10 ft shared facility in the preliminary bridge section (p.29).
  const row=u=>{
    const {v,z,mid,r}=landing(u),[x,y]=xy([u,v]),f=(1239-v)/4
    const at=(d,h)=>[x,y+d,h]
    const north=5.75+(20*ft-5.75)*f,south=-5.75+(5.75-10*ft)*f
    const surface=.07+.02*(u+260)/28
    return {at,surface,mid,r,z,north,south,f}
  }
  for(let i=0;i<56;i++){
    const a=row(-260+i/2),b=row(-260+(i+1)/2)
    const band=(l,h,z,c)=>quad(a.at(l(a),z(a)),b.at(l(b),z(b)),b.at(h(b),z(b)),a.at(h(a),z(a)),c)
    band(p=>p.south,p=>p.north,p=>p.surface,road)
    band(p=>p.north,p=>p.north+2.2*(1-p.f)+.01,p=>p.surface,walk)
    band(p=>p.mid+p.r,p=>p.south+.01,p=>p.surface,curb)
    band(p=>p.mid-p.r,p=>p.mid+p.r,p=>p.z,bridgeGreen)
    for(const s of [-1,1]){
      const edge=p=>p.mid+s*(p.r-.109)
      band(p=>edge(p)-.046,p=>edge(p)+.046,p=>p.z+.006,[.96,.94,.84])
    }
    band(()=>-.055,()=>.055,p=>p.surface+.015,[.96,.69,.18])
    if(i>12)band(p=>3.048*p.f-.055,p=>3.048*p.f+.055,p=>p.surface+.015,[.96,.94,.84])
    if(i%16<7)band(p=>p.mid-.043,p=>p.mid+.043,p=>p.z+.006,[.96,.69,.18])
  }
  batches.push({vertices:finish()})

  // No link east from [883,1639]. IMP pp. 15, 19 and 35 stop 7th
  // before RTD. Mapped 7th resumes at Mariposa on another alignment.
}
