// Protomaps Basemap z15, 6825/12437–8 and 6826/12437. © OpenStreetMap
// contributors, ODbL. Local replication 2026-12-16. UV via toPlan, two
// decimal places to join adjacent paths, not survey precision. The central
// knots are shared with the original IMP concept. No connections added to
// the proposed interchange. is_bridge identifies spans, not their heights.
import {profile,knots as gradeKnots} from './sixth-profile.mjs'
import {xy,uv,scale} from './plan.mjs'
import {mesh} from './streetlife.mjs'

export const freeway=[
  [[-891.3,1882.99],[-724.55,1881.69],[-656.47,1879.49],[-606.72,1876.25],[-504.49,1870.87],
  [-302.64,1855.47],[-200,1847],[-24,1834],[78,1830],[146,1828],
  [221,1824],[290,1819],[353,1813],[392,1811],[461,1813],
  [509,1816],[570,1819],[621,1820],[740,1820],[1283,1820],
  [1374.96,1811.75]],
  [[-891,1863.75],[-722.65,1861.8],[-606.18,1855.72],[-504.21,1848.74],[-313.38,1833.71],
  [-213,1825],[-26,1807],[76,1801],[283,1790],[332,1789],
  [509,1796],[587,1800],[643,1801],[780,1805],[1293,1801],
  [1303.85,1799.53],[1323.14,1793.52],[1338.95,1784.8],[1344.62,1779.49],[1351.52,1770.8],
  [1359.5,1755.22],[1362.43,1744.62],[1362.99,1728.43],[1370.16,1695.37]]
]

// Full outside parapet and stripe breaks, rounded outward to whole u.
// EB south (-5.5 metres in sixth), WB north (+5.5).
export const openings=[
  [[-872,-753],[-359,-328],[-52,-34],[1273,1319]],
  [[-718,-647],[165,186]]
]

// motorway_link centerlines, split at shared nodes and tile seams.
const riverIn=[[-891.24,1895.82],[-656.47,1879.49]]
const riverOut=[[-891.09,1840.99],[-606.18,1855.72]]
const loop=[[-242.48,1886.02],[-236.27,1923.35],[-223.6,1963.38],[-221.82,1975.24],[-221.77,1988.86],
  [-224.69,2002.34],[-229.96,2015.99],[-236.59,2029.49],[-245.45,2041.23],[-254.45,2050.08],
  [-265.69,2057.82],[-279.89,2065.73],[-296.21,2071.41],[-310.06,2074.51],[-325.04,2075.85],
  [-341.63,2075.6],[-355.26,2072.77],[-368.27,2068.17],[-378.94,2062.6],[-394.59,2050.64],
  [-408.51,2035.46],[-419.84,2018.67],[-425.98,2001.54],[-428.66,1981.99],[-428.74,1961.15],
  [-427.41,1952.33],[-422.9,1934.67],[-414.31,1917.16],[-408.77,1909.13],[-395.21,1894.32],
  [-376.94,1880.3],[-366.07,1874.33],[-340.49,1864.6],[-302.64,1855.47]]
const entry=[[-55.86,2058.59],[-69.54,2042.45],[-89.2,2017.36],[-101.9,1998.65],[-111.64,1977.2],
  [-113.65,1968.87],[-115.69,1954.29],[-116.12,1940.02],[-113.11,1919.33],[-109.2,1906.01],
  [-100.97,1889.14],[-86.44,1871.45],[-79.53,1865.17],[-62.24,1853.23],[-23.82,1833.84]]
const exit=[[75.12,1748.15],[87.77,1754.35],[121.62,1768.81],[153.61,1781.19],[198.11,1794.64]]
const kalamath=[[1227.92,1820.35],[1282.66,1825.1],[1348.17,1831.1],[1354.74,1834.28],[1360.83,1840.02],
  [1364.45,1846.26],[1370.83,1863.07],[1372.86,1876.21]]
const lead=[[-767.22,1922.9],[-658.66,1921.51],[-645.78,1922.42],[-634.38,1924.29],[-605.13,1932.52],
  [-573.26,1947.14]]
const south=[[-573.26,1947.14],[-469.72,2021.28],[-415.09,2061.94],[-390.14,2079.48],[-366.18,2094.94],
  [-345.46,2106.72],[-298.96,2128.34],[-229.4,2154.51]]
