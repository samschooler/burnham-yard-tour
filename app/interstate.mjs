// December 2026 planning-board SAP pp. 104–105, 8th under I-25.
// Approximate IMP p. 50 coordinates via registration.toPlan. North Valley
// Highway from Protomaps z15/6825/12437 · © OpenStreetMap contributors,
// ODbL, 16 Dec 2026 sync. The two is_bridge spans are delimited by the
// fourth and fifth (NB) / fifth and sixth (SB) knots. Widths, markings,
// vehicles, vertical profile and substructure are illustrative.
import {xy,scale} from './plan.mjs'
import {mesh} from './streetlife.mjs'

const south=[[-555.77,931.08],[-541.90,994.99],[-531.08,1039.20],[-503.45,1138.01],
  [-486.59,1206.08],[-469.37,1270.78],[-456.57,1315.30],[-430.36,1398.89],[-390.31,1539.98]]
const north=[[-527.64,908.84],[-512.96,988.46],[-489.45,1079.43],[-454.65,1205.95],
  [-435.82,1270.97],[-403.17,1387.88],[-371.54,1495.65],[-356.37,1544.17]]
const pavement=[.39,.42,.435],shoulder=[.438,.451,.45],white=[.951,.937,.866],gold=[.976,.685,.18]
const cap=[.814,.794,.743],cement=[.69,.675,.625],soffit=[.55,.545,.521]
const web=[.305,.375,.395],flange=[.225,.282,.305],earth=[.52,.53,.343]
const smooth=t=>t*t*(3-2*t)
// Approximate deck-to-street difference from 2020 returns, check-laz.mjs.
const top=6.42
const sides=[-1,1]

