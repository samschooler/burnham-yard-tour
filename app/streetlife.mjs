// Illustrative street furniture only. Form and palette informed by the local
// 261124 Turntable Lane image and Broncos SAP Meeting 3 pp. 25, 27. Dimensions,
// construction details and species are illustrative. No siting or image textures.
// Right handed, Z up, metres. RGB is sRGB. UVs intentionally unused.
const tau=2*Math.PI
const add=(a,b)=>a.map((x,i)=>x+b[i])
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const mul=(a,s)=>a.map(x=>x*s)
const unit=a=>mul(a,1/Math.hypot(...a))
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const polar=(a,r,z=0)=>[r*Math.cos(a),r*Math.sin(a),z]
const steel=[.19,.17,.16],bronze=[.41,.32,.24],stone=[.71,.67,.61]
export function mesh() {
  const vertices=[]
  function tri(a,b,c,color,m=0,both=false) {
    const n=unit(cross(sub(b,a),sub(c,a)))
    for(const p of [a,b,c]) vertices.push(...p,...n,...color,m,0,0)
    // WebGL draws both sides. Duplicate reversed faces fight for depth.
  }
  function quad(a,b,c,d,...style) {
    tri(a,b,c,...style)
    tri(a,c,d,...style)
  }
  function join(a,b,...style) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length
      quad(a[i],a[j],b[j],b[i],...style)
    }
  }
  function rod(a,b,r,color,n=6,m=0,cap=true,r2=r) {
    const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[2])>.9?[0,1,0]:[0,0,1])),v=cross(w,u)
    const ring=(p,s)=>Array.from({length:n},(_,i)=>{
      const t=tau*i/n
      return add(p,add(mul(u,s*Math.cos(t)),mul(v,s*Math.sin(t))))
    })
    const lo=ring(a,r),hi=ring(b,r2)
    join(lo,hi,color,m)
    if(cap) for(let i=0;i<n;i++) {
      const j=(i+1)%n
      tri(a,lo[j],lo[i],color,m)
      tri(b,hi[i],hi[j],color,m)
    }
  }
  // Bevelled rectangular solid, optionally transformed into a chair frame.
  function block(x,y,z,w,d,h,color,bevel=.006,frame=p=>p) {
    const ring=(height,inset)=>{
      const a=w/2-inset,b=d/2-inset
      return [[-a,-b],[a,-b],[a,b],[-a,b]].map(([i,j])=>frame([x+i,y+j,height]))
    }
    const low=ring(z,0),rim=ring(z+h-bevel,0),top=ring(z+h,bevel)
    quad(...low.slice().reverse(),color)
    join(low,rim,color)
    join(rim,top,color)
    quad(...top,color)
  }
  return {tri,quad,rod,block,join,finish:()=>new Float32Array(vertices)}
}

export function planter() {
  const {block,tri,rod,quad,finish}=mesh()
  block(.29,0,0,.72,3.5,.12,stone)
  block(.29,0,.119,.64,3.42,.014,[.26,.21,.16],.002)
  for(let i=-1;i<=1;i++) {
    block(-.36,i*3.5/3,0,.51,1.10,.065,[.37,.34,.31])
    block(-.36,i*3.5/3,.06,.58,3.5/3-.006,.405,mul(stone,1+i*.025),.012)
  }
  let seed=251127
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let k=0;k<24;k++) {
    const base=[.125+.295*(k%2)+rand()*.035,-1.49+Math.floor(k/2)*.27+rand()*.05,.13]
    const height=.29+rand()*.34
    for(let j=0;j<16;j++) {
      const t=j*2.4+rand()*.45,r=.055+.13*rand(),h=height*(1.18-2.5*r)
      const a=add(base,polar(t,r*.18)),b=add(base,polar(t,r*.5,h*.75))
      const tip=add(base,polar(t,r,h)),s=polar(t+tau/4,.009+rand()*.013)
      const green=mul([[.51,.57,.26],[.69,.66,.35],[.35,.45,.23]][j%3],.8+rand()*.25)
      quad(sub(a,s),add(a,s),add(b,s),sub(b,s),green,4,true)
      tri(sub(b,s),add(b,s),tip,mul(green,1.12),4,true)
    }
    for(let j=0;j<3;j++) {
      const t=rand()*tau,tip=add(base,polar(t,.04+rand()*.095,height*(.86+.22*rand())))
      rod(base,tip,.004,[.38,.44,.2],4,4,false)
      if(j===2) {
        rod(tip,add(tip,polar(t,.04,.13)),.014,[.85,.74,.51],5,4,true,.003)
        continue
      }
      const color=[[.97,.74,.2],[.94,.89,.77],[.72,.4,.69]][Math.floor(k/4)%3]
      for(let p=0;p<6;p++) {
        const a=t+p*tau/6
        quad(tip,add(tip,polar(a-.46,.028,.006)),add(tip,polar(a,.04,.014)),
          add(tip,polar(a+.46,.028,.006)),color,4,true)
      }
      rod(tip,add(tip,[0,0,.011]),.012,[.83,.49,.12],5,4,true,.007)
    }
  }
  return finish()
}

