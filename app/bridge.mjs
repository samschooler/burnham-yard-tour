import {trailCuts} from './river-trail.mjs'
import {cycleGrade} from './cycleway.mjs'
import {elevation,westPortal,eastPortal,roadLevel} from './lawn.mjs'
// IMP 19, 29–30, 50. The 8th Ave bridge crosses the CML west of the
// commons, then 8th passes under the lawn. Vertical transitions are inferred.
import {xy,uv,scale} from './plan.mjs'
import {mesh} from './streetlife.mjs'
const ft=.3048,asphalt=[.342,.359,.37],concrete=[.71,.69,.62],steel=[.24,.28,.29],white=[.93,.9,.81]
export const west8=[[-232,1235,.09],[-165,1235,3.5],[-73,1235,7.85],[33,1234,7.85],[44,1234,7.85],[115,1236,.1],[180,1246,-4.75],[westPortal,1255,roadLevel],[307,1291,roadLevel],[eastPortal,1327,roadLevel],[450,1377,.086],[486,1395,.086]]
const half=20*ft
const paint=[.96,.94,.84],yellow=[.96,.69,.18]
export const bridgeGreen=[.22,.54,.405]
// Common control for the bridge and the foot of the western approach.
// The flare matches both end tangents. Tapers and green surfacing are examples.
export function landing(u){
  const t=Math.min(1,Math.max(0,(u+260)/28)),f=t*t*(3-2*t)
  return {v:1239-4*f,z:.094+.018*t,mid:-7.81+(7.81-15*ft)*f,r:1.61+(5*ft-1.61)*f}
}
// Elevate the local north/south cut width by sec(theta). The extrusion
// stations are vertical in plan but the section is normal to travel.
function factor(i){
  const [u,v]=west8[i],[a,b]=west8[i-1]
  return u>115&&u<=450?Math.hypot(1,(v-b)/(u-a)):1
}
function widthAt(u){
  const i=west8.findIndex(([a])=>a>=u)
  return i>0&&u>115&&u<=450?19.5*ft*factor(i):half
}
function profile(u){
  const i=west8.findIndex(([x])=>x>=u)
  if(i<1)return west8[0].slice(1)
  const [x,y,z]=west8[i-1],[a,b,c]=west8[i]
  return [y+(b-y)*(u-x)/(a-x),z+(c-z)*(u-x)/(a-x)]
}
export function grade(x,y,previous,december=false){
  const [u,v]=uv([x,y])
  if(u>=-260&&u< -232){
    const a=landing(u),d=(a.v-v)*scale
    if(Math.abs(d-a.mid)<=a.r)return a.z
    return Math.abs(d)<6?.07+(u+260)*.02/28:0
  }
  if(u<-232||u>486)return 0
  const [center,h]=profile(u)
  const cycle=cycleGrade(u,v,december)
  if(cycle&&!(previous< -2))return cycle
  const lawn=elevation(u,v)
  if(Math.abs(center-v)*scale>widthAt(u))return lawn
  if(lawn&&!(previous< -2))return lawn
  if(h>2.5&&previous!==undefined&&previous<.5)return 0
  if(u<97.5&&u>=-232&&v>=center+10*ft/scale)return h+.022
  return h
}
export function bridge(){
  const {quad,rod,block,finish}=mesh()
  for(let i=1;i<west8.length;i++){
    const [a,,h]=west8[i-1],[b,,k]=west8[i]
    if(a===450)break // Last leg belongs to the skew junction.
    const tunnel=a>=westPortal&&b<=eastPortal
    const cut=h<0||k<0
    const w=cut?19.5*ft:half
    const p=(u,d,z=0)=>{
      const [v,e]=profile(u)
      return [...xy([u,v-d*factor(i)/scale]),e+z]
    }
    const band=(l,r,z,c,m=0)=>quad(p(a,l,z),p(b,l,z),p(b,r,z),p(a,r,z),c,m)
    band(-w,w,0,asphalt)
    // Move three 10 ft lanes into the 3 x 11 ft tunnel section
    // only once the path begins to leave the deck. Use the same edge
    // offsets on both sides of each skew cut. No dead-end concrete spur.
    const bend=u=>{const t=Math.max(0,Math.min(1,(u-98)/17));return t*t*(3-2*t)}
    const span=(u,v,l,r,L,R,z,c)=>quad(p(u,l,z),p(v,L,z),p(v,R,z),p(u,r,z),c)
    const step=a===44?1:b-a
    for(let u=a;u<b;u+=step){
      const v=Math.min(u+step,b)
      for(const sign of [-1,1]){
        const marker=x=>ft*((1-bend(x))*(5+sign*5)+bend(x)*sign*5.5)
        const m=marker(u),n=marker(v)
        span(u,v,m-.055,m+.055,n-.055,n+.055,.015,sign<0?yellow:white)
      }
      if(!cut&&u<97.5){
        const end=Math.min(v,97.5)
        const lane=(l,r,z,c)=>span(u,end,l,r,l,r,z,c)
        lane(-w,-10*ft,.016,concrete)
        lane(-w,-10*ft,.022,bridgeGreen)
        for(const d of [-w+.109,-10*ft-.109])lane(d-.046,d+.046,.031,paint)
      }
    }
    if(!cut){
      for(let u=a;u<Math.min(b,97.5);u+=6.6){
        const end=Math.min(u+2.2,b,97.5)
        span(u,end,-15*ft-.043,-15*ft+.043,-15*ft-.043,-15*ft+.043,.031,yellow)
      }
    }
    if(h>1||k>1){
      band(-w,w,-.68,concrete)
      for(const s of [-1,1]){
        const end=s<0&&b===115?97:b
        if(end<b)quad(p(end,-w,-.68),p(b,-w,-.68),p(b,-w),p(end,-w),concrete)
        quad(p(a,s*w,-.68),p(end,s*w,-.68),p(end,s*w,.4),p(a,s*w,.4),concrete)
        for(const r of [.55,1.07])rod(p(a,s*w,r),p(end,s*w,r),.056,steel)
        const count=Math.ceil((end-a)/4)
        for(let j=0;j<count;j++){
          const u=a+(end-a)*j/count
          rod(p(u,s*w,.33),p(u,s*w,1.08),.045,steel)
        }
      }
    }
    if(cut&&!tunnel){
      for(const s of [-1,1]){
        const wall=(u,z)=>[...p(u,s*w).slice(0,2),z]
        const first=s<0&&a===115?124:a
        quad(p(first,s*w),p(b,s*w),wall(b,.46),wall(first,.46),concrete)
        for(const z of [.51,1.14])rod(wall(first,z),wall(b,z),.046,steel)
        for(let u=first;u<b;u+=4)rod(wall(u,.4),wall(u,1.18),.041,steel)
      }
    }
    if(tunnel){
      const clear=18*ft
      band(-half,half,clear,concrete)
      const portal=a===westPortal?a:b
      // The exposed lintel belongs to the turf deck. Keep the curb and
      // parapet above it so the meshes do not duplicate one another.
      const x=xy([portal,0])[0],y=xy([0,profile(portal)[0]])[1]
      block(x,y,roadLevel+24*ft,.45,12.41,.22,concrete)
      for(const h of [.87,1.61])rod([x,y-6.15,h],[x,y+6.15,h],.046,steel)
      for(let j=-5;j<=5;j++)rod([x,y+1.19*j,.81],[x,y+1.19*j,1.63],.043,steel)
      for(const s of [-1,1]){
        quad(p(a,s*w,0),p(b,s*w,0),p(b,s*w,clear),p(a,s*w,clear),concrete)
        rod(p(a,s*5.66,clear-.09),p(b,s*5.66,clear-.09),.066,white,6,3)
      }
    }
  }
  for(const u of [-175,-120,-66,-14,10,57,89]){
    const [v,h]=profile(u),[x,y]=xy([u,v])
    block(x,y,h-1.33,1.69,11.96,.7,concrete)
    for(const dy of [-3.79,3.79])rod([x,y+dy,0],[x,y+dy,h-1.32],.67,concrete,12)
  }
  return {vertices:finish()}
}

