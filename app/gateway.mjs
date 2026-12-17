// Denver December SAP pp.104–105. Looking east. No surveyed cross section.
// West 8th centerline from the local Protomaps roads layer. USGS 2020
// deck-water difference predates the documented 2022 river bridge work.
// All approach grades inferred.
import {xy,uv,scale} from './plan.mjs'
import {mesh} from './streetlife.mjs'

// Shared vertices from the local Protomaps z15 cycleway and bridge walks.
// Keep the two ramp arms distinct. The through trail passes below the road.
export const riverRamps=[
  [[-746.820,1139.942],[-747.640,1182.592],[-745.872,1222.346],[-744.734,1228.274]],
  [[-735.119,1249.078],[-718.663,1278.031],[-700.979,1304.415],[-669.639,1340.684]]
]
// Inferred landing of the new path on the existing north ramp.
const entry=-745.27
const rim=14.9,turn=11.4,landingV=1238-rim/scale
const [,approach,knee,tip]=riverRamps[0]
const slope=(knee[0]-approach[0])/(knee[1]-approach[1])
const landingU=knee[0]+slope*(landingV-knee[1])
const join=entry+4.8/scale
// A flush sidewalk crossing. Lower the walk locally, then recover the
// normal curb outside the turn. Heights here are relative to the deck.
function walkLift(u,d){
  const blend=Math.max(0,Math.min(1,(u+753)/3,(-735-u)/2))
  return .09-blend*(.076-.066*Math.max(0,(d-turn)/(rim-turn)))
}
// SAP 94 identifies the Wyandot hub. The side change is an example only.
const swap=-329
const stations=[-853,-800,-753,-750,join,-737,-735,-729,-654,-600,-580,-520,-390,swap,-260]
const center=u=>1238+Math.min(1,Math.max(0,(u+654)/74))
const height=u=>.07+1.23*Math.max(0,Math.min(1,(u+800)/71,(-600-u)/54))
function rampHeight(u,v,north){
  const t=north?(v-1168)/(landingV-1168):(1320-v)/(1320-1249.078)
  return .046+(height(u)+(north?.09:0)-.046)*Math.min(1,Math.max(0,t))
}
function rampGrade(u,v){
  for(const [j,line] of riverRamps.entries())for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i]
    if(v<b||v>d)continue
    if(Math.abs(u-a-(c-a)*(v-b)/(d-b))*scale<1.78)return rampHeight(u,v,!j)
  }
  return 0
}
export function gatewayGrade(x,y){
  const [u,v]=uv([x,y])
  if(u< -853||u> -260)return 0
  const d=(center(u)-v)*scale
  if(d> -8&&d<=rim){
    if(d>10.42)return height(u)+walkLift(u,d)+(u>=-750&&u<=-737 ? .01 : 0)
    const flare=u>=entry-3&&u<join&&d>6.55
    return height(u)+(d>6.91||flare ? .024 : 0)
  }
  return rampGrade(u,v)
}
const green=[.382,.635,.317],yellow=[.98,.833,.34]
const paved=[.82,.775,.69],steel=[.21,.235,.235],stone=[.61,.585,.54]
const pink=[.66,.194,.373],paint=[.975,.945,.834],wood=[.62,.395,.218]
export function gateway({batches,place,strip,cap}){
  const {quad,block,rod,finish}=mesh()
  const pos=(u,d,z=0)=>{
    const [x,y]=xy([u,center(u)])
    return [x,y+d,height(u)+z]
  }
  const put=(name,u,d,z,size=1,angle=0)=>{
    const [x,y,h]=pos(u,d,z)
    place(name,x,y,size,angle,h)
  }
  const band=(a,b,d,e,z,col,mat=0)=>quad(pos(a,d,z),pos(b,d,z),pos(b,e,z),pos(a,e,z),col,mat)
  const divider=[]
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    band(a,b,-8,14.9,-.016,paved,5)
    band(a,b,-5.75,5.75,0,[.37,.395,.41])
    if(a>=join&&b<=swap){
      band(a,b,6.91,10.42,.024,green)
      for(const d of [6.96,10.37])band(a,b,d-.046,d+.046,.031,paint)
      for(let u=join+5*Math.floor((a-join)/5);u<b;u+=5){
        const l=Math.max(u,a),r=Math.min(u+2.1,b)
        if(r-l>.001)band(l,r,8.625,8.705,.036,yellow)
      }
    }
    if(a>=swap){
      band(a,b,-12.1,-7.95,.001,paved,5)
      band(a,b,-9.42,-6.2,.024,[.382,.635,.317])
      for(const d of [-9.42,-6.2])band(a,b,d-.05,d+.05,.031,paint)
    }
    const walk=(u,d)=>pos(u,d,walkLift(u,d))
    for(const [lo,hi] of [[10.42,turn],[turn,rim]])
      quad(walk(a,lo),walk(b,lo),walk(b,hi),walk(a,hi),paved,5)
    for(const d of [-.13,.13])band(a,b,d-.043,d+.043,.014,[.95,.737,.241])
    for(const d of [rim,10.42]){
      const base=d===rim?-1:-.016
      quad(walk(a,d),walk(b,d),pos(b,d,base),pos(a,d,base),stone)
    }
    if(a<swap)quad(pos(a,-8,.09),pos(b,-8,.09),pos(b,-8,-1),pos(a,-8,-1),stone)
  }
  // Diagrammatic route through the node. No signal or final curb layout.
  band(swap-2.35,swap+2.35,-9.42,10.42,.041,[.332,.546,.437])
  for(let d=-9.35;d<10;d+=1.55)for(const u of [swap-2.25,swap+2.25])
    band(u-.09,u+.09,d,d+.75,.045,paint)
  // Both mapped ramps use the same interpolated grade for walking and mesh.
  // Split at grade changes and stop at the bridge landing, outside traffic.
  for(const [j,line] of riverRamps.entries()){
    let prev
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i]
      const start=j?Math.max(1249.52,b):b,end=j?d:Math.min(d,landingV)
      if(start>=end)continue
      for(let k=prev?1:0;k<=30;k++){
        const v=start+k*(end-start)/30,u=a+(c-a)*(v-b)/(d-b)
        const pt=(off,z=0)=>[...xy([u+off/scale,v]),rampHeight(u+off/scale,v,!j)+z]
        if(!j)divider.push([pt(-.04,.012),pt(.04,.012)])
        if(prev){
          const band=(l,r,col,h=0)=>quad(prev(l,h),pt(l,h),pt(r,h),prev(r,h),col)
          band(-1.75,1.75,green)
          for(const s of [-1,1]){
            band(s*1.61-.04,s*1.61+.04,paint,.012)
            const e=s*1.75
            quad(prev(e),pt(e),[...pt(e).slice(0,2),0],[...prev(e).slice(0,2),0],stone)
          }
        }
        prev=pt
      }
    }
  }
  // Inferred swept corner. The mapped final ramp vertex lies just south
  // of the proposed track, so flare the outer edge around it before
  // returning to the 3.51 m through section. Coordinates in deck metres.
  const x0=(landingU-entry)*scale,x1=x0+slope*(rim-turn)
  const toe=[(tip[0]-entry)*scale,(1238-tip[1])*scale-.16]
  const curve=(a,b,c,d,t)=>a.map((n,i)=>n*(1-t)**3+3*b[i]*t*(1-t)**2+3*c[i]*t*t*(1-t)+d[i]*t**3)
  let prev
  function section(l,r,inset,paintZ,stroke=.04){
    const at=(t,h=0)=>{
      const u=entry+(l[0]+t*(r[0]-l[0]))/scale
      const d=l[1]+t*(r[1]-l[1])
      return pos(u,d,.024+.066*Math.max(0,(d-turn)/(rim-turn))+h)
    }
    const half=stroke/Math.hypot(l[0]-r[0],l[1]-r[1])
    const row={at,inset,paintZ,half}
    if(prev){
      quad(prev.at(0),at(0),at(1),prev.at(1),green)
      divider.push([at(.5-half,.012),at(.5+half,.012)])
      for(const s of [0,1]){
        const edge=(a,k)=>a.at(s+(1-2*s)*a.inset+k*a.half,a.paintZ)
        quad(edge(prev,-1),edge(row,-1),edge(row,1),edge(prev,1),paint)
      }
    }
    prev=row
  }
  section([x0-1.75,rim],[x0+1.75,rim],.14/3.5,.012)
  for(let i=0;i<=28;i++){
    const t=i/28
    section(curve([x1-1.75,turn],[x1-1.75+2.48*slope,8.92],[-1.95,toe[1]],toe,t),
      curve([x1+1.75,turn],[x1+1.75+.54*slope,10.86],[1.66,10.42],[2.22,10.42],t),
      .04-.015*t,.012-.005*t)
  }
  for(let i=1;i<=16;i++){
    const t=i/16
    section([toe[0]+(4.8-toe[0])*t,toe[1]+(6.91-toe[1])*t*t*(3-2*t)],
      [2.22+(4.8-2.22)*t,10.42],.025+(.05/3.51-.025)*t,.007,.04+.006*t)
  }
  // Continue the bridge dash pattern backwards around the corner, using
  // distance along the ribbon so a change of heading cannot restart it.
  const pitch=5*scale
  let distance=0
  for(let i=divider.length-1;i>0;i--){
    const a=divider[i],b=divider[i-1]
    const length=Math.hypot(...[0,1].map(k=>(a[0][k]+a[1][k]-b[0][k]-b[1][k])/2))
    const point=(s,t)=>a[s].map((n,k)=>n+(b[s][k]-n)*(t-distance)/length)
    for(let d=pitch*Math.ceil(distance/pitch);d<distance+length+2.1*scale;d+=pitch){
      const l=Math.max(distance,d-2.1*scale),r=Math.min(distance+length,d)
      if(r-l>.001)quad(point(0,r),point(0,l),point(1,l),point(1,r),yellow)
    }
    distance+=length
  }
  // Narrow protective island beside the flare, clear of the through lane.
  // Meet the first full planter without its wider nose intruding on the bend.
  const start=-750,end=-731-1.85/scale
  const island=([x,y,z])=>pos((start+end)/2+x/scale,6.11+y,z)
  block(0,0,-.016,(end-start)*scale,.46,.24,stone,.045,island)
  for(const d of [-4,0,4]){
    rod(island([d,0,.22]),island([d,0,.96]),.055,steel)
    rod(island([d,0,.76]),island([d,0,.89]),.061,paint)
  }
  for(const u of [-729,-654]){
    const [x,y]=xy([u,1238])
    block(x,y+3.45,-5.2,1.12,22.88,5.7,stone)
  }
  for(let j=0;j<12;j++){
    const [x,y]=xy([-691.5,1238])
    block(x,y-7+j*1.88,.19,75*scale,.34,.975,steel)
  }
  for(const d of [-7.84,14.75]){
    const gap=d>0?[landingU-2.1/scale,landingU+2.1/scale]:[-739,-731]
    for(const [a,b] of [[-766,gap[0]],[gap[1],-729],[-729,-654],[-654,-627]]){
      const count=Math.ceil((b-a)/2)
      for(let k=0;k<count;k++){
        const u=a+(b-a)*k/count
        rod(pos(u,d),pos(u,d,1.19),.046,steel)
      }
      for(let i=0;i<6;i++){
      rod(pos(a,d,.24+.19*i),pos(b,d,.24+.19*i),i===5?.048:.017,steel)
      }
    }
  }
  // Keep the ramp guardrails beyond both painted edges, aligned with
  // the opening in the parapet. Leave the trail fork unobstructed.
  for(const side of [-1,1]){
    let last
    for(let i=0;i<=14;i++){
      const v=approach[1]+(landingV-approach[1])*i/14
      const u=landingU+(v-landingV)*slope
      const rail=(h,w=2.1)=>[...xy([u+side*w/scale,v]),rampHeight(u+side*1.75/scale,v,true)+h]
      rod(rail(-.08,1.74),rail(-.08),.055,steel)
      rod(rail(-.11),rail(1.1),.045,steel)
      if(last)for(const z of [.36,.72,1.1])rod(last(z),rail(z),.036,steel)
      last=rail
    }
    rod(last(1.1),pos(landingU+side*2.1/scale,14.75,1.19),.036,steel)
  }
  for(let u=-731;u<swap-4;u+=9){
    if([-580,-341].some(node=>Math.abs(node-u)<18))continue
    const [x,y,z]=pos(u,6.29)
    block(x,y,z,3.7,.91,.48,stone,.045)
    for(let j=-1;j<=1;j++)place('verge',x+1.11*j,y,.68,j,z+.47)
  }
  // Wayfinding frames and shelter panels without invented lettering or artwork.
  for(const u of [-728,-683,-639,-604,-541,-375,-307]){
    const [x,y,z]=pos(u,14.28,.09)
    block(x,y,z,.13,.16,4.52,pink)
    block(x,y-.49,z+4.39,.13,1.08,.13,pink)
    block(x,y-.92,z+4.325,.12,.24,.065,paint,.005)
    block(x,y-.42,z+2,.065,.77,1.2,pink)
    for(let j=0;j<6;j++)block(x-.04,y-.42,z+2.88-.12*j,.018,j%2?.46:.53,.022,paint)
  }
  for(const u of [-697,-671,-615,-523,-381]){
    const [x,y,z]=pos(u,13.57,.09)
    for(const s of [-1,1])block(x+s*.82,y,z,.12,.64,.43,steel)
    for(let i=0;i<6;i++)block(x,y-.265+.105*i,z+.43,2.08,.095,.055,wood)
  }
  // Riparian planting, gateway canopy and arrival furnishings, SAP p.105.
  // Keep the mapped trail and the plaza walk clear.
  for(let j=0;j<9;j++){
    const u=-656+j*3.7
    const v=1203+j%3*3
    place('tree'+j%3,...xy([u,v]),.87+.21*Math.sin(j),j,.003)
  }
  for(let j=0;j<16;j++){
    const u=-616+j*2
    place('tree'+j%3,...xy([u,1194+j%3]),.87+.18*Math.cos(j),j)
  }
  for(let j=0;j<100;j++){
    const u=-660+j%13*2.42,v=1209+Math.sin(j*13)*4.5
    place('verge',...xy([u,v]),1.2+.34*Math.cos(j),j)
    if(j%3===0)place('stone'+j%4,...xy([u+.6,v]),.69,j)
  }
  // Plaza and connection to the east-bank footway, north of the deck.
  cap([[-627,1199],[-602,1198],[-596,1218],[-628,1218]].map(xy),.028,paved,5)
  strip([[-620.8,1210],[-618,1220]],3.5,paved,.04,5)
  for(let j=0;j<4;j++){
    const [x,y]=xy([-612+3*j,1204])
    block(x,y,.034,1.78,.45,.48,stone)
    rod([x,y,.51],[x,y,2.7],.058,steel)
    block(x,y,2.71,1.76,.28,.165,wood)
  }
  for(const u of [-592,-568]){
    for(let j=-7;j<=7;j++)band(u-2,u+2,j*.735-.21,j*.735+.21,.024,paint)
  }
  for(const u of [-580,-341]){
    strip([[u,1214],[u,1254]],8.5,[.37,.395,.41],.104)
    for(let j=-5;j<=5;j++)band(u+j-.28,u+j+.28,6.86,10.47,.041,[.38,.64,.32])
  }
  for(let j=0;j<22;j++){
    const u=-564+12*j
    if((u> -510&&u< -411)||Math.abs(u+341)<15)continue
    for(const d of [u>swap?-15:-11,16.7])put('tree'+j%3,u,d,-.07,1,j)
  }
  for(const [j,u] of [-685,-684,-662,-644,-631,-615,-607,-557,-506,-486,-366].entries())
    put('ped'+j%6,u,11.39+j%3*.55,.09,1,j%3?-1.57:1.57)
  batches.push({vertices:finish()})
}
