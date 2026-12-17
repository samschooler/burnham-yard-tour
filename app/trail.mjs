// IMP pp. 17–19, 31–32 and Dec SAP pp. 84, 86, 90, 94. The latter
// requests safe crossings, but leaves detailed treatments unresolved.
import {mile,xy,scale} from './plan.mjs'
import {mesh} from './streetlife.mjs'
export const eighth=[[485,1392.3],[538,1410],[599,1419],[651,1416],[704,1406],[763,1386],[839,1340],[972,1304]]
const routes=[
  [273,[[526,273],[723,273]],52*.3048/2],
  [786,[[541,786],[818,786]],59*.3048/2],
  [1039,[[540,1039],[848,1039]],59*.3048/2],
  [1340,eighth,45*.3048],

]
const cross=([x,y],[a,b])=>x*b-y*a
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const add=(a,d,t)=>a.map((v,i)=>v+t*d[i])
const unit=d=>d.map(v=>v/Math.hypot(...d))
function junction([street,line,half]){
  for(let i=1;i<mile.length;i++)for(let j=1;j<line.length;j++){
    const a=mile[i-1],b=line[j-1],d=sub(mile[i],a),e=sub(line[j],b)
    const det=cross(d,e),delta=sub(b,a)
    if(!det)continue
    const t=cross(delta,e)/det,f=cross(delta,d)/det
    if(t<0||t>1||f<0||f>1)continue
    const point=add(a,d,t)
    // Use a continuous central tangent at the Mile High Line sample knots.
    const tangent=t===1&&i+1<mile.length?sub(mile[i+1],a):d
    return {point,street,across:unit(tangent),road:unit(e),half}
  }
  throw Error('No trail intersection at '+street)
}
export const trailNodes=routes.map(junction)
export const clearTrail=v=>trailNodes.every(({point,half})=>Math.abs(v-point[1])*scale>half+2.5)
export function trailCrossings({batches}){
  const g=mesh(),green=[.185,.511,.371],white=[.965,.938,.839],gold=[.96,.65,.155]
  for(const {point,across,road,half,street} of trailNodes){
    const [x,y]=xy(point),s=Math.abs(cross(road,across))
    // Oblique coordinates measured PERPENDICULAR to the two alignments.
    const p=(u,v,h)=>[x+(road[0]*u+across[0]*v)/s,y-(road[1]*u+across[1]*v)/s,h]
    const band=(l,r,a,b,z,c,m=0)=>g.quad(p(l,b,z),p(r,b,z),p(r,a,z),p(l,a,z),c,m)
    if(street===273){
      const later=mesh()
      later.quad(p(-5,half,.078),p(2.2,half,.078),p(2.2,-half,.078),p(-5,-half,.078),[.793,.715,.63],5)
      batches.push({vertices:later.finish(),stages:6})
      continue
    }
    const wide=street===1340
    const l=wide?-4.44:street===1639?-3.1:-3.35,r=wide?7.44:-l
    // Retire the parking/verge strips before the crossing and carry
    // walking and cycling paths separately to the opposite sidewalk.
    band(-6.4,3.5,-half,half,.081,[.805,.763,.684],5)
    band(-6.4,3.5,l,r,.082,[.36,.38,.39])
    if(wide)band(-6.4,3.5,-8.1,-4.44,.083,green)
    band(-2.16,2.16,-half,half,.084,green)
    for(const dir of [-1,1]){
      for(let v=l;v<r;v+=1.14)band(dir*2.08-.075,dir*2.08+.075,v,Math.min(v+.67,r),.09,white)
      const edge=dir<0?l:r
      const pad=dir<0?edge-.9:edge+.25
      band(-5.1,-2.37,pad,pad+.65,.097,gold)
      for(let i=0;i<15;i++)for(const j of [.12,.32,.52]){
        const u=-4.98+i*.175
        g.rod(p(u,pad+j,.098),p(u,pad+j,.129),.034,[.75,.4,.1],6)
      }
    }
    for(let v=l+.16;v<r;v+=.92)band(-5.15,-2.34,v,Math.min(v+.46,r),.094,white)
    for(let v=-half;v<half;v+=2.4)band(-.055,.055,v,Math.min(half,v+1),.093,gold)
  }
  batches.push({vertices:g.finish()})
}