// Subtract the actual open roadway and the space inside the tunnel from
// each flat base layer. Keep the separate elevated landscape as a roof.
const cuts=west8.slice(1).flatMap(([u,v,z],i)=>{
  const [a,b,h]=west8[i]
  if(h>=0&&z>=0)return []
  const [x,y]=xy([a,b]),[r,t]=xy([u,v])
  const w=19.5*ft*factor(i+1)
  const line=p=>y+(t-y)*(p[0]-x)/(r-x)
  return [{x,r,lo:Math.min(y,t)-w,hi:Math.max(y,t)+w,
    planes:[p=>p[0]-x,p=>r-p[0],p=>p[1]-line(p)+w,p=>line(p)+w-p[1]]}]
})
cuts.push(...trailCuts)
export function trimGround(v,i,output){
  const x=v[i],y=v[i+1],a=v[i+12],b=v[i+13],r=v[i+24],t=v[i+25]
  const l=Math.min(x,a,r),right=Math.max(x,a,r),top=Math.max(y,b,t),bottom=Math.min(y,b,t)
  let polygons
  for(const cut of cuts){
    if(right<=cut.x||l>=cut.r||top<=cut.lo||bottom>=cut.hi)continue
    polygons??=[[0,12,24].map(j=>Array.from(v.subarray(i+j,i+j+12)))]
    const outside=[]
    for(let ring of polygons){
      for(const side of cut.planes){
        const inner=[],outer=[]
        let p=ring.at(-1),d=side(p)
        for(const q of ring){
          const e=side(q)
          if((d<0)!==(e<0)){
            const cross=p.map((value,k)=>value+(q[k]-value)*d/(d-e))
            inner.push(cross);outer.push(cross)
          }
          ;(e<0?outer:inner).push(q)
          p=q;d=e
        }
        if(outer.length>=3)outside.push(outer)
        if(inner.length<3)break
        ring=inner
      }
    }
    polygons=outside
  }
  if(!polygons){output.push(...v.subarray(i,i+36));return}
  for(const ring of polygons)for(let j=2;j<ring.length;j++){
    const [p,q,r]=[ring[0],ring[j-1],ring[j]]
    if(Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))>1e-8)output.push(...p,...q,...r)
  }
}
