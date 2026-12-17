// Through alignments from local Protomaps. New ramp topology from the August
// IMP pp. 13–16, 19 and 50. No engineered alignments, lane assignments,
// longitudinal grades, pier design or intersection control are specified.
import {xy,uv,scale} from './plan.mjs'
import {mesh} from './streetlife.mjs'
import {profile,knots} from './sixth-profile.mjs'
import {freeway,edges,edgeGrade,openings} from './sixth-edges.mjs'
export {freeway}
export const osage=[[649,1639],[649,1730],[653,1765],[663,1809],[683,1850],[699,1888],[707,1933],[706,2094],[708,2213],[708,2330]]
export const service=[[865,1639],[885,1722],[900,1764],[938.5,1838],[1068,2090],[1072,2113],[707,2113]]
const road=[.38,.396,.409],walk=[.75,.726,.694],stone=[.691,.65,.61],white=[.941,.931,.87]
const ft=.3048
const mix=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x))
const lift=([x,y,z],h)=>[x,y,z+h]
function center(j,u){
  const p=freeway[j],i=Math.max(1,p.findIndex(a=>a[0]>=u))
  const [a,b]=p[i-1],[c,d]=p[i]
  return b+(u-a)*(d-b)/(c-a)
}
// Clip the inside shoulder where the mapped axes converge. Take skew
// sections through the main local spans, then turn with the eastern arc.
function section(j,u){
  const v=center(j,u),z=profile(u,j),s=j?1:-1
  const inner=Math.min(5.5,Math.abs(v-center(1-j,u))*scale/2-.09)
  const t=j&&u>1293?Math.atan((center(j,u-1)-center(j,Math.min(1370.16,u+1)))/2):0
  const [x,y]=xy([u,v])
  const pos=w=>[x-Math.sin(t)*w,y+Math.cos(t)*w,z]
  return [pos(-s*inner),pos(s*5.5)]
}
// The first two center lines share J.4's 21 ft carriageways. Start the
// southern link at the west curb of K.1. Follow the IMP diagram's single
// branch instead of retaining old ramp loops in the proposal.
const ramps=[
  {j:1,taper:270,split:354,start:[487-20.5*ft/scale,1660],control:[478,1759],h:68},
  {j:1,taper:650,split:590,start:[487+20.5*ft/scale,1660],control:[496,1779],h:63},
  {j:0,taper:290,split:393,start:[673,1840],control:[637,1851],h:94}
]
const windows=openings.map(list=>list.slice())
for(const {j,taper,split} of ramps)windows[j].push([Math.min(split,taper),Math.max(split,taper)])
const stations=j=>[...new Set([...freeway[j].map(p=>p[0]),...knots,...windows[j].flat(),...freeway[1-j].map(p=>p[0]),160,580,1250])]
  .filter(u=>u>=freeway[j][0][0]&&u<=freeway[j].at(-1)[0]).sort((a,b)=>a-b)