export function interstate({batches,place}){
  const {quad,finish}=mesh()
  for(const [line,sign,first] of [[south,1,4],[north,-1,3]]){
    const [u0,v0]=line[first],[u1,v1]=line[first+1]
    const slope=(u1-u0)/(v1-v0)
    // Keep the ends of the bridge parallel to 8th. East-west sections
    // are wider than sections normal to the carriageway by sec(theta).
    const factor=Math.hypot(1,slope)
    const station=v=>{
      const i=line.findIndex(p=>p[1]>=v)
      const [a,b]=line[i-1],[c,d]=line[i]
      const [x,y]=xy([a+(c-a)*(v-b)/(d-b),v])
      const t=smooth(Math.min(1,(v-950)/(v0-950),(1530-v)/(1530-v1)))
      const h=.012+(top-.012)*t
      const w=5.5+2.7*t
      const point=(dx,z=0)=>[x+factor*dx,y,h+z]
      return {v,h,w,point}
    }
    const stations=new Set([950,1530,...line.map(p=>p[1]).filter(v=>v>950&&v<1530)])
    for(let v=960;v<1530;v+=15)if(v<v0||v>v1)stations.add(v)
    const rows=[...stations].sort((a,b)=>a-b).map(station)
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i],span=a.v===v0
      const ribbon=(l,r,z,col)=>quad(a.point(l,z),b.point(l,z),b.point(r,z),a.point(r,z),col)
      ribbon(-5.1,5.1,0,pavement)
      for(const s of sides){
        const edge=(row,d=0,z=0)=>row.point(s*(row.w+d),z)
        const side=(p,q,r,t,col,mat=0)=>s>0?quad(p,q,r,t,col,mat):quad(t,r,q,p,col,mat)
        side(a.point(s*5.1),b.point(s*5.1),edge(b),edge(a),shoulder)
        ribbon(5.07*s-.076,5.07*s+.076,.013,s===sign?gold:white)
        // Barrier profile, battered toe, inset shaft and pale coping.
        const lip=(row,d,z)=>edge(row,-d,z*Math.min(1,.035+(row.w-5.5)*2))
        const profile=[[.38,0],[.34,.21],[.19,.43],[.16,.98],[0,.98],[0,0]]
        for(let k=1;k<profile.length;k++){
          const p=profile[k-1],q=profile[k]
          side(lip(a,...p),lip(b,...p),lip(b,...q),lip(a,...q),k===4?cap:cement)
        }
        if(span){
          side(edge(a),edge(b),edge(b,0,-.54),edge(a,0,-.54),cement)
          side(edge(a,0,-.54),edge(b,0,-.54),edge(b,-.31,-.54),edge(a,-.31,-.54),soffit)
        }else{
          // Narrow retained median and planted outer banks. Bring the
          // slopes back to vertical at both abutments to close the ends.
          const toe=row=>edge(row,Math.min((s===sign?.16:1.15)*row.h,
            Math.abs(row.v-v0)*.35,Math.abs(row.v-v1)*.35),-row.h)
          side(edge(a),edge(b),toe(b),toe(a),s===sign?soffit:earth,s===sign?0:8)
        }
      }
      if(span)ribbon(7.89,-7.89,-.54,soffit)
      // Interpolate dash endpoints on the actual planar facets.
      const dash=(v,d)=>{
        const p=a.point(d,.015),q=b.point(d,.015)
        return p.map((n,k)=>n+(q[k]-n)*(v-a.v)/(b.v-a.v))
      }
      for(let j=Math.floor(a.v/17)*17;j<b.v;j+=17){
        const l=Math.max(a.v,j),r=Math.min(b.v,j+4.3)
        if(r-l<.01)continue
        for(const s of sides){
          const d=s*1.7
          quad(dash(l,d-.073),dash(r,d-.073),dash(r,d+.073),dash(l,d+.073),white)
        }
      }
    }

    // Skew plate girders under a single clear span. No intermediate pier
    // or fill inside the sidewalk and carriageway envelope.
    const [x,y]=xy([u0,v0]),length=(v1-v0)*scale
    const frame=([d,t,z])=>[x+d*factor-t*slope,y+t,z]
    function beam(d,t,z,w,l,h,color){
      const ring=level=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
        frame([d+i*w/2,t+j*l/2,level]))
      const low=ring(z),high=ring(z+h)
      quad(...high,color)
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        quad(low[i],low[j],high[j],high[i],color)
      }
      quad(...low.reverse(),color)
    }
    for(let j=-3;j<=3;j++){
      const d=j*2.37
      beam(d,-length/2,top-1.87,.145,length,1.33,web)
      beam(d,-length/2,top-1.98,.61,length,.11,flange)
      beam(d,-length/2,top-.64,.56,length,.1,flange)
      for(let k=1;k<10;k++)beam(d,-length*k/10,top-1.87,.49,.085,1.23,web)
    }
    for(let k=1;k<=4;k++)beam(0,-length*k/5,top-1.56,14.2,.17,.84,web)
    for(const end of [0,-length]){
      const inward=end===0?-1:1
      beam(0,end+inward*.72,0,16.4,1.44,top-2.13,cement)
      beam(0,end+inward*.67,top-2.13,16.4,1.34,.15,soffit)
      beam(0,end+inward*.14,top-1.98,16.4,.28,1.44,soffit)
      beam(0,end+inward*.8,.05,16.4,1.6,.44,soffit)
      for(let k=-4;k<=4;k++){
        const d=k*1.79
        beam(d,end+inward*1.46,.49,1.74,.045,top-2.62,k%2?cement:[.72,.702,.65])
      }
    }
    // Static context kept on the level spans so all wheels meet asphalt.
    const heading=Math.atan(slope)+(sign>0?Math.PI:0)
    for(const [k,d,id] of [[.29,-3.4,sign>0?1:4],[.71,0,sign>0?3:2]]){
      const [px,py]=frame([d*sign,-length*(sign>0?k:1-k),top])
      place('auto'+id,px,py,1,heading,top)
    }
  }
  batches.push({vertices:finish()})
}
