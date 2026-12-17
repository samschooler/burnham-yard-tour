// Skew junction from the p. 50 roadway and IMP p. 15 network.
// Section widths from pp. 30–32 and 41. Returns, refuge noses, paint,
// luminaires, crossing positions and transitions are illustrative.
import {eighth} from './trail.mjs'
import {xy} from './plan.mjs'
import {mesh} from './streetlife.mjs'

const ft=.3048,road=[.36,.38,.39],walk=[.76,.735,.68],curb=[.87,.843,.77]
const white=[.96,.94,.84],gold=[1,.68,.14],bike=[.22,.54,.405],grass=[.49,.57,.29]
const graphite=[.183,.209,.227],metal=[.39,.42,.43]
export const center=[486,1395]
const [x,y]=xy(center)
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const mix=(a,b,t)=>a.map((q,i)=>q*(1-t)+b[i]*t)
const offset=(a,b,d)=>[a[0]+b[0]*d,a[1]+b[1]*d]
// Local frames point OUT from the junction. Positive lateral is left.
function arm(dx,dy,left,right,station,end) {
  const len=Math.hypot(dx,dy),along=[dx/len,dy/len],normal=[-dy/len,dx/len]
  const at=(t,d)=>offset(offset([x,y],along,t),normal,d)
  return {along,normal,at,left,right,station,end}
}
const park=37*ft
const east=arm(52,-18,18*ft,18*ft,20.6,30)
const north=arm(0,1,park,park,17.5,23)
const west=arm(-2,1,19.5*ft,19.5*ft,22,27.8)
const south=arm(0,-1,park,park,17.5,23)
const legs=[east,north,west,south]
// Interpolate the *same* edge sections as the approaching strips.
// East uses the asymmetric 8th ROW (1.95 m south road offset), west
// ends in a vertical paper-space cut across the sloping carriageway.
const roadEnd=xy([450,1377]),westSkew=Math.hypot(1,50/69)
export const seam=.76
const edge=(i,d)=>{
  const a=xy(eighth[0]),b=xy(eighth[1+i]),k=sub(b,a)
  return offset(xy(eighth[i]),[-k[1],k[0]],(d-1.95)/Math.hypot(...k))
}
export const eastTie=(d,k=seam)=>mix(edge(0,d),edge(1,d),k)
function landing(a,d){
  if(a===west)return [roadEnd[0],roadEnd[1]-d*westSkew]
  if(a===east)return eastTie(d)
  return a.at(a.end,d)
}
export const crossingY=14.13
const q=(a,b,c,t)=>mix(mix(a,b,t),mix(b,c,t),t)
// Ruled sections with a constant clear width through the bend. The
// two-way track joins the Parkway outside the pedestrian zebra.
export function apron(t,d=0){
  const a=north.at(crossingY,-34*ft),b=eastTie(1.95+4.44+6*ft)
  const c=[a[0],y+9.7]
  const [dx,dy]=sub(mix(c,b,t),mix(a,c,t))
  const n=Math.hypot(dx,dy)
  const endNormal=sub(eastTie(1),eastTie(0))
  const normal=mix([-dy/n,dx/n],endNormal,t**5)
  return offset(q(a,c,b,t),normal,d)
}
export function junction({batches,place}){
  const g=mesh()
  function tri(p,q,r,z,c,m=0){
    const area=cross(sub(q,p),sub(r,p))
    if(Math.abs(area)<1e-7)return
    g.tri([...p,z],[...(area>0?q:r),z],[...(area>0?r:q),z],c,m)
  }
  function band(p,q,r,s,z,c,m=0){tri(p,q,r,z,c,m);tri(p,r,s,z,c,m)}
  const paint=({at},a,b,l,r,z,c,m)=>band(at(a,l),at(a,r),at(b,r),at(b,l),z,c,m)
  // Intersect the offset tangents. Use a common edge for sidewalk,
  // curb and pavement at every sample of each corner return.
  for(const [i,a] of legs.entries()){
    const b=legs[(i+1)%4]
    const p=a.at(0,a.left),q=b.at(0,-b.right)
    const delta=sub(q,p),k=cross(a.along,b.along)
    const ta=cross(delta,b.along)/k,tb=cross(delta,a.along)/k
    const meet=a.at(ta,a.left)
    const radius=Math.min(5.6,a.station-ta-1.8,b.station-tb-1.8)
    const start=a.at(ta+radius,a.left),end=b.at(tb+radius,-b.right)
    const curve=[landing(a,a.left),start]
    for(let j=1;j<=16;j++){
      const t=j/16
      curve.push(mix(mix(start,meet,t),mix(meet,end,t),t))
    }
    curve.push(landing(b,-b.right))
    let last
    for(let j=0;j<curve.length;j++){
      const r=curve[j],d=sub(curve[Math.min(curve.length-1,j+1)],curve[Math.max(0,j-1)])
      const n=[d[1]/Math.hypot(...d),-d[0]/Math.hypot(...d)]
      const outside=d=>j===0?landing(a,a.left+d):j===curve.length-1?landing(b,-b.right-d):offset(r,n,d)
      const outer=outside(4.8),lip=outside(.24)
      if(last){
        tri([x,y],last.r,r,.086,road)
        band(last.r,r,outer,last.outer,.088,walk,5)
        band(last.r,r,lip,last.lip,.091,curb)
      }
      last={r,lip,outer}
    }
    const [sx,sy]=offset(curve[9],a.along.map((d,j)=>d+b.along[j]),1.45)
    const f=([u,v,w])=>[sx+u*a.along[0]+v*a.normal[0],sy+u*a.along[1]+v*a.normal[1],w]
    g.rod(f([0,0,.07]),f([0,0,8.1]),.123,graphite,12,0,true,.072)
    g.rod(f([0,0,.08]),f([0,0,.65]),.19,metal,12)
    g.rod(f([0,0,7.7]),f([0,-2.4,8.24]),.068,graphite)
    g.block(0,-2.53,8.17,.43,1,.18,graphite,.04,f)
    g.block(0,-2.54,8.135,.35,.85,.032,[1,.88,.66],.012,f)
    // Example stopped approaches. Leave the crossing interior clear.
    const {at,left,right,station:t,end:h}=a
    const tie=d=>landing(a,d)
    band(at(0,left),at(0,-right),tie(-right),tie(left),.086,road)
    const stripe=(l,r,c,z=.1)=>band(at(t+1.75,l),at(t+1.75,r),tie(r),tie(l),z,c)
    const ns=a===north||a===south
    if(ns){
      // Recessed median with a semicircular nose and separate curb ring.
      for(let j=0;j<24;j++){
        const rim=(n,r)=>at(t+5-Math.sin(n*Math.PI/24)*r,Math.cos(n*Math.PI/24)*r)
        tri(at(t+5,0),rim(j,3.05),rim(j+1,3.05),.096,curb)
        tri(at(t+5,0),rim(j,2.83),rim(j+1,2.83),.097,grass,8)
      }
      paint(a,t+5,h,-3.05,3.05,.096,curb)
      paint(a,t+5,h,-2.83,2.83,.097,grass,8)
      for(const s of [-1,1]){
        paint(a,t-1.56,h,s*31*ft,s*37*ft,.098,bike)
        paint(a,t+2,h,s*31*ft-.06,s*31*ft+.06,.101,white)
        paint(a,t+3,h,s*21*ft-.06,s*21*ft+.06,.101,white)
      }
    }else if(a===west){
      stripe(-5.2,-5.08,white);stripe(5.08,5.2,white)
      stripe(-5.5*ft-.06,-5.5*ft+.06,white);stripe(5.5*ft-.06,5.5*ft+.06,gold)
    }else{
      for(const s of [-1,1]){
        if(s===1)stripe(-.0625,.0625,gold)
        stripe(s*10*ft-.06,s*10*ft+.06,white)
      }
    }
    const count=Math.round((left+right)/.91)
    for(let j=0;j<count;j++){
      const d=(j+.5)*(left+right)/count-right
      paint(a,t-1.55,t+1.55,d-.238,d+.238,.108,white)
    }
    paint(a,t+2.4,t+2.82,ns?3.05:a===west?5.5*ft:.18,ns?31*ft:left-.07,.106,white)
    for(const d of [-right,left]){
      const s=Math.sign(d)
      paint(a,t-1.25,t+1.25,d+s*.26,d+s*.94,.104,gold)
      for(let j=-6;j<=6;j++)for(const k of [.4,.6,.8]){
        const pt=at(t+.18*j,d+s*k)
        g.rod([...pt,.105],[...pt,.123],.033,[.76,.386,.08],6)
      }
    }
    for(const s of [-1,1]){
      const [px,py]=at(t+2.8,s*(left+1.5))
      place('ped'+(i*2+(s+1)/2)%6,px,py,1,i,.091)
    }
  }
  // Carry the cycle lanes beneath each zebra. End the conflict bars
  // at the edge of the transverse crossing rather than across its turn.
  const lo=crossingY-1.58,hi=crossingY+1.58
  for(const s of [-1,1]){
    const d=s*34*ft
    for(let j=0;j<23;j++){
      const a=-15.97+j*(lo+15.97)/23,b=a+.88
      paint(north,a,b,d-3*ft,d+3*ft,.097,bike)
      for(const edge of [d-3*ft,d+3*ft])paint(north,a,b,edge-.051,edge+.051,.101,white)
    }
    paint(north,hi,16.1,d-3*ft,d+3*ft,.099,bike)
    for(const e of [31,37])paint(north,19.13,23,s*e*ft-.05,s*e*ft+.05,.101,white)
  }
  paint(north,lo,hi,-37*ft,37*ft,.103,bike)
  for(const t of [lo+.055,hi-.055])for(let j=-6;j<=6;j++)
    paint(north,t-.05,t+.05,j*1.43-.43,j*1.43+.43,.108,white)
  for(let j=-2;j<=2;j++)paint(north,crossingY-.044,crossingY+.044,3.6*j-.81,3.6*j+.81,.109,white)
  // The landing spans the full turn. Merge the lane and the corner
  // before striping to avoid thin triangular gaps or clipped lines.
  paint(north,lo,hi,-34*ft-1.58,-34*ft,.104,bike)
  const steps=48
  for(let i=0;i<steps;i++){
    const a=i/steps,b=(i+1)/steps
    const half=t=>1.58+(6*ft-1.58)*t*t*(3-2*t)
    const draw=(l,r,z,c)=>band(apron(a,l(half(a))),apron(b,l(half(b))),apron(b,r(half(b))),apron(a,r(half(a))),z,c)
    draw(w=>-w,w=>w,.105,bike)
    for(const s of [-1,1]){
      if(i<9&&s<0)continue
      draw(w=>s*(w-.116),w=>s*(w-.022),.109,white)
    }
    if(i>=8)draw(()=>-.048,()=>.048,.109,white)
  }
  // Taper the draw height into the avenue as well as matching the edges.
  // Otherwise the ~3 cm rendering offset exposes a line at rider height.
  const drop=(d,e,z,c)=>{
    const p=(d,t)=>[...eastTie(1.95+d,seam+.05*t),z-.03*t]
    g.quad(p(d,0),p(d,1),p(e,1),p(e,0),c)
  }
  drop(4.44,4.44+12*ft,.105,bike)
  for(const d of [4.44,4.44+6*ft,4.44+12*ft])drop(d-.05,d+.05,.109,white)
  batches.push({vertices:g.finish()})
}