function branch({j,taper,split,start,control,h}){
  const sign=Math.sign(taper-split),side=j?1:-1
  const through=stations(j).filter(u=>(u-split)*sign>=0&&(taper-u)*sign>=0).sort((a,b)=>(a-b)*sign)
  const merge=through.map(u=>{
    const p=section(j,u)[1],width=4.7*(taper-u)/(taper-split)
    return [p,[p[0],p[1]+side*width,p[2]]]
  })
  const end=uv(mix(...merge[0],.5)),startZ=j?.045:.055
  const b=[end[0]-sign*h,end[1]+(j?.8:1)]
  const curve=t=>{
    const ab=mix(start,control,t),bc=mix(control,b,t),cd=mix(b,end,t)
    return mix(mix(ab,bc,t),mix(bc,cd,t),t)
  }
  const rows=[]
  for(let i=0;i<64;i++){
    const t=i/64,[x,y]=xy(curve(t)),[a,b]=xy(curve(t-.001)),[c,d]=xy(curve(t+.001))
    const r=((j?21*ft:6.6)*(1-t)+4.7*t)/2/Math.hypot(c-a,d-b)*sign*side
    const z=startZ+(profile(split,j)-startZ)*t
    rows.push([[x+r*(d-b),y-r*(c-a),z],[x-r*(d-b),y+r*(c-a),z]])
  }
  return rows.concat(merge)
}
const connectors=ramps.map(branch)
export const rampLines=connectors.map(line=>line.map(row=>uv(mix(...row,.5))))
const faces=[]
function build(){
  const {quad,tri,block,rod,finish}=mesh()
  function deck([a,b],[c,d],{outer=true,inner=true,fill=false,main=false,guard=true,dash=false}={}){
    const m=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.hypot(c[0]-d[0],c[1]-d[1])
    function face(p,q,r){
      const dx=q[0]-p[0],dy=q[1]-p[1],ex=r[0]-p[0],ey=r[1]-p[1],det=dx*ey-ex*dy
      if(Math.abs(det)<1e-7)return
      faces.push({p,q,r,det,dx,dy,ex,ey})
      if(det>0)tri(p,q,r,road)
      else tri(p,r,q,road)
      tri(lift(p,-.76),lift(q,-.76),lift(r,-.76),stone)
    }
    face(a,b,d);face(a,d,c)
    const paint=(f,w=.083,color=white)=>{
      if(n<.2||m<.2)return
      const at=(s,k)=>lift(mix(s?a:c,s?b:d,f+k*w/(s?m:n)),.014)
      const p=at(1,-1),q=at(1,1)
      const r=at(0,1),s=at(0,-1)
      if((q[0]-p[0])*(r[1]-p[1])>(q[1]-p[1])*(r[0]-p[0]))quad(p,q,r,s,color)
      else quad(s,r,q,p,color)
    }
    for(const k of [0,1]){
      if(k?!outer:!inner)continue
      const p=k?b:a,q=k?d:c
      if(guard||main){
        const low=v=>lift(v,fill?-Math.max(.76,v[2]):-.76)
        const h=Math.max(p[2],q[2])<.3?.12:.73
        quad(low(p),low(q),lift(q,h),lift(p,h),stone)
        if(n>.24){
          const x=lift(mix(p,k?a:b,.21/m),h),y=lift(mix(q,k?c:d,.21/n),h)
          quad(lift(p,h),x,y,lift(q,h),walk)
          quad(x,y,lift(y,-h),lift(x,-h),stone)
        }
      }
      paint(k?.937:.063,.085,k||!main?white:[.97,.695,.24])
    }
    if(main&&dash){
      for(const f of [1/3,2/3,...(outer?[]:[.975])])paint(f)
    }
  }
  for(const j of [0,1]){
    const us=stations(j)
    for(let i=1;i<us.length;i++){
      const l=us[i-1],r=us[i],a=section(j,l),b=section(j,r)
      const outer=!windows[j].some(([lo,hi])=>l>=lo&&r<=hi)
      const row=u=>a.map((p,k)=>mix(p,b[k],(u-l)/(r-l)))
      const steps=[l,r]
      for(let u=Math.floor(l/15)*15;u<r;u+=15)
        for(const x of [u,u+4])if(x>l&&x<r)steps.push(x)
      steps.sort((a,b)=>a-b)
      for(let k=1;k<steps.length;k++){
        const u=steps[k-1],v=steps[k]
        deck(row(u),row(v),{main:true,outer,fill:l>=160&&r<=580||l>=1250,dash:((u+v)/2+1500)%15<4})
      }
    }
    // Illustrative spans. Leave the river, rail, Osage and Mariposa clear.
    for(const u of [-834,-771,-711,-650,-612,-497,-445,-390,-338,-301,-149,-99,-54,1,86,138,608,716,770,829,877,906,1004,1080,1140,1207,1250]){
      const [x,y]=xy([u,center(j,u)]),z=profile(u,j)-1.45
      block(x,y,z,1.8,10.6,.69,stone)
      rod([x,y,0],[x,y,z],1.03,stone,14)
    }
  }
  for(const line of connectors){
    for(let i=1;i<line.length;i++){
      deck(line[i-1],line[i],{inner:i<=64,guard:i>5,fill:true})
    }
  }
  return finish()
}
let vertices
export function deckGrade(x,y,previous){
  const [,v]=uv([x,y])
  if(v<1659||v>1903)return edgeGrade(x,y,previous)
  vertices??=build()
  for(const {p,q,r,det,dx,dy,ex,ey} of faces){
    const t=((x-p[0])*ey-(y-p[1])*ex)/det
    if(t< -1e-6||t>1.000001)continue
    const s=(dx*(y-p[1])-dy*(x-p[0]))/det
    if(s< -1e-6||s+t>1.000001)continue
    const z=p[2]+t*(q[2]-p[2])+s*(r[2]-p[2])
    if(z<.35||Math.abs(previous-z)<.5)return z
  }
  return edgeGrade(x,y,previous)
}
export function sixth({batches,strip,cap,phase=()=>{}}){
  // Landscape bands from IMP p. 50. No site-specific planting schedule.
  const planting=[
    [[372,1733],[448,1733],[464,1710],[471,1670],[478,1670],[453,1763],[372,1778]],
    [[495,1670],[513,1736],[636,1736],[636,1774],[550,1774],[517,1751]],
    [[663,1736],[882,1736],[897,1770],[750,1770],[750,1798],[700,1798]],
    [[476,1660],[498,1660],[543,1774],[545,1783],[412,1772],[450,1746]]
  ]
  for(const polygon of planting)cap?.(polygon.map(xy),.022,[.49,.595,.32],8)
  vertices??=build()
  batches.push({vertices,overCut:true})
  edges({batches})
  strip(osage,97*ft,walk,.032,0,-10*ft)
  strip(osage,44*ft,road,.047)
  for(const s of [-1,1]){
    strip(osage,.1,white,.05,0,s*11*ft)
    strip(osage,.08,[.94,.668,.17],.05,0,s*.12)
  }
  phase(6)
  strip(service,10,walk,.028)
  strip(service,6.1,road,.036)
  phase(7)
}
