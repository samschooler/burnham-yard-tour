import {offsite} from './offsite.mjs'
import {concourse} from './concourse.mjs'
import {sixthBike} from './sixth-bike.mjs'
import {phaseStructure} from './phase-structures.mjs'
import {siteStages,interimLots} from './phases.mjs'
import {parkingStructure} from './osage-parking.mjs'
import {stadiumWalks} from './radials.mjs'
import {baker} from './baker.mjs'
import {bakerLot} from './baker-lot.mjs'
import {architecture,forms} from './architecture.mjs'
import {terraceFoliage} from './terrace-foliage.mjs'
import {hub} from './hub.mjs'
import {underpass} from './underpass.mjs'
import {shop,shopFloor} from './shop.mjs'
import {riverTrail,trailGrade} from './river-trail.mjs'
import {river} from './river.mjs'
import {gateway,gatewayGrade} from './gateway.mjs'
import {approaches} from './approaches.mjs'
import {localRoutes} from './policy.mjs'
import {interstate} from './interstate.mjs'
import {westSide} from './frontage.mjs'
import {connections} from './links.mjs'
import {sixth,deckGrade} from './sixth.mjs'
import {clearTrail,trailCrossings} from './trail.mjs'
import {southBuilding,southStreets} from './south.mjs'
import {cycleway} from './cycleway.mjs'
import {junction} from './junction.mjs'
import {car,tent} from './tailgate.mjs'
import {parkwayRoads} from './parkway.mjs'
import {lawn} from './lawn.mjs'
import {stationPark,parkBay} from './park.mjs'
import {crossings} from './crossings.mjs'
import {bridge,grade,trimGround} from './bridge.mjs'
import {mobility,cocoGrade} from './mobility.mjs'
import {venue} from './venue.mjs'
import {xy,sites,stadium,turntable,mile,scale} from './plan.mjs'
import {bounds,buildMesh} from './geometry.mjs'
import {tree,crown,verge} from './planting.mjs'
import {cafe,planter,lights} from './streetlife.mjs'
const top=[0,0,1],white=[1,1,1],stone=[.78,.73,.66],metal=[.21,.19,.175],grass=[.52,.62,.29]
const tau=Math.PI*2
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const mod=(c,k)=>c.map(v=>v*k)
export function buildWorld({equipment=false,compare=false}={}) {
  const records=[],batches=[bridge(),{vertices:crossings(equipment)}],instances=[]
  let data=[],stages=7
  const finish=()=>{
    if(!data.length)return
    batches.push({stages,vertices:new Float32Array(data)})
    data=[]
  }
  function phase(mask){
    if(stages!==mask){finish();stages=mask}
  }
  function tri(a,b,c,color,mat=0,n=top) {
    for (const p of [a,b,c]) data.push(...p,...n,...color,mat,0,0)
  }
  function quad(a,b,c,d,color,mat=0,n=top,w=1,h=1) {
    const add=(p,u,v)=>data.push(...p,...n,...color,mat,u,v)
    add(a,0,0);add(b,w,0);add(c,w,h);add(a,0,0);add(c,w,h);add(d,0,h)
  }
  function cap(points,height,color,mat=0,solid=false,holes=[]) {
    const ring=[...points,points[0]]
    const record={stages,parts:[[ring,...holes.map(p=>[...p,p[0]])]],box:bounds(ring),height}
    if(solid) records.push(record)
    const {faces}=buildMesh([record])
    for(let i=0;i<faces.length;i+=15) if(faces[i+3]===1)
      tri(faces.subarray(i,i+3),faces.subarray(i+5,i+8),faces.subarray(i+10,i+13),color,mat)
    return record
  }
  const place=(type,x,y,size=1,theta=0,z=0,event=0,mask=stages)=>instances.push({stages:mask,type,x,y,size,theta,z,event})
  const ring=(u,v,r)=>Array.from({length:80},(_,i)=>xy([u+r*Math.cos(i*tau/80),v+r*Math.sin(i*tau/80)]))
  const plaza=[.79,.735,.665]
  const road=[.37,.395,.4]
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]].map(xy)

  cap([[45,616],[273,552],[447,542],[450,711],[506,804],[516,930],[487,1060],[450,1134],[448,1233],[383,1317],[352,1425],[229,1428],[136,1240],[45,1233]].map(xy),.012,grass,8)
  cap([[98,894],[132,723],[277,685],[450,709],[494,886],[461,1088],[395,1134],[249,1160],[157,1110]].map(xy),.023,plaza,5)
  lawn({batches,place,cap})
  cap(rect(492,781,717,1397),.019,plaza,5)

  cap(ring(649,1506,69),.024,plaza,5)
  cap(ring(649,1506,39.5),.045,grass,8)
  for(let i=0;i<32;i++) {
    const a=tau*i/32
    if(i%8===0)continue
    const [x,y]=xy([649+42*Math.cos(a),1506+42*Math.sin(a)])
    place('tree'+(i%3),x,y,.79,a)
  }
  function strip(points,width,color,z,mat=0,offset=0,begin=0) {
    const pts=points.map(xy)
    const pairs=pts.map(([x,y],i)=>{
      const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)]
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)
      const w0=(typeof width==='function'?width(i):width)/2
      return [-w0,w0].map(w=>[x+(offset+w)*dy/len,y-(offset+w)*dx/len,z])
    })
    if(begin)pairs[0]=pairs[0].map((p,i)=>mix(p,pairs[1][i],begin))
    for(let i=1;i<pairs.length;i++)quad(...pairs[i-1],pairs[i][1],pairs[i][0],color,mat)
  }
  // Street section widths in feet from the preliminary IMP. Road centerlines
  // generalized from the open space map. All longitudinal spacing inferred.
  strip([[109,1506],[582,1506]],10,road,.03)
  strip([[478,1639],[649,1639]],12,road,.03)
  phase(6)
  strip([[649,1639],[865,1639]],12,road,.03)
  phase(7)
  for(const [y,l,r] of [[530,279,442],[530,532,589],[786,541,818],[1039,540,848]]) {
    phase(y===530&&l>500?6:7)
    strip([[l,y],[r,y]],16,stone,.032)
    strip([[l,y],[r,y]],8,road,.036)
  }
  phase(7)
  parkwayRoads({strip,place,batches,phase})
  const game={}
  for(let i=0;i<6;i++)game['auto'+i]=car(i)
  for(let i=0;i<3;i++)game['tent'+i]=tent(i)
  for(const s of [-1,1])for(let i=0;i<96;i++){
    const v=196+i*4,[x,y]=xy([487,v])
    if(Math.abs(v-273)<22||Math.abs(v-530)<22)continue
    if(i%7!==2)place('auto'+(i+3+s)%6,x+s*34*.3048,y,1,(i%5===2?-s:s)*Math.PI/2,.057,1)
    if((i+s)%3===0){
      place('tent'+Math.floor(i/4)%3,x+s*19*.3048,y,1,0,.05,1)
      for(let j=0;j<3;j++)place('ped'+(i+j)%6,x+s*(j===0?5.3:6.3),y-2.3+j*.67,1,i+j,.055,1)
    }
    if(i%4===0)place('auto'+(i+1)%6,x+s*76*.3048,y,1,s>0?0:Math.PI,.05)
    if(i%5===1)place('ped'+i%6,x+s*.96,y,.98,s===1?0:Math.PI,.05)
  }
  strip(mile,10,grass,.041,8)
  strip(mile,4.4,[.69,.55,.39],.045)
  // Presentation p.32 shows embedded strips, a wider walk on the west
  // side and planting + a fence between the running path and active RTD.
  strip(mile,2.8,plaza,.048,5,3.6)
  for(const sign of [-1,1])strip(mile,.086,metal,.053,0,sign*2.09)
  for(let i=1;i<mile.length;i++){
    const a=xy(mile[i-1]),b=xy(mile[i]),dx=b[0]-a[0],dy=b[1]-a[1]
    const len=Math.hypot(dx,dy),angle=Math.atan2(dx,-dy)
    for(let j=1;j<len;j+=2){
      const [x,y]=mix(a,b,j/len),v=1039-y/(800*.3048/353)
      if(!clearTrail(v)||v>1750)continue
      const set=(type,d,size=1,rot=0)=>place(type,x-d*dy/len,y+d*dx/len,size,angle+rot,.046)
      set('verge',3.12,1+.09*Math.sin(v))
      if(Math.floor(j/2)%5===1)set('ped'+Math.floor(v)%6,-3.2,.98,j%4<2?0:Math.PI)
      if(Math.floor(j/2)%11===3)set('ped'+Math.floor(v*3)%6,.88,1,j%4<2?0:Math.PI)
      if(v<835||v>998)set('fence',5.9)
    }
  }
  for(const path of [turntable.slice(0,4),turntable.slice(3)]){
    phase(path[0]===turntable[0]?6:7)
    strip(path,52*.3048,[.82,.78,.711],.05,5)
    strip(path,20*.3048,[.595,.55,.52],.055,5)
    for(const s of [-1,1])strip(path,.12,white,.06,0,s*3.05)
  }
  for(const s of [-1,1]) {
    for(let i=0;i<31;i++) {
      const [x,y]=xy([657,931+15*i])
      if([1039,1180].some(v=>Math.abs(y-xy([657,v])[1])<10)) continue
      place('tree'+i%3,x+4.4*s,y,.82+(i%4)*.055,i)
      place('planter',x+4.4*s,y,1,s<0?Math.PI:0)
    }
  }
  for(let i=0;i<8;i++) {
    const [x,y]=xy([657,1210+i*22])
    place('lights',x,y,1,0,.05)
    place('cafe',x+6.75,y+4,.86)
  }
  for(let i=0;i<6;i++) {
    const [x,y]=xy([669+i*10,1181])
    place('cafe',x,y,1,i)
  }
  for(const [a,b] of [[mile,4.5],[turntable.slice(0,3),4.4]]) {
    for(let i=1;i<a.length;i++){
      const start=xy(a[i-1]),end=xy(a[i])
      const [dx,dy]=end.map((v,j)=>v-start[j]),l=Math.hypot(dx,dy)
      for(let j=5;j<l-3;j+=10)for(const s of [-1,1]) {
        const [x,y]=mix(start,end,j/l)
        const v=1039-y/(800*.3048/353)
        if([273,530,786,1039,1340,1506,1639].some(w=>Math.abs(v-w)<18))continue
        if(a===mile&&(!clearTrail(v)||s>0))continue
        place('tree'+Math.floor(j%3),x+s*b*dy/l,y-s*b*dx/l,1,j,0,0,a===mile?7:6)
      }
    }
  }
  for(let i=0;i<13;i++){
    const [x,y]=xy([657,1060+i*7.3])
    const side=i%2?1:-1
    place('cafe',x+side*6.55,y,.85,i,.052)
    place('ped'+i%6,x+side*2.72,y+.31,1,i%3?0:Math.PI,.056)
    if(i%3)place('ped'+(i+3)%6,x+side*1.93,y+.05,.94,i%3?0:Math.PI,.056)
    if(i%2===0)place('alleyLights',x,y,1,0,.09)
  }
  for(let i=0;i<30;i++){
    const [x,y]=xy([657+Math.sin(i*4)*4.8,1198+i*5.9])
    place('ped'+i%6,x,y,1,i,.057)
  }
  // The later cut through the elevated rail bed must also open for walkers.
  const bed=rect(627-5.1/scale,273-12/scale,627+5.1/scale,273+12/scale)
  records.push({parts:[[[...bed,bed[0]]]],box:bounds(bed),height:4.5,stages:1})
  const shared={strip,batches,place,quad,phase}
  southStreets({...shared,cap})
  cycleway(shared)
  if(compare)cycleway(shared,true)
  junction(shared)
  underpass(shared)
  hub(shared)
  approaches(shared)
  localRoutes(shared)
  river({...shared,cap})
  gateway({...shared,cap})
  riverTrail(shared)
  interstate(shared)
  westSide({...shared,cap})
  connections(shared)
  sixth({...shared,cap})
  sixthBike(shared)
  trailCrossings(shared)
  concourse({...shared,cap})
  stadiumWalks(shared)
  finish()
  interimLots({sites,xy,cap,quad,setStage:phase})
  offsite({...shared,cap})
  finish()
  stages=7
  parkingStructure({...shared,cap})
  bakerLot({...shared,cap})
  baker({...shared,cap})
  const extra={...stationPark({...shared,cap}),...mobility(shared),...venue(shared)}
  finish()
  // A featureless volume over the conceptual stadium area, without invented
  // articulation. The vertical profile is a diagram symbol, not a design.
  const outline=stadium.map(xy),centre=xy([300,913])
  cap(outline,.07,[.9,.91,.94],0,true)
  records.at(-1).height=208*.3048
  records.at(-1).stadium=true
  const globe=(p,t)=>[...mix(p,centre,1-Math.cos(t)),.04+(208*.3048-.04)*Math.sin(t)]
  for(let i=0;i<outline.length;i++)for(let j=0;j<24;j++) {
    const a=outline[i],b=outline[(i+1)%outline.length],t=j*tau/96,u=(j+1)*tau/96
    const n=[(a[0]-centre[0])*.004*Math.cos(t),(a[1]-centre[1])*.003*Math.cos(t),Math.sin(t)]
    quad(globe(a,t),globe(b,t),globe(b,u),globe(a,u),[.96,.97,.975],0,n)
  }
  finish()
  batches.at(-1).stadium=true
  for(const [id,[name,floors,kind,polygon]] of sites.entries()) {
    if(id===34){
      stages=3
      phaseStructure(id,{cap,quad,place})
      finish()
    }
    stages=siteStages(id)
    if(id===24||id===31){
      phaseStructure(id,{cap,quad,place})
      finish()
      continue
    }
    if(kind===3){shop({records,batches,quad,place});finish();continue}
    if(kind===4){
      const start=records.length
      southBuilding({site:sites[id],cap,quad,place})
      for(let i=start;i<records.length;i++)records[i].site=id
      finish()
      continue
    }
    if(forms[id]){
      architecture(id,{cap,quad,tri,place})
      finish()
      batches.at(-1).detailed=true
      if(!compare)continue
    }
    const footprint=polygon.map(xy)
    const rise=5+(floors-1)*3.75
    const brick=id===12?[.69,.55,.425]:id===13?[.505,.31,.225]:[[.72,.416,.294],[.69,.575,.493],[.55,.395,.32]][kind]
    cap(footprint,rise,[.48,.46,.42],0,true)
    Object.assign(records.at(-1),{name,site:id})
    if(forms[id])records.at(-1).detailed=false
    const winding=Math.sign(footprint.reduce((sum,[x,y],i)=>{
      const b=footprint[(i+1)%footprint.length]
      return sum+x*b[1]-y*b[0]
    },0))
    for(let j=0;j<footprint.length;j++) {
      const a=footprint[j],b=footprint[(j+1)%footprint.length]
      const length=Math.hypot(b[0]-a[0],b[1]-a[1])
      const dx=(b[0]-a[0])/length,dy=(b[1]-a[1])/length
      const n=[dy*winding,-dx*winding,0]
      const pt=(u,v,z)=>[a[0]+u*dx+n[0]*v,a[1]+u*dy+n[1]*v,z]
      const panel=(x1,x2,z1,z2,v,col,mat=0)=>quad(pt(x1,v,z1),pt(x2,v,z1),pt(x2,v,z2),pt(x1,v,z2),col,mat,n,x2-x1,z2-z1)
      const ledge=(x1,x2,z,v,col)=>quad(pt(x1,0,z),pt(x2,0,z),pt(x2,v,z),pt(x1,v,z),col)
      panel(0,length,0,rise,0,brick,1)
      panel(0,length,rise-.15,rise+.24,.22,metal)
      ledge(0,length,rise+.24,.22,metal)
      const bays=Math.max(1,Math.round(length/5.25)),pitch=length/bays
      for(let k=0;k<bays;k++) {
        const l=k*pitch,r=l+pitch
        const inset=kind===1?.82:.45
        if(pitch<2.4)continue
        const w0=l+inset,w1=r-inset
        // Brick reveals and deep, steel-framed glazing are examples. Only
        // window/brick/paver patches are sampled, never a full scene billboard.
        panel(l,l+.32,0,rise,.24,mod(brick,1.07),1)
        for(const u of [l,l+.32])
          quad(pt(u,0,0),pt(u,.24,0),pt(u,.24,rise),pt(u,0,rise),mod(brick,.8),1,[dx,dy,0],.24,rise)
        for(let f=0;f<floors;f++) {
          const low=f===0?.2:5+(f-1)*3.75+.52
          const high=f===0?4.42:5+f*3.75-.48
          panel(w0-.09,w1+.09,low-.09,high+.09,.045,metal)
          panel(w0,w1,low,high,.065,white,(f===0||kind===2)?2:7)
          const divisions=f===0?4:3
          for(let m=1;m<divisions;m++){
            const x=w0+(w1-w0)*m/divisions
            panel(x-.038,x+.038,low,high,.11,metal)
          }
          for(const t of [.68]) {
            const z=low+t*(high-low)
            panel(w0,w1,z-.04,z+.04,.11,metal)
          }
          parkBay({id,k,pt,w0,w1,low,high,f,panel,ledge,quad,n,kind})
          ledge(w0-.1,w1+.1,low,.23,stone)
          panel(w0-.1,w1+.1,low-.1,low,.23,stone)
        }
        // SAP p.61 shows projecting signs and luminous shop fascias.
        // Leave the example signs unlettered. No tenants are assigned.
        const alley=id===0&&j===1||id===1&&j===4
        if(alley&&k%3===1){
          const blade=(u,v,z,h,c,m=0)=>{
            for(const s of [-1,1]){
              const t=u+s*.068
              quad(pt(t,.29,z),pt(t,v,z),pt(t,v,z+h),pt(t,.29,z+h),c,m,[s*dx,s*dy,0])
            }
            panel(u-.068,u+.068,z,z+h,v,c,m)
          }
          blade(l+.2,1.14,3.8,2.28,metal)
          for(const h of [3.75,6.08])blade(l+.2,1.2,h,.05,[1,.83,.51],3)
          panel(w0,w1,3.72,3.79,.15,[1,.83,.54],3)
        }
        if((k+id)%3===0 && id!==12 && id!==13) {
          ledge(l+.38,r,3.36,1.15,metal)
          panel(l+.38,r,3.21,3.36,1.15,metal)
          panel(l+.48,r-.1,3.2,3.23,1.14,[1,.8,.47],3)
        }
      }
    }
    finish()
    if(forms[id])batches.at(-1).detailed=false
  }
  for(let i=0;i<3;i++)batches.push({vertices:terraceFoliage(i),detailed:true,instances:instances.filter(p=>p.type==='foliage'+i)})
  const assets={...game,...extra,verge:verge(9),tree0:tree(13),tree1:tree(41),tree2:tree(71),planter:planter(),cafe:cafe(),lights:lights(15),alleyLights:lights(24*800*.3048/353)}
  for(const [type,vertices] of Object.entries(assets))batches.push({vertices,instances:instances.filter(p=>p.type===type)})
  for(let i=0;i<3;i++)batches.push({vertices:crown(i),distant:true,instances:instances.filter(p=>p.type==='tree'+i)})
  // Static callers and single-stage geometry audits see full buildout.
  if(!compare){
    for(const list of [batches,records])for(let i=list.length-1;i>=0;i--){
      if(list[i].stages&&!(list[i].stages&4))list.splice(i,1)
    }
  }
  return {batches,records,stage:4,detailed:true,december:false,lawnUse:0,grade(x,y,p){return (this.stage!==1&&cocoGrade(x,y))||shopFloor(x,y)||trailGrade(x,y,p)||gatewayGrade(x,y)||deckGrade(x,y,p)||grade(x,y,p,this.december)},extent:bounds([xy([-1120,-400]),xy([1350,2580])])}
}

