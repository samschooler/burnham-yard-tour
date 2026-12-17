// West bikeway, August 2026 IMP pp. 17, 29–30. Approximate p. 17 route
// (detail crop x/2+5, y/2+1115). The drawing supplies a 12 ft section,
// not a vertical alignment. Tapers, approach ramps and markings inferred.
import {xy,scale} from './plan.mjs'
import {roofLevel,westPortal,eastPortal} from './lawn.mjs'
import {mesh} from './streetlife.mjs'

const ft=.3048
const green=[.18,.494,.382],stone=[.825,.787,.69],white=[.977,.957,.841]
const wall=[.642,.613,.563],stripe=[.979,.77,.34]
// Match west8's last bridge span. Leave the 10 ft strip on its tangent
// after the railing ends, clearing the mouth of the cut by u=115.
const bridgePath=u=>[u,1234+(u-44)*2/71+15*ft/scale]
const curves=[
  [bridgePath(97.5),bridgePath(103.5),[108,1247.1],[115,1248.6]],
  [[115,1248.6],[119.2,1249.5],[124,1250.25],[128,1251.5]],
  [[128,1251.5],[148,1257.75],[165,1253],[207,1277]],
  [[207,1277],[242,1297],[265,1313],[300,1313]],
  [[300,1313],[368,1313],[371,1250],[423,1250]],
  [[423,1250],[440,1250],[455,1259],[461,1271]]
]
// December SAP 86 shows one broad southeast bend. This alternative
// retains the August west landing, crosses the cover and clears the
// eastern cut to meet the west Parkway lane near the junction. No
// corresponding city sections or design-level centerline are available.
const direct=[...curves.slice(0,3),
  [[207,1277],[219,1283.9],[258,1281],[300,1291]],
  [[300,1291],[326,1297.19],[356,1304.4],[365,1307.45]],
  [[365,1307.45],[372,1309.82],[375,1307.2],[381,1311]],
  [[381,1311],[385,1313.53],[388,1315.9],[393,1319.5]],
  [[393,1319.5],[411,1332.54],[430,1346.31],[447,1358.63]],
  [[447,1358.63],[455,1364.42],[471,1352.5],[471,1362.5]]
]
function ramp(a,b,u){
  const t=Math.min(1,Math.max(0,(u-a)/(b-a)))
  return t*t*(3-2*t)
}
function level(u,december){
  const deck=roofLevel+.032
  // Follow the sloping deck 6 mm above the shared lane. Ease out of
  // the descent once the full path has turned away from the bridge.
  if(u<111)return .122+(115-u)*7.75/71
  if(u<119)return .122+(119-u)**2/16*7.75/71
  if(u<westPortal)return .122+(deck-.122)*ramp(146,westPortal-3,u)
  if(december)return deck+(.113-deck)*ramp(390,444,u)
  return deck+(.064-deck)*ramp(eastPortal+3,441,u)
}

function route(december){
  const rows=[]
  for(const [a,b,c,d] of december?direct:curves){
    // Finer sections where horizontal and vertical curves overlap.
    const spacing=a[0]<128?.4:.85
    const count=Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1])*scale/spacing)
    for(let i=rows.length?1:0;i<=count;i++){
      const t=i/count,s=1-t
      const [u,v]=a.map((n,k)=>s**3*n+3*t*s*s*b[k]+3*t*t*s*c[k]+t**3*d[k])
      const [du,dv]=a.map((n,k)=>s*s*(b[k]-n)+2*s*t*(c[k]-b[k])+t*t*(d[k]-c[k]))
      const length=Math.hypot(du,dv)
      const prev=rows.at(-1)
      const dist=prev?prev.dist+Math.hypot(u-prev.u,v-prev.v)*scale:0
      const half=ft*(5+ramp(115,147,u)-3*(december?ramp(447,470,u):ramp(446,461,u)))
      const at=(offset,lift=0)=>{
        // Use each edge's station so the inside edge cannot sink into the deck.
        const x=u+dv*offset/(length*scale)
        return [...xy([x,v-du*offset/(length*scale)]),level(x,december)+lift]
      }
      rows.push({u,v,half,dist,at})
    }
  }

  // Index the same two triangles per strip used for rendering. Return an
  // absolute height only on this path. Tunnel traffic stays on the lower grade.
  const byColumn=new Map()
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    const left=a.at(a.half),right=a.at(-a.half),end=b.at(b.half),start=b.at(-b.half)
    for(const [p,q,r] of [[right,start,end],[right,end,left]]){
      const dx=q[0]-p[0],dy=q[1]-p[1],ex=r[0]-p[0],ey=r[1]-p[1]
      const det=dx*ey-dy*ex
      const height=(x,y)=>{
        const s=((x-p[0])*ey-(y-p[1])*ex)/det
        const t=((y-p[1])*dx-(x-p[0])*dy)/det
        // Include the Float32 rounding envelope of rendered edge vertices.
        if(s< -.0001||t< -.0001||s+t>1.0001)return 0
        return p[2]+s*(q[2]-p[2])+t*(r[2]-p[2])
      }
      for(let k=Math.floor(Math.min(p[0],q[0],r[0]));k<=Math.floor(Math.max(p[0],q[0],r[0]));k++){
        if(!byColumn.has(k))byColumn.set(k,[])
        byColumn.get(k).push(height)
      }
    }
  }
  return {rows,byColumn}
}
const august=route(false),city=route(true)
export function cycleGrade(u,v,december=false){
  if(u<97||u>474||v<1239||v>1366)return 0
  const {byColumn}=december?city:august
  const [x,y]=xy([u,v])
  const candidates=byColumn.get(Math.floor(x))
  if(candidates)for(const test of candidates){
    const h=test(x,y)
    if(h)return h
  }
  return 0
}