export function cafe() {
  const {block,quad,rod,finish}=mesh()
  const axis=(z,h,r,color,n=16)=>rod([0,0,z],[0,0,h],r,color,n)
  axis(0,.045,.32,steel,24)
  axis(.045,.08,.16,bronze)
  axis(.08,.714,.066,steel)
  axis(.67,.72,.24,steel)
  axis(.71,.745,.56,bronze,32)
  axis(.745,.762,.558,[.84,.78,.68],32)
  for(let i=0;i<4;i++) {
    const angle=i*tau/4+.15
    const frame=([x,y,z])=>add(polar(angle,.88+y,z),polar(angle-tau/4,x))
    const wood=mul([.65,.435,.285],1-.035*i)
    block(0,0,.422,.45,.424,.04,wood,.01,frame)
    for(const side of [-1,1]) {
      for(const end of [-1,1]) {
        const foot=frame([side*.207,end*.205,0])
        rod(add(foot,[0,0,.012]),frame([side*.174,end*.168,.426]),.013,steel)
        rod(foot,add(foot,[0,0,.029]),.016,bronze)
      }
      rod(frame([side*.174,-.17,.415]),frame([side*.174,.18,.415]),.016,steel)
      rod(frame([side*.174,.168,.42]),frame([side*.174,.223,.805]),.012,steel)
    }
    // Curved plywood back on a pair of inclined steel uprights.
    const rail=(x,z)=>frame([x,.25-.85*x*x+.14*(z-.75),z])
    for(let j=0;j<8;j++) {
      const x=(j-4)*.058,y=x+.058
      const top=x=>.868-.48*x*x
      quad(rail(x,.64),rail(y,.64),rail(y,top(y)),rail(x,top(x)),wood,0,true)
    }
  }
  axis(.762,2.71,.024,bronze)
  axis(1.94,2.04,.048,steel)
  axis(2.69,2.755,.04,steel)
  for(let i=0;i<8;i++) {
    const a=i*tau/8
    const fabric=mul([.95,.925,.87],i%2?.97:1)
    const panel=(t,r,z)=>polar(a+tau*t/8,r*(1-.068*Math.sin(Math.PI*t)),z-.032*r*Math.sin(Math.PI*t))
    for(let j=0;j<4;j++) {
      const t=j/4,u=t+.25
      for(const [r,z,s,h] of [[.018,2.67,.78,2.37],[.78,2.37,1.5,2.14],[.018,2.71,.34,2.58]]) {
        quad(panel(t,r,z),panel(t,s,h),panel(u,s,h),panel(u,r,z),fabric,0,true)
      }
      rod(panel(t,1.492,2.14),panel(u,1.492,2.14),.008,[.78,.72,.65],5,0,false)
    }
    const joint=polar(a,.78,2.357)
    rod([0,0,2.65],joint,.012,bronze)
    rod(joint,polar(a,1.49,2.13),.011,bronze)
    rod([0,0,2],joint,.011,bronze)
  }
  return finish()
}

export function lights(length) {
  if(!Number.isFinite(length)||length<=0) throw RangeError('Expected a positive span in metres')
  const {rod,finish}=mesh()
  const count=Math.min(32,Math.max(1,Math.round(length/1.05)))
  const sag=Math.min(.72,length*.046)
  const cable=t=>[(t-.5)*length,0,5.35-4*sag*t*(1-t)]
  for(let i=0;i<count*2;i++) rod(cable(i/(count*2)),cable((i+1)/(count*2)),.009,steel,6,0,false)
  for(let i=0;i<count;i++) {
    const [x,y,z]=cable((i+.5)/count)
    const part=(bottom,top,r,s,color,m=0,cap=false)=>
      rod([x,y,z+bottom],[x,y,z+top],r,color,8,m,cap,s)
    part(-.072,.008,.034,.023,steel,0,true)
    part(-.082,-.07,.028,.03,bronze,0,true)
    const glow=[1,.82,.49]
    part(-.198,-.178,.012,.043,glow,3)
    part(-.178,-.14,.043,.052,glow,3)
    part(-.14,-.112,.052,.044,glow,3)
    part(-.112,-.081,.044,.022,glow,3)
    part(-.201,-.198,.007,.012,glow,3,true)
  }
  return finish()
}