// Composited ground before any solids. A layer's draw priority is its nominal
// height, with source order breaking ties. Avoid depth comparisons between
// sheets a few millimetres apart across a kilometre-wide view.
export function groundLayers(batches){
  const byZ=new Map(),solids=[]
  for(const batch of batches){
    if(batch.instances||batch.stadium||batch.overCut&&!batch.cover){solids.push(batch);continue}
    const v=batch.vertices
    let n=0
    for(let i=0;i<v.length;i+=36){
      const z=v[i+2]
      if(z>=0&&z<.12&&z===v[i+14]&&z===v[i+26]&&v[i+5]>.99){
        const mask=batch.parkingOnly?'parking':batch.cover?'cover':batch.stages??7
        if(!byZ.has(z))byZ.set(z,new Map())
        const row=byZ.get(z)
        if(!row.has(mask))row.set(mask,[])
        if(batch.cover)row.get(mask).push(...v.subarray(i,i+36))
        else trimGround(v,i,row.get(mask))
      } else {
        if(n!==i)v.copyWithin(n,i,i+36)
        n+=36
      }
    }
    if(n)solids.push({...batch,vertices:v.subarray(0,n)})
  }
  // Merge adjacent draw calls only when they share a visibility mask.
  // Phase-specific paint must stay at its own depth in the ordered pass.
  const runs=[]
  for(const z of [...byZ.keys()].sort((a,b)=>a-b))for(const [stages,row] of byZ.get(z)){
    if(!row.length)continue
    if(runs.at(-1)?.stages!==stages)runs.push({stages,rows:[],count:0})
    const run=runs.at(-1)
    run.rows.push(row)
    run.count+=row.length
  }
  const ground=runs.map(({stages,rows,count})=>{
    const vertices=new Float32Array(count)
    let offset=0
    for(const row of rows){vertices.set(row,offset);offset+=row.length}
    if(stages==='parking')return {vertices,ground:true,overCut:true,parkingOnly:true}
    return stages==='cover'?{vertices,ground:true,overCut:true}:{vertices,ground:true,stages}
  })
  return [...ground,...solids]
}
