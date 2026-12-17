// Infill interpretation. p. 9/19 oblique masses inside the p. 50 plan.
// Bay proportions, arc sampling, finishes and depths are examples drawn
// from the August community illustrations and Tryba's Turntable Lane.
import {sites,xy} from './plan.mjs'
import {northForms} from './forms-north.mjs'
import {turntableForms} from './forms-turntable.mjs'
import {villageForms} from './forms-village.mjs'
import {parkBay} from './park.mjs'

export const forms={...northForms,...turntableForms,...villageForms}
export const level=f=>f?5+(f-1)*3.75:0
const steel=[.205,.194,.182],bronze=[.42,.295,.217],buff=[.812,.766,.688]
const glass=[1,1,1],zinc=[.762,.758,.725]
const tint=(c,t)=>c.map(v=>v*t)
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const up=[0,0,1]
function roof({ring,gable,core,to},quad,tri,cap){
  const z=level(to)
  if(core){
    // Small raised rectangles in the axonometric. No assigned function.
    const [x,y,w,d]=core
    const path=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>xy([x+a*w/2,y+b*d/2]))
    cap(path,z+1.38,[.64,.626,.599],14)
    path.forEach((p,i)=>{
      const q=path[(i+1)%4],l=len(p,q)
      quad([...p,z],[...q,z],[...q,z+1.38],[...p,z+1.38],[.5,.48,.45],0,[(p[1]-q[1])/l,(q[0]-p[0])/l,0])
    })
  }
  if(!gable)return
  // Ridge follows the short-end midpoints, including trapezoid #4.
  const path=ring.map(xy)
  if(gable==='east')path.push(path.shift())
  const [a,b,c,d]=path
  const h=len(a,b)*.085
  const ridge=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,z+h]
  const A=ridge(a,b),B=ridge(d,c)
  for(const [p,q,t,s] of [[a,d,A,B],[b,c,A,B]]){
    const l=len(p,t),L=Math.hypot(l,h)
    const n=[(p[0]-t[0])*h/l/L,(p[1]-t[1])*h/l/L,l/L]
    quad([...p,z],[...q,z],s,t,zinc,16,n,len(p,q),L)
  }
  for(const [p,q,r] of [[a,b,A],[c,d,B]]){
    const n=[(p[1]-q[1])/len(p,q),(q[0]-p[0])/len(p,q),0]
    tri([...p,z],[...q,z],r,zinc,0,n)
  }
}
export function architecture(id,{cap,quad,tri,place}){
  const [name,,family]=sites[id]
  const tiers=forms[id]
  for(const tier of tiers){
    const {from,to,ring,holes=[],green,gable,kind=family}=tier
    const bottom=level(from),height=level(to)
    const record=cap(ring.map(xy),height,green?[.54,.542,.538]:[.636,.631,.616],14,true,holes.map(h=>h.map(xy)))
    Object.assign(record,{name,site:id,bottom,detailed:true,gable})
    roof(tier,quad,tri,cap)
    if(green)planting(tiers,tier,quad,place)
    const northern=id>=16&&id<=27
    const brick=id===12?[.69,.55,.425]:id===30?[.613,.376,.275]:
      [[.682,.393,.278],[.70,.575,.485],[.545,.365,.279]][kind]
    for(const loop of [ring,...holes]){
      const path=loop.map(xy)
      const sign=(loop===ring?1:-1)*Math.sign(path.reduce((area,[x,y],j)=>{
        const b=path[(j+1)%path.length]
        return area+x*b[1]-y*b[0]
      },0))
      for(const [j,a] of path.entries()){
        const b=path[(j+1)%path.length],L=len(a,b)
        if(L<.01)continue
        const dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L,n=[sign*dy,-sign*dx,0]
        const pt=(u,v,z)=>[a[0]+u*dx+n[0]*v,a[1]+u*dy+n[1]*v,z]
        const panel=(l,r,h,k,d,col,mat=0)=>quad(pt(l,d,h),pt(r,d,h),pt(r,d,k),pt(l,d,k),col,mat,n,r-l,k-h)
        const shelf=(l,r,h,inset,d,col)=>quad(pt(l,inset,h),pt(r,inset,h),pt(r,d,h),pt(l,d,h),col,0,up)
        const ledge=(l,r,h,d,col)=>shelf(l,r,h,0,d,col)
        const reveal=(u,d,e,h,k,s,c)=>quad(pt(u,d,h),pt(u,e,h),pt(u,e,k),pt(u,d,k),c,0,[dx*s,dy*s,0])
        const wrap=(l,r,h,k,d,c,m=0)=>{
          panel(l,r,h,k,d,c,m)
          ledge(l,r,k,d,c)
          quad(pt(l,0,h),pt(r,0,h),pt(r,d,h),pt(l,d,h),tint(c,.72),0,[0,0,-1])
          for(const edge of [l,r])reveal(edge,0,d,h,k,edge===l?-1:1,c)
        }
        const arch=id===30&&j<14&&loop===ring
        const curtain=id===0||id===9||id===15||northern&&kind===2
        const skin=gable?zinc:northern&&from?kind===0?brick:buff:brick
        const bays=Math.max(1,Math.round(L/(arch?3.85:curtain?5.6:4.25))),pitch=L/bays
        const mid=pt(L/2,0,0)
        const next=tiers.some(t=>t.from===to&&t.ring.some((p,i)=>{
          const c=xy(p),e=xy(t.ring[(i+1)%t.ring.length])
          return len(c,mid)+len(e,mid)-len(c,e)<.025
        }))
        // Only exposed roof edges get a coping. Keep the facade continuous
        // where a setback edge and a lower edge share the same plane.
        if(!gable&&!next){
          const band=curtain?bronze:steel
          panel(0,L,height-.25,height+.27,.02,skin)
          panel(0,L,height,height+.27,-.24,skin)
          shelf(0,L,height+.27,-.24,.075,band)
          panel(0,L,height+.19,height+.27,.075,band)
        }
        const bayColor=gable?zinc:curtain?bronze:skin
        panel(0,L,bottom,height,0,skin,gable?17:1)
        if(pitch<.61)continue
        for(let f=from;f<to;f++){
          const floor=level(f),ceiling=level(f+1),ground=f===0
          const wide=curtain||ground||gable
          const low=floor+(ground?.23:wide?.33:.63),high=ceiling-(wide?.36:.49)
          if(curtain||northern||arch)wrap(0,L,ceiling-.27,ceiling-.04,.285,curtain?bronze:northern?buff:skin)
          for(let k=0;k<bays;k++){
            const l=k*pitch,r=l+pitch
            const inset=Math.min(pitch*.18,ground?.31:wide?.265:.69)
            const w0=l+inset,w1=r-inset
            const col=tint(bayColor,.93+.075*Math.cos((j*5+k*3+id)*.92))
            // Recessed steel lights behind full-depth jambs and soffits.
            const depth=ground?.286:curtain?.38:.31
            const post=Math.min(.17,inset*.75)
            for(const [x,y] of [[l,l+post],[r-post,r]]){
              panel(x,y,floor,ceiling-.01,depth,col,gable||curtain?0:1)
              reveal(x,0,depth,floor,ceiling,-1,tint(col,.86))
              reveal(y,0,depth,floor,ceiling,1,tint(col,.86))
            }
            const frame=gable?[.34,.365,.382]:steel
            panel(w0-.061,w1+.061,low-.085,high+.08,.044,frame)
            panel(w0,w1,low,high,.072,glass,wide?2:7)
            const count=wide?Math.max(1,Math.round((w1-w0)/1.17)):2
            for(let i=1;i<count;i++){
              const u=w0+(w1-w0)*i/count
              panel(u-.033,u+.033,low,high,.117,frame)
            }
            const rail=ground?3.34:high-.72
            panel(w0,w1,rail-.038,rail+.038,.126,frame)
            if(gable)for(let z=low+.6;z<rail-.2;z+=.58)panel(w0,w1,z-.022,z+.022,.115,frame)
            if(arch&&f===to-1){
              const rad=(w1-w0)/2,c=w0+rad
              const pos=(i,r)=>pt(c+r*Math.cos(i*Math.PI/16),.153,high-rad+r*Math.sin(i*Math.PI/16))
              for(let i=0;i<16;i++){
                const p=pos(i,rad),q=pos(i+1,rad)
                quad(p,q,[q[0],q[1],high+.1],[p[0],p[1],high+.1],skin,0,n)
                quad(p,pos(i,rad+.119),pos(i+1,rad+.119),q,tint(skin,1.14),0,n)
              }
            }
            parkBay({id,k,pt,w0,w1,low,high,f,panel,ledge,quad,n,kind})
            wrap(w0-.07,w1+.07,low-.1,low-.005,.208,curtain?bronze:buff)
            if(!ground||pitch<2.4||id===12)continue
            if((k+id)%3===0||arch){
              wrap(l+.19,r-.19,3.46,3.62,1.29,frame)
              panel(l+.27,r-.27,3.5,3.536,1.3,[1,.78,.45],3)
            }
            if((id===0||id===1||id===9)&&Math.abs(dy)>.98&&k%3===1){
              // Blade signs as in SAP p.61. No fictional shop identities.
              const u=l+.14
              for(const s of [-1,1])reveal(u+s*.075,.28,1.19,3.92,6.03,s,frame)
              panel(u-.075,u+.075,3.92,6.03,1.19,frame)
              for(const z of [3.91,6.04])wrap(u-.085,u+.085,z,z+.06,1.2,[1,.825,.521],3)
            }
          }
        }
      }
    }
  }
}