const fly=[[-573.26,1947.14],[-521.3,1970.82],[-481.48,1991.82],[-453.21,2002.29],[-440.2,2005.29],
  [-422.24,2007.78],[-403.67,2008.35],[-386.09,2007.64],[-368.77,2005.32],[-351.58,2001.57],
  [-327.97,1992.49],[-302.15,1978.6],[-285.24,1966.19],[-263.41,1945.26],[-244.32,1920.82],
  [-229.07,1896.55],[-215.93,1870.04],[-205.77,1841.94],[-199.56,1815.14],[-196.31,1791.56],
  [-194.77,1773.76],[-194.49,1752.27],[-195.27,1741.7],[-200.37,1705.64],[-206.02,1684.82],
  [-223.15,1642.88],[-262.35,1559.67],[-317.93,1437.24]]
const join=[[-317.93,1437.24],[-381.19,1311.8]]
const north=[[75.12,1748.15],[-20.4,1698.67],[-153.87,1631.39],[-176.83,1617.21],[-199.05,1600.78],
  [-218.43,1584.35],[-232.47,1570.45],[-253.49,1545.69],[-279.52,1506.19],[-317.93,1437.24]]
const curl=[[75.12,1748.15],[42.15,1737.06],[25.91,1732.8],[11.91,1730.29],[-2.33,1728.58],
  [-15.58,1728.31],[-39.21,1730.81],[-53.44,1733.75],[-71.98,1739.44],[-107.81,1757.22],
  [-125.1,1769.15],[-133.61,1776.72],[-139.9,1783.16],[-149.87,1795.38],[-162.43,1813.87],
  [-169.93,1826.89],[-178.89,1844.4],[-188.46,1866.56],[-194.68,1889.19],[-198.2,1907],
  [-201.81,1935.08],[-202.37,1949.67],[-201.9,1972.91],[-200.47,1991.67],[-197.15,2015.54],
  [-193.75,2031.4],[-188.36,2048.21],[-178.98,2070.3],[-172.99,2083.26],[-160.9,2103.42],
  [-149.2,2119.56],[-135.52,2136.34]]
const across=[[-109.14,1671.77],[-120.79,1668.93],[-146.06,1666.31],[-165.61,1666.7],[-184.92,1669.19],
  [-200.75,1672.62],[-218.67,1678.62],[-227.94,1682.5],[-249.81,1694.62],[-261.78,1702.52],
  [-344.27,1754.79],[-418.1,1803.03],[-438.61,1813.05],[-464.83,1820.37],[-504.3,1826.3]]

// Use the tile-core segment, so an endpoint inside an adjacent tile's
// buffer cannot remove its continuation. Keep the independent ground
// links under the spans. decodeBase omits refs and bridge/link flags.
const ramps=[riverIn,riverOut,loop,entry,exit,kalamath,lead,south,fly,join,north,curl,across]
function near(path,[u,v]){
  return path.some(([x,y],i)=>{
    if(!i)return false
    const [a,b]=path[i-1],dx=x-a,dy=y-b
    const k=Math.min(1,Math.max(0,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy)))
    return Math.hypot(u-a-k*dx,v-b-k*dy)<.4
  })
}
export function replacedHighway(name,span){
  if(name==='West 6th Avenue Freeway')return span.every(p=>{
    const [u,v]=uv(p)
    return u>=-891.4&&u<=1375&&v>=1695&&v<1890
  })
  if(name)return false
  const [a,b]=span.map(uv)
  return [a,b,mix(a,b,.5)].every(p=>ramps.some(path=>near(path,p)))
}

const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
const r=2.5/scale,lip=5.5/scale
const road=[.38,.396,.409],white=[.941,.931,.87],stone=[.691,.65,.61]
const low=.012
function at(path,x){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i]
    if(x>=a&&x<=c)return b+(d-b)*(x-a)/(c-a)
  }
  throw Error('Missing ramp station '+x)
}

// Section endpoints in plan order, followed by elevation. A missing
// barrier at either side means this edge is shared with adjacent paving.
function row(a,b,z,left=true,right=true){
  return {a:xy(a),b:xy(b),z,left,right}
}
function section([u,v],z,dx=0,dy=r){
  return row([u-dx,v-dy],[u+dx,v+dy],z)
}
function interpolate(t,points){
  for(let i=1;i<points.length;i++){
    const [l,a]=points[i-1],[h,b]=points[i]
    if(t<=h)return a+(b-a)*(t-l)/(h-l)
  }
  return points.at(-1)[1]
}
// Cross sections normal to the angle bisector except at shared joints.
function run(path,marks){
  const offsets=[0]
  const normal=(a,b)=>{
    const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)
    return [-y/d,x/d]
  }
  for(let i=1;i<path.length;i++){
    const [u,v]=path[i],[a,b]=path[i-1]
    offsets.push(offsets.at(-1)+Math.hypot(u-a,v-b))
  }
  const levels=marks.map(([i,z])=>[offsets.at(i),z])
  return path.map((p,i)=>{
    const a=i?normal(path[i-1],p):normal(p,path[1])
    const b=i+1<path.length?normal(p,path[i+1]):a
    const f=r/(1+a[0]*b[0]+a[1]*b[1])
    return section(p,interpolate(offsets[i],levels),(a[0]+b[0])*f,(a[1]+b[1])*f)
  })
}

