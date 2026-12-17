// Fallback only for the missing South Platte River Trail through alignment.
// Waymorphic OpenMapTiles z14/3412/6218, transportation + transportation_name,
// © OpenMapTiles (CC BY 4.0), © OpenStreetMap contributors (ODbL).
// Snap the three shared endpoints to the primary Protomaps z15 cycleway.
// No construction profiles. The illustrative grade keeps the two routes apart.
import {xy,uv} from './plan.mjs'
import {mesh} from './streetlife.mjs'
export const trailLine=[[-759.02,998.74],[-749.68,1012.01],[-748.3,1017.94],[-746.11,1068.75],
  [-746.82,1139.942],[-738.96,1186.57],[-734.31,1203.7],[-702.81,1280.37],
  [-669.639,1340.684],[-661.899,1356.846],[-656.581,1355.543],[-590.922,1336.683],[-581.03,1333.758]]
const half=1.76
const height=v=>.039-2.78*Math.max(0,Math.min(1,(v-1168)/48,(1320-v)/63))
const west=trailLine.slice(0,10)
const rows=[]
for(let i=1;i<west.length;i++){
  const [u,v]=west[i-1],[a,b]=west[i]
  for(const r of [v,1168,1216,1257,1320,b].filter(r=>r>v&&r<=b)){
    if(!rows.length)rows.push({p:xy([u,v]),z:height(v)})
    rows.push({p:xy([u+(a-u)*(r-v)/(b-v),r]),z:height(r)})
  }
}
const segments=rows.slice(1).map((r,i)=>{
  const [x,y]=rows[i].p,[a,b]=r.p
  const axis=t=>x+(a-x)*(t-y)/(b-y)
  return {lo:b,hi:y,x:Math.min(x,a)-half,r:Math.max(x,a)+half,axis}
})
// Same polygon subtraction as the 8th Avenue tunnel. The river bridge
// deck is a raised mesh and is not among the flat layers clipped here.
export const trailCuts=segments.filter(s=>s.hi<=xy([0,1168])[1]&&s.lo>=xy([0,1320])[1])
  .map(s=>({...s,planes:[p=>p[1]-s.lo,p=>s.hi-p[1],p=>p[0]-s.axis(p[1])+half,p=>s.axis(p[1])+half-p[0]]}))
export function trailGrade(x,y,previous){
  if(x>xy([-640,0])[0])return 0
  const [,v]=uv([x,y])
  if(v>1216&&v<1257&&!(previous< -1))return 0
  for(const s of segments)if(y>=s.lo&&y<=s.hi&&Math.abs(x-s.axis(y))<=half)return height(v)
  return 0
}
export function nearTrail(x,y){
  for(let i=1;i<trailLine.length;i++){
    const [a,b]=xy(trailLine[i-1]),[c,d]=xy(trailLine[i])
    const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)))
    if(Math.hypot(a+(c-a)*t-x,b+(d-b)*t-y)<half+1.32)return true
  }
  return false
}
export function riverTrail({batches,strip}){
  const g=mesh(),tone=[.71,.639,.512],stone=[.506,.489,.42],metal=[.25,.262,.26]
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    const pos=({p:[x,y],z},d,h=z)=>[x+d,y,h]
    const band=(l,r,col,h=0)=>g.quad(pos(a,l,a.z+h),pos(b,l,b.z+h),pos(b,r,b.z+h),pos(a,r,a.z+h),col)
    band(-half,half,tone)
    for(const d of [-half,half]){
      band(d*.96,d*.92,[.95,.91,.78],.008)
      if(a.z<0||b.z<0)g.quad(pos(a,d),pos(b,d),pos(b,d,.05),pos(a,d,.05),stone)
    }
  }
  // The separate mapped trail bridge crosses the river south of 8th. Its deck profile and railing are illustrative.
  const bridge=trailLine.slice(9)
  strip(bridge,3.38,tone,.041)
  const [x,y]=xy(bridge[1]),[a,b]=xy(bridge[2]),len=Math.hypot(a-x,b-y)
  for(const s of [-1,1]){
    const point=(t,h)=>[x+(a-x)*t-s*1.61*(b-y)/len,y+(b-y)*t+s*1.61*(a-x)/len,h]
    for(const h of [.48,1.13])g.rod(point(0,h),point(1,h),.042,metal)
    for(let k=0;k<=24;k++)g.rod(point(k/24,.04),point(k/24,1.14),.04,metal)
    g.quad(point(0,.04),point(1,.04),point(1,-.46),point(0,-.46),stone)
  }
  batches.push({vertices:g.finish()})
}