// Narrow planted edges on the visibly recessed decks. Check the planting
// envelope against the next floor rather than extending it through a wing.
function contains(ring,x,y){
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[j],[c,d]=ring[i]
    if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))inside=!inside
  }
  return inside
}
function planting(tiers,tier,quad,place){
  const ring=tier.ring.map(xy),top=level(tier.to)
  const above=tiers.filter(t=>t.from===tier.to).map(t=>t.ring.map(xy))
  const open=([x,y])=>contains(ring,x,y)&&above.every(p=>!contains(p,x,y))
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],length=len(a,b)
    if(length<4)continue
    const dx=(b[0]-a[0])/length,dy=(b[1]-a[1])/length
    const v=contains(ring,a[0]+(b[0]-a[0])*.5+dy*.05,a[1]+(b[1]-a[1])*.5-dx*.05)?1:-1
    const pt=(d,w,h=0)=>[a[0]+d*dx+v*dy*w,a[1]+d*dy-v*dx*w,top+h]
    for(let d=1.25;d<length-1.2;d+=1.03){
      if(![-.6,0,.6].every(s=>[.36,1.21,1.8].every(w=>open(pt(d+s,w)))))continue
      const left=d-.515,right=d+.515
      quad(pt(left,.47,.42),pt(right,.47,.42),pt(right,1.11,.42),pt(left,1.11,.42),bronze)
      for(const w of [.47,1.11]){
        const s=w===.47?-v:v
        quad(pt(left,w),pt(right,w),pt(right,w,.42),pt(left,w,.42),steel,0,[s*dy,-s*dx,0])
      }
      place('foliage'+(i+Math.round(d))%3,...pt(d,.79).slice(0,2),1.04,Math.atan2(dy,dx),top+.415)
    }
  }
}
