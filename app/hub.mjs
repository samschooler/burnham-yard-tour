// Denver Planning Board draft, December 2026. M6.A/C (PDF p. 98) and
// pp. 110–111 F. Looking south, the illustrated rack and canopy are on
// the right, on the station side of Osage approaching 10th. The location,
// capacity, equipment and finishes here are examples in IMP paper space.
// Monitored parking and overnight storage are policy goals, not depicted.
import {xy} from './plan.mjs'
import {mesh} from './streetlife.mjs'

const tau=2*Math.PI, sides=[-1,1]
const silver=[.69,.735,.75],steel=[.34,.4,.43],rubber=[.112,.125,.142]
const enamel=[.895,.888,.838],leather=[.32,.193,.123]

function bicycle(g,y,paint,style){
  // Wheel planes run across the parking strip. Alternate the parked direction.
  const direction=style===1?-1:1
  const at=([a,b,h])=>[direction*a,y+direction*b,h]
  const tube=(a,b,r,c=paint,n=7)=>g.rod(at(a),at(b),r,c,n)
  const box=(x,b,z,w,d,h,c)=>g.block(x,b,z,w,d,h,c,.004,at)
  for(const x of [-.52,.52]){
    const point=(t,r,w=0)=>[x+r*Math.cos(t),w,.346+r*Math.sin(t)]
    // A continuous tire and a separate bright rim around an open, spoked wheel.
    for(const [radius,width,color] of [[.323,.023,rubber],[.294,.011,silver]]){
      const ring=t=>Array.from({length:8},(_,j)=>{
        const a=tau*j/8
        return at(point(t,radius+width*Math.cos(a),width*Math.sin(a)))
      })
      let prev=ring(0)
      for(let i=1;i<=32;i++){
        const next=ring(tau*i/32)
        g.join(prev,next,color)
        prev=next
      }
    }
    tube([x,-.079,.346],[x,.079,.346],.027,steel,10)
    for(let i=0;i<20;i++){
      const t=tau*i/20,s=i%2?1:-1
      g.rod(at(point(t+s*.64,.024,s*.041)),at(point(t,.294)),.0027,silver,4,0,false)
    }
    tube(point(.35,.217),point(.35,.267),.009,[.98,.6,.095])
  }
  const axle=[-.084,0,.296],seat=[-.221,0,.786],head=[.365,0,.852]
  tube(axle,seat,.021)
  tube(axle,[.411,0,.7],.024)
  tube(style===1?[-.145,0,.51]:seat,head,.018)
  tube(head,[.411,0,.7],.025)
  for(const s of sides){
    const rear=[-.52,.065*s,.346]
    tube(rear,[-.084,s*.046,.296],.012)
    tube(rear,seat,.011)
    tube([.52,s*.062,.346],[.411,s*.052,.7],.015)
    tube([.411,s*.052,.7],[.411,0,.7],.017)
    tube([.396,0,.99],[.347,.2*s,1.04],.012,silver)
    tube([.347,.2*s,1.04],[.303,.32*s,1.04],.019,rubber)
    const px=-.084+.126*s,pz=.296+.107*s
    tube([-.084,.083*s,.296],[px,.091*s,pz],.013,silver)
    box(px,.149*s,pz-.011,.074,.116,.024,rubber)
    tube([-.52,-.055,.346+s*.035],[-.084,-.055,.296+s*.089],.005,steel)
  }
  tube([-.084,-.065,.296],[-.084,-.048,.296],.091,steel,18)
  tube([-.084,-.09,.296],[-.084,.09,.296],.027,silver)
  tube(head,[.329,0,.99],.014,silver)
  tube([.329,0,.99],[.396,0,.99],.014,steel)
  tube(seat,[-.254,0,.9],.016,silver)
  tube([-.254,-.061,.887],[-.254,.061,.887],.037,leather,10)
  tube([-.258,0,.888],[-.1,0,.888],.026,leather)
  if(style===1){
    // Open city basket supported from the handlebar stem.
    box(.557,0,.78,.27,.326,.018,steel)
    for(const s of sides){
      for(const k of [-1,0,1])tube([.557+.13*s,k*.159,.796],[.557+.15*s,k*.18,.957],.006,steel)
      tube([.557+.15*s,-.18,.957],[.557+.15*s,.18,.957],.009,steel)
      tube([.407,.18*s,.957],[.707,.18*s,.957],.009,steel)
    }
    tube([.39,0,.787],[.446,0,.787],.013,steel)
  }
}

export function hub({batches,place}){
  const g=mesh(),[x,y]=xy([726.85,767]),floor=.021
  // Flush paving meets the existing west walk. Keep all furniture behind it.
  g.block(0,0,-floor,3.12,6.6,floor,[.746,.728,.686],.005)
  for(let i=-2;i<=2;i++){
    const v=i*1.2
    for(const s of sides){
      const a=.32*s
      g.rod([a,v,0],[a,v,.021],.073,steel,12)
      g.rod([a,v,.02],[a,v,.69],.026,silver,10)
      const bend=t=>[s*(.208+.112*Math.cos(t)),v,.69+.112*Math.sin(t)]
      for(let j=0;j<6;j++)g.rod(bend(j*tau/24),bend((j+1)*tau/24),.026,silver,8)
    }
    g.rod([-.208,v,.802],[.208,v,.802],.026,silver,10)
  }
  bicycle(g,-2.20,[.062,.447,.466],0)
  bicycle(g,.20,[.852,.307,.143],1)
  bicycle(g,1.40,[.177,.303,.562],2)

  // Curved cantilever ribs and a slim pale roof, after the p. 111 sketch.
  for(const v of [-3,0,3]){
    g.block(-1.105,v,0,.22,.24,.045,steel)
    g.block(-1.105,v,.035,.13,.143,2.17,enamel)
    const edge=t=>[-.81-.295*Math.cos(t),v,2.20+.295*Math.sin(t)]
    for(let j=0;j<10;j++)g.rod(edge(j*tau/40),edge((j+1)*tau/40),.077,enamel,10)
    g.block(.175,v,2.432,1.99,.143,.13,enamel)
  }
  g.block(0,0,2.557,2.49,6.34,.097,steel,.018)
  g.block(0,0,2.638,2.54,6.4,.066,enamel,.014)
  const vertices=g.finish()
  for(let i=0;i<vertices.length;i+=12){
    vertices[i]+=x
    vertices[i+1]+=y
    vertices[i+2]+=floor
  }
  batches.push({vertices,hub:true})
  place('ped2',x+.82,y-1.1,1,Math.PI/2,floor)
}