// White bicycle stencil, drawn in the tangent plane with the front wheel
// in the travel direction. The road surface stays continuous beneath it.
function marking(g,row,s){
  const origin=row.at(s*-.83,.016)
  const north=row.at(1),mid=row.at(0)
  const nx=north[0]-mid[0],ny=north[1]-mid[1]
  const point=(x,y)=>[origin[0]+s*(x*ny+y*nx),origin[1]+s*(y*ny-x*nx),origin[2]]
  const stroke=(x,y,a,b,w=.054)=>{
    const r=w/(2*Math.hypot(a-x,b-y)),u=(b-y)*r,v=(x-a)*r
    g.quad(point(x+u,y+v),point(a+u,b+v),point(a-u,b-v),point(x-u,y-v),white)
  }
  for(const x of [-.51,.51])for(let i=0;i<14;i++){
    const a=i*Math.PI/7,b=(i+1)*Math.PI/7
    stroke(x+.262*Math.cos(a),-.13+.262*Math.sin(a),x+.262*Math.cos(b),-.13+.262*Math.sin(b))
  }
  for(const line of [[-.51,-.13,-.174,.214],[-.51,-.13,-.051,-.13],[-.051,-.13,-.207,.305],
    [-.31,.305,-.116,.305],[-.174,.214,.314,.214],[-.051,-.13,.314,.214],
    [.51,-.13,.263,.345],[.24,.345,.43,.345],[1,-.194,1.24,0],[1,.194,1.24,0]])stroke(...line)
}

export function bikeRoute(december){
  return (december?city:august).rows.map(({u,v,half})=>[u,v,half])
}
export function cycleway({batches},december=false){
  const {rows}=december?city:august
  const g=mesh()
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    const band=(l,r,m,n,lift,col)=>g.quad(a.at(l,lift),b.at(m,lift),b.at(n,lift),a.at(r,lift),col)
    band(-a.half,a.half,-b.half,b.half,0,green)
    for(const s of [-1,1]){
      const edge=(row,d)=>s*(row.half+d)
      const outer=s>0?.134:0,inner=s>0?0:.134
      band(edge(a,inner),edge(a,outer),edge(b,inner),edge(b,outer),0,stone)
      band(edge(a,-.109+inner*.55),edge(a,-.109+outer*.55),
        edge(b,-.109+inner*.55),edge(b,-.109+outer*.55),.009,white)
      const p=a.at(edge(a,.134)),q=b.at(edge(b,.134))
      const low=([x,y])=>[x,y,0]
      const skirt=[p,q,low(q),low(p)]
      g.quad(...(s>0?skirt:skirt.reverse()),wall)
    }
    if(a.dist%4.6<1.68&&a.u>130&&a.u<449)band(-.043,.043,-.043,.043,.009,stripe)
  }
  for(const u of [140,248,329,437]){
    const i=rows.findIndex(r=>r.u>=u)
    for(const s of [-1,1])marking(g,rows[i+s*2],s)
  }
  batches.push({vertices:g.finish(),overCut:true,december})
}
