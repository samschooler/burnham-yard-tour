// Historic Denver 2017 pp. 21, 23–24, 27, 32–33 and LDR pp. 20–21.
// A proposed reuse of the 1924 core, not a survey of surviving fabric.
// x east and y south from the NW corner, in metres. Match the bearing
// of Denver 2022 group 311372. Small westward adjustment (~0.3 m)
// keeps the IMP shared street clear in the registered paper frame.
import {xy,scale} from './plan.mjs'
import {bounds} from './geometry.mjs'
import {mesh} from './streetlife.mjs'
import {shopSign} from './shop-sign.mjs'

export const width=168*.3048,length=436*.3048,split=26.1
const sin=.01265,cos=Math.sqrt(1-sin*sin)
export const shopUV=(x,y)=>[568.8+(cos*x+sin*y)/scale,1192.85+(cos*y-sin*x)/scale]
const origin=xy(shopUV(0,0))
export function shopFloor(x,y){
  const a=(x-origin[0])*cos+(y-origin[1])*sin,b=(x-origin[0])*sin-(y-origin[1])*cos
  return a>=0&&a<=width&&b>=0&&b<=length?.082:0
}
const point=([x,y,z])=>[...xy(shopUV(x,y)),z]
const normal=([x,y,z])=>[cos*x-sin*y,sin*x+cos*y,z]
const brick=[.565,.339,.268],trim=[.53,.27,.176],cap=[.545,.481,.399]
const iron=[.195,.183,.166],steel=[.385,.372,.345],rail=[.51,.314,.18],roof=[.525,.52,.474]
const pane=[.57,.67,.71],ochre=[.81,.513,.163]
const spacing=length/18
// Median sections through directly observed 3DEP cells. 1594.1 m local
// reference. Do not extrapolate the eastern 1965 wing into the proposal.
export const halls=[
  {left:0,right:split,lo:8.50,hi:17.58,front:7.75,back:125.0,
   deck:x=>15.82-.052*Math.abs(x-13.05),top:x=>18.26-.052*Math.abs(x-13.05),runway:9.25},
  {left:split,right:width,lo:33.86,hi:42.79,front:7.62,back:124.91,
   deck:x=>12.54-.053*(x-split),top:x=>14.62-.053*(x-33.86),runway:6.74}
]
export function shop({records,batches,quad,place}){
  const g=mesh(),glass=mesh()
  const face=(a,b,c,d,col,m,n,w,h)=>quad(point(a),point(b),point(c),point(d),col,m,normal(n),w,h)
  const beam=(a,b,r,col=steel)=>g.rod(point(a),point(b),r,col,4,0,false)
  // w,d,h are full dimensions, z is bottom. Use planar ends without
  // coincident bevel faces on the very thin steel sash profiles.
  function box(x,y,z,w,d,h,col,mat=0){
    const l=x-w/2,r=x+w/2,a=y-d/2,b=y+d/2,t=z+h
    const p=[[l,a,z],[r,a,z],[r,b,z],[l,b,z]],q=p.map(([i,j])=>[i,j,t])
    for(const [i,n] of [[0,[0,1,0]],[1,[1,0,0]],[2,[0,-1,0]],[3,[-1,0,0]]]){
      const j=(i+1)%4
      face(p[i],p[j],q[j],q[i],col,mat,n,i%2?d:w,h)
    }
    face(...q,col,0,[0,0,1])
    face(...p,col,0,[0,0,-1])
  }
  function solid(l,a,r,b,h){
    const ring=[[l,a],[r,a],[r,b],[l,b],[l,a]].map(([x,y])=>xy(shopUV(x,y)))
    records.push({parts:[[ring]],box:bounds(ring),height:h,name:'Locomotive Shop'})
  }
  // Facade-local axes. Steel sash set behind the brick reveals.
  function facade(axis,base,s){
    const p=(x,z,d)=>axis?[base+s*d,x,z]:[x,base+s*d,z]
    function part(x,y,z,w,d,h,col,m){
      const [a,b]=p(x,z,y)
      box(a,b,z,axis?d:w,axis?w:d,h,col,m)
    }
    const masonry=(a,b,low,high,offset=0,depth=.54,c=brick)=>
      part((a+b)/2,offset-depth/2,low,b-a,depth,high-low,c,1)
    function sash(a,b,low,high,cols,rows,entry=false){
      const w=(b-a)/cols,h=(high-low)/rows
      const pt=(i,z)=>point(p(i,z,-.245))
      glass.quad(pt(a,low),pt(b,low),pt(b,high),pt(a,high),pane,11)
      for(let j=0;j<=cols;j++)
        part(a+j*w,-.244,low,j===0||j===cols?.124:.063,.153,high-low,iron)
      for(let j=0;j<=rows;j++)
        part((a+b)/2,-.244,low+j*h-.04,b-a,.17,.08,iron)
      if(entry)for(const sign of [-1,1]){
        const x=(a+b)*.5+sign*.125
        part(x,-.08,.87,.038,.042,.66,rail)
        for(const z of [.88,1.47])part(x,-.14,z,.034,.14,.038,rail)
      }
    }
    return {part,masonry,sash}
  }
  // The 3 + 5 opening arrangement, stepped parapet and lettering are
  // read from August community slides 25, 27 and 30. One opening per
  // hall is left open at each end for the walk, an illustrative choice.
  const openings=[[2.1,7.23],[10.48,15.62],[18.87,24],
    [27.76,30.45],[32.12,35.86],[37.1,40.91],[42.24,46],[47.4,49.73]]
  for(const [base,s] of [[0,-1],[length,1]]){
    const {part,masonry,sash}=facade(false,base,s)
    let edge=0
    for(const [i,[a,b]] of openings.entries()){
      const tall=i<3,open=i===1||i===5
      const t=tall?16.05:12.88,high=tall?13.32:11.37
      const stop=i===2?split:i===7?width:(b+openings[i+1][0])/2
      masonry(edge,a,0,t,.012)
      masonry(b,stop,0,t,.012)
      masonry(a,b,high,t,.02)
      if(!open)sash(a,b,.11,3.27,4,1,true)
      else for(const x of [a,b])part(x,-.19,.05,.17,.39,3.41,iron)
      part((a+b)/2,-.185,3.28,b-a,.4,.32,iron)
      sash(a,b,3.61,tall?7.03:high,4,tall?2:4)
      if(tall){
        masonry(a,b,7.03,8.52,-.04)
        sash(a,b,8.52,high,4,3)
      }
      part((a+b)/2,-.02,high,b-a+.18,.17,.136,trim,1)
      edge=stop
    }
    for(const [l,r,t] of [[0,split,16.05],[split,width,12.88]]){
      part((l+r)/2,-.24,t,r-l+.1,.69,.145,cap)
      for(const x of [l+.32,r-.32])masonry(x-.29,x+.29,0,t+.02,.136,.22,trim)
    }
    masonry(8.1,18,16.05,16.59,.04,.59)
    part(13.05,-.23,16.59,10,.73,.13,cap)
    for(const [a,b] of [[0,10.48],[15.62,37.1],[40.91,width]])
      solid(a,Math.min(base,base-s*.54),b,Math.max(base,base-s*.54),15)
  }
  shopSign({quad:face})
  for(const [base,s] of [[0,-1],[width,1]]){
    const {masonry,sash,part}=facade(true,base,s)
    const eave=s<0?14.63:11.0
    solid(Math.min(base,base-s*.62),0,Math.max(base,base-s*.62),length,eave)
    for(let i=0;i<18;i++){
      const l=i*spacing,r=l+spacing,a=l+1.01,b=r-1.01
      masonry(l,a,0,eave+.62)
      masonry(b,r,0,eave+.62)
      masonry(a,b,0,.49)
      masonry(a,b,5.44,s<0?8.12:6.34)
      masonry(a,b,eave-1.07,eave+.62)
      sash(a,b,.49,5.44,6,3)
      sash(a,b,s<0?8.12:6.34,eave-1.07,6,3)
      for(const z of [.49,s<0?8.12:6.34])part((l+r)/2,-.094,z-.13,b-a+.27,.54,.13,cap)
      masonry(l+.08,l+.64,0,eave+.65,.119,.22,trim)
      part(l+.36,.045,.02,.66,.23,.61,cap)
    }
    part(length/2,-.18,eave+.62,length,.73,.19,iron)
  }
  // The glazing is a final transparent pass so the interior and exterior
  // share the same trusses, light openings and sightlines.
  box(width/2,length/2,.025,width-.06,length-.06,.057,[.566,.536,.493],12)
  for(let i=1;i<18;i++){
    const y=i*spacing
    for(const x of [.83,split,width-.83]){
      const h=x>split?10.9:14.94
      box(x,y,.08,.38,.47,h,rail)
      box(x,y,.08,.67,.74,.59,cap)
      for(const j of [-1,1])box(x,y+j*.25,.64,.53,.06,h-.54,iron)
      // Flange plates at the concrete pier and runway seats.
      box(x,y,.674,.56,.58,.072,rail)
      for(const z of [.81,1.65,5.22])box(x,y,z,.40,.491,.09,steel)
      solid(x-.34,y-.37,x+.34,y+.37,h)
    }
  }
  box(split,length/2,12.49,.38,length,2.68,trim,1)
  for(const {left,right,lo,hi,front,back,deck,top,runway} of halls){
    const mid=(lo+hi)/2
    // Leave real openings under the clerestories. Split at the ridge
    // on the western bay and follow a single eastward slope on the other.
    function sheet(a,b,l,r,h){
      const pt=(x,y,z=0)=>point([x,y,h(x)+z])
      g.quad(pt(a,r),pt(b,r),pt(b,l),pt(a,l),roof,13)
      g.quad(pt(a,l,-.15),pt(b,l,-.15),pt(b,r,-.15),pt(a,r,-.15),steel)
      for(const y of [l,r])g.quad(pt(a,y),pt(b,y),pt(b,y,-.15),pt(a,y,-.15),iron)
      for(const x of [a,b])g.quad(pt(x,l),pt(x,r),pt(x,r,-.15),pt(x,l,-.15),iron)
    }
    sheet(left,lo,0,length,deck)
    sheet(hi,right,0,length,deck)
    for(const [a,b] of [[lo,mid],[mid,hi]]){
      sheet(a,b,0,front,deck)
      sheet(a,b,back,length,deck)
      sheet(a,b,front,back,top)
      for(const y of [front,back]){
        const q=(x,h)=>point([x,y,h(x)])
        g.quad(q(a,deck),q(b,deck),q(b,top),q(a,top),steel,13)
      }
    }
    for(const [x,s] of [[lo,-1],[hi,1]]){
      const {sash,part}=facade(true,x+.245*s,s)
      const t=top(x),z=deck(x)
      part((front+back)/2,-.245,z-.14,back-front,.36,.49,iron)
      part((front+back)/2,-.245,t-.36,back-front,.48,.35,steel)
      sash(front,back,z+.35,t-.36,144,2)
    }
    // Crane runways and open steelwork, positions and sections inferred
    // from the LDR p.21 interior photograph. The outdoor gantry is separate.
    const start=left+1.22,end=right-1.22,c=(start+end)/2
    for(const x of [start,end]){
      box(x,length/2,runway-.72,.19,length-.64,.72,rail)
      for(let k=1;k<72;k++)box(x,k*spacing/4,runway-.70,.41,.064,.69,steel)
      for(const dz of [-.78,0])box(x,length/2,runway+dz,.52,length-.61,.084,iron)
      box(x,length/2,runway+.084,.11,length-.59,.123,rail)
    }
    for(let i=1;i<18;i++){
      const y=spacing*i,low=runway+3.03,a=left+.72,b=right-.72
      box((a+b)/2,y-.03,low,b-a,.22,.19,steel)
      // Bracing across the roof plane visible in the interior photographs.
      if(i%3===1){
        for(const [l,r] of [[a,lo],[hi,b]])for(const [l0,r0] of [[l,r],[r,l]])
          beam([l0,y,deck(l0)-.39],[r0,y+spacing,deck(r0)-.39],.044)
      }
      let prev
      for(let j=0;j<=12;j++){
        const x=a+(b-a)*j/12,z=deck(x)-.24
        const p=[x,y,z],q=[x,y,low+.12]
        beam(p,q,.074)
        if(prev){
          beam(prev.p,p,.116)
          beam(j%2?prev.q:prev.p,j%2?p:q,.083)
        }
        prev={p,q}
      }
      for(const x of [start,end]){
        const towards=x===start?1:-1
        box(x-.26*towards,y,runway-1,.79,.46,.22,rail)
        beam([x,y,runway-1],[x-.48*towards,y,runway-1.78],.14)
      }
    }
    for(let j=1;j<14;j++){
      const x=left+(right-left)*j/14
      const z=(x>lo&&x<hi?top:deck)(x)
      box(x,length/2,z-.29,.11,x>lo&&x<hi?back-front:length-1,.175,iron)
    }
    const y=left?spacing*12:spacing*5
    for(const d of [-1,1]){
      const v=y+d*1.49
      box(c,v,runway+.31,end-start+.4,.35,.94,ochre)
      for(const z of [.28,1.24])box(c,v,runway+z,end-start+.47,.51,.094,rail)
      for(let x=start+.6;x<end;x+=1.12)box(x,v,runway+.38,.073,.451,.85,trim)
      box(c,v,runway+1.34,end-start+.45,.119,.077,iron)
      box(d<0?start:end,y,runway+.21,.54,4.26,.44,ochre)
    }
    box(c+3.4,y,runway+1.41,3.15,3.71,.55,ochre)
    for(const x of [c+3,c+3.8])beam([x,y,runway+1.43],[x,y,runway-1.16],.044,iron)
    box(c+3.4,y,runway-1.54,1.04,.45,.57,ochre)
    // Suspended block and wheel drums, with the hook well above the floor.
    for(const x of [c+3.14,c+3.66]){
      const drum=(r,d,color)=>g.rod(point([x,y-d,runway-1.25]),point([x,y+d,runway-1.25]),r,color,16)
      drum(.204,.246,rail)
      drum(.089,.281,steel)
    }
    const hook=t=>[c+3.4+.228*(1-Math.cos(t)),y,runway-1.84-.228*Math.sin(t)]
    beam([c+3.4,y,runway-1.51],hook(0),.082,iron)
    for(let k=0;k<15;k++)beam(hook(k*.24),hook((k+1)*.24),.077,iron)
  }
  // Outdoor furniture at the edges of the approach, clear of both doors.
  for(const [i,x] of [2,6,20,24,30,46].entries()){
    place('cafe',...xy(shopUV(x,-4.85)),.88,i*2.3,.05)
    place('ped'+i,...xy(shopUV(x+.8,-3)),1,i,.05)
  }
  batches.push({vertices:g.finish()},{vertices:glass.finish(),glazing:true})
}