// Intersect the 5 m link with the outer 5.5 m deck edge. Keep only
// exposed pavement. The tip is a triangle and the inside parapet stops
// at the exact throat. Ascending u for both directions.
function merge(path,side,first,last){
  const line=freeway[side],sign=side?-1:1
  const gap=u=>(at(path,u)-at(line,u))*sign
  const knots=[first,...[...line,...path].map(p=>p[0]).filter(x=>x>first&&x<last),last].sort((a,b)=>a-b)
  const cuts=new Set(knots)
  for(let i=1;i<knots.length;i++){
    const l=knots[i-1],h=knots[i]
    for(const target of [lip-r,lip,lip+r]){
      const t=(target-gap(l))/(gap(h)-gap(l))
      if(t>0&&t<1)cuts.add(l+(h-l)*t)
    }
    for(const n of gradeKnots)if(n>l&&n<h)cuts.add(n)
  }
  return [...cuts].sort((a,b)=>a-b).filter(u=>gap(u)>=lip-r-1e-7).map(u=>{
    const v=at(line,u),d=gap(u),open=d<lip+r-1e-7
    const near=[u,v+sign*Math.max(lip,d-r)],far=[u,v+sign*(d+r)]
    return side?row(far,near,profile(u,side),true,!open):row(near,far,profile(u,side),!open,true)
  })
}

// Splay a shared 5 m section into two 5 m links without overlapping
// faces or a concrete wall across the split. The short shared divider
// is interpolated from the two visible centerlines.
function fork(a,b,z,axis=0){
  const first=a[0][axis],last=a.at(-1)[axis]
  const stations=new Set([...a,...b].map(t=>t[axis]))
  const sample=(path,t)=>{
    for(let i=1;i<path.length;i++){
      const l=path[i-1][axis],h=path[i][axis]
      if((t-l)*(t-h)<=0)return mix(path[i-1],path[i],(t-l)/(h-l))[1-axis]
    }
  }
  const make=(t,s)=>axis?[s,t]:[t,s]
  const left=[],right=[]
  for(const t of [...stations].sort((u,v)=>(u-v)*Math.sign(last-first))){
    const lo=sample(a,t),hi=sample(b,t),m=(hi+lo)/2
    const open=hi-lo>=2*r
    left.push(row(make(t,lo-r),make(t,Math.min(m,lo+r)),z,true,open))
    right.push(row(make(t,Math.max(m,hi-r)),make(t,hi+r),z,open,true))
  }
  return [left,right]
}
function ribbons(){
  // Link grades and flyover stacking are illustrative. Keep the two long
  // loops above both through decks and I-25. Leave the CML ground loop
  // below 6th. Cross-sections share heights with sixth at every throat.
  const paths=[]
  function approach(path,i,z){
    const main=merge(path.slice(i),0,path.at(i)[0],path.at(-1)[0])
    const start=run(path.slice(0,i+1),[[0,low],...z,[-1,main[0].z]])
    paths.push([...start.slice(0,-1),...main])
  }
  approach(loop,30,[[18,low],[22,2.5]])
  approach(entry,13,[[6,.8]])
  for(const [i,line] of [riverIn,riverOut].entries()){
    const side=merge(line,i,Math.max(line[0][0],freeway[i][0][0]),line[1][0])
    paths.push(side)
  }
  const east=merge(kalamath,0,1227.92,1348.17)
  paths.push([...east,...run(kalamath.slice(2),[[0,east.at(-1).z],[-1,low]]).slice(1)])
  paths.push(merge(exit,1,75.12,198.11))
  const z=profile(75.12,1)
  const [nw,sw]=fork([north[0],[25.91,at(north.slice(0,2).reverse(),25.91)]],curl.slice(0,3),z)
  const lower=run(curl.slice(2),[[0,z],[7,12.2],[13,16.2],[16,16.2],[21,10],[-1,low]])
  // Westbound travel makes the right edge of a normal section north.
  const flip=s=>({...s,a:s.b,b:s.a,left:s.right,right:s.left})
  paths.push([...sw,...lower.slice(1).map(flip)])

  const forkZ=10.3
  const end=fly.at(-2),v=end[1]
  const other=at(north.slice(6,8).map(([x,y])=>[y,x]).reverse(),v)
  const [westFan,eastFan]=fork([join[0],end],[...north.slice(7).reverse(),[other,v]],forkZ,1)
  const branch=run(north.slice(1,7),[[0,z],[2,12],[-1,forkZ]])
  paths.push([...nw,...branch.map(flip),...eastFan.reverse().map(flip)])
  paths.push([section(join[0],forkZ,r,0),section(join[1],low,r,0)])

  const forkWest=7.4
  const inlet=run(lead,[[0,low],[-1,forkWest]])
  inlet[inlet.length-1]=section(lead.at(-1),forkWest)
  paths.push(inlet)
  const [top,base]=fork(fly.slice(0,2),[south[0],[-521.3,at(south,-521.3)]],forkWest)
  const upper=run(fly.slice(1,-1),[[0,forkWest],[5,10.8],[13,16.4],[22,16.4],[-1,forkZ]])
  paths.push([...top,...upper.slice(1,-1),...westFan.reverse()])
  paths.push([...base,...run(south.slice(1),[[0,7.5],[2,7.5],[-1,low]])])
  paths.push(run(across,[[0,low],[9,7.5],[10,7.5],[-2,low],[-1,low]]))
  return paths
}

const faces=[]
function build(){
  const {tri,quad,rod,finish}=mesh()
  function top(a,b,c){
    const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    if(Math.abs(area)<1e-6)return
    if(area<0)[b,c]=[c,b]
    faces.push({a,b,c,area:Math.abs(area)})
    tri(a,b,c,road)
    const down=([x,y,z])=>[x,y,z-.72]
    tri(down(c),down(b),down(a),stone)
  }
  for(const rows of ribbons())for(let i=1;i<rows.length;i++){
    const l=rows[i-1],h=rows[i]
    top([...l.a,l.z],[...l.b,l.z],[...h.b,h.z])
    top([...l.a,l.z],[...h.b,h.z],[...h.a,h.z])
    for(const side of ['left','right']){
      if(!l[side]||!h[side])continue
      const point=(s,d,z)=>{
        const [a,b]=side==='left'?[s.a,s.b]:[s.b,s.a]
        const w=Math.hypot(a[0]-b[0],a[1]-b[1])
        return [...mix(a,b,Math.min(.4,d/Math.max(.1,w))),s.z+z]
      }
      const barrier=s=>Math.min(.65,s.z*.52)
      const wall=(x,y,p,q)=>{
        const a=point(l,x,p(l)),b=point(h,x,p(h)),c=point(h,y,q(h)),d=point(l,y,q(l))
        if(Math.hypot(...b.map((n,j)=>n-c[j]))>.0001)tri(a,b,c,stone)
        if(Math.hypot(...a.map((n,j)=>n-d[j]))>.0001)tri(a,c,d,stone)
      }
      wall(0,0,()=>-.72,barrier)
      wall(0,.18,barrier,barrier)
      wall(.18,.18,barrier,()=>0)
      if([h,l].every(s=>Math.hypot(s.a[0]-s.b[0],s.a[1]-s.b[1])>1.6)){
        const a=point(l,.34,.012),b=point(h,.34,.012),c=point(h,.46,.012),d=point(l,.46,.012)
        if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))quad(a,b,c,d,white)
        else quad(d,c,b,a,white)
      }
    }
  }
  // Representative supports only at clear stations between crossings.
  for(const p of [fly[2],fly[7],fly[11],fly[21],fly[24],fly[26],south[1],south[3],
    curl[5],curl[9],curl[13],curl[24],north[1],north[2],north[6],lead[4],
    exit[2],entry[9],loop[25],across[8],across[11]]){
    const [x,y]=xy(p),z=surface(x,y,Infinity)
    if(z>2)rod([x,y,0],[x,y,z-.72],.79,stone,12)
  }
  return finish()
}
let vertices
export function edges({batches}){
  vertices??=build()
  batches.push({vertices})
}

// Test the same triangles as rendering. Retain the current level at
// crossings. Ground movement must not jump onto an overhead structure.
function surface(x,y,previous){
  for(const {a,b,c,area} of faces){
    const t=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/area
    if(t< -1e-6||t>1.000001)continue
    const s=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/area
    if(s< -1e-6||s+t>1.000001)continue
    const z=a[2]+t*(b[2]-a[2])+s*(c[2]-a[2])
    if(previous===Infinity||z<.35||Math.abs(previous-z)<.5)return z
  }
  return 0
}
export function edgeGrade(x,y,previous){
  const [u,v]=uv([x,y])
  if(v<1300||v>2160||u>205&&u<1220)return 0
  vertices??=build()
  return surface(x,y,previous)
}
