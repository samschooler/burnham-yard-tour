// Illustrative props for the Osage Station Park concept, local SAP presentation
// slide 23. Dimensions and unseen details are inferred. No site placements.
// Metres, Z up, ground at 0. Same flat-shaded vertex layout as streetlife.mjs.
import {mesh} from './streetlife.mjs'

const tau=2*Math.PI, sides=[-1,1]
const scale=(v,k)=>v.map(n=>n*k)
const add=(a,b)=>a.map((n,i)=>n+b[i])
const polar=(a,r,z=0)=>[r*Math.cos(a),r*Math.sin(a),z]
const circle=(count,fn)=>Array.from({length:count},(_,i)=>fn(i*tau/count,i))
const graphite=[.117,.124,.135],rubber=[.069,.066,.076],steel=[.465,.48,.51]

function random(seed){
  let n=2166136261
  for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619)
  return (a=0,b=1)=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0
    return a+(b-a)*n/4294967296
  }
}

// Preserve the layered profile while fitting seeded shapes to their envelope.
function fit(data,width,height){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
  for(let i=0;i<data.length;i+=12)for(let k=0;k<3;k++){
    lo[k]=Math.min(lo[k],data[i+k])
    hi[k]=Math.max(hi[k],data[i+k])
  }
  const h=width/Math.max(hi[0]-lo[0],hi[1]-lo[1]),v=height/(hi[2]-lo[2])
  for(let i=0;i<data.length;i+=12){
    data[i]=(data[i]-(lo[0]+hi[0])/2)*h
    data[i+1]=(data[i+1]-(lo[1]+hi[1])/2)*h
    data[i+2]=(data[i+2]-lo[2])*v
    const x=data[i+3]/h,y=data[i+4]/h,z=data[i+5]/v,n=Math.hypot(x,y,z)
    data[i+3]=x/n;data[i+4]=y/n;data[i+5]=z/n
  }
  return data
}

export function boulder(seed=0){
  const rand=random(seed),{tri,quad,finish}=mesh()
  const stone=scale([.803,rand(.57,.645),rand(.372,.436)],rand(.93,1.01))
  const n=17,depth=rand(.56,.81),tilt=rand(-.092,.092),dip=rand(-.06,.06)
  const power=rand(.51,.82)
  const edge=t=>Math.sign(t)*Math.abs(t)**power
  const facets=circle(n,a=>{
    const t=a+rand(-.11,.11),r=rand(.88,1.08)
    const x=r*edge(Math.cos(t)),y=r*depth*edge(Math.sin(t))
    return {x,y,dz:x*tilt+y*dip+rand(-.033,.033),wear:rand(.015,.122),shade:rand(.91,1.065)}
  })
  // Each ledge follows the same dipping bedding planes. Vary local erosion
  // independently of the larger fractures to avoid concentric regular bands.
  const bands=[[0,.89,0,.68],[.078,.99,.25,.83],[.217,1,.12,.89],
    [.244,.97,1,.65],[.273,.982,.41,1.06],[.306,1,.02,.94],
    [.415,.986,.24,.94],[.438,.97,.62,.82],[.46,.978,.28,1.065],
    [.537,.934,.25,.99],[.6,.795,.38,1.082],[.621,.426,.15,1.104]]
  let prev
  for(const [z,r,erosion,k] of bands){
    const ring=facets.map(({x,y,dz,wear})=>{
      const radius=r-erosion*wear+rand(-.023,.023)
      return [radius*x,radius*y,z===0?0:z+dz*Math.min(1,z*5,r*1.35)+rand(-.006,.006)]
    })
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      if(prev)quad(prev[i],prev[j],ring[j],ring[i],scale(stone,k*facets[i].shade*rand(.962,1.036)))
      else tri([0,0,0],ring[j],ring[i],scale(stone,.62))
    }
    prev=ring
  }
  for(let i=0;i<n;i++)tri([0,0,.626],prev[i],prev[(i+1)%n],scale(stone,rand(1.06,1.14)))
  return fit(finish(),2,.6)
}

export function pot(seed=0){
  const rand=random(seed),{join,tri,quad,rod,finish}=mesh()
  const mineral=scale([.742,.69,.635],rand(.91,1.065)),soil=[.227,.17,.115]
  let ring
  for(const [z,r,tone] of [[0,.173,.7],[.024,.176,.88],[.042,.192,.94],[.138,.218,1],
    [.405,.259,1],[.451,.262,1.035],[.463,.254,1.10],[.463,.231,.81],[.414,.225,.64]]){
    const next=circle(24,a=>polar(a,r,z))
    if(ring)join(ring,next,scale(mineral,tone))
    else ringCap(next,0,true,scale(mineral,.65))
    ring=next
  }
  function ringCap(points,z,bottom,col){
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length]
      tri([0,0,z],bottom?b:a,bottom?a:b,col)
    }
  }
  ringCap(ring,.414,false,soil)
  const phase=rand(0,tau)
  // Spreading stems, paired leaves, and five-petalled clusters on the
  // outer dome. The golden angle breaks up rows when viewed from above.
  for(let i=0;i<72;i++){
    const a=phase+i*2.399963+rand(-.096,.096),t=Math.sqrt((i+.5)/72)
    const r=t*rand(.311,.378),z=.573+.249*Math.sqrt(1-t*t)+rand(-.037,.026)
    const base=polar(a,t*.154,.407),tip=polar(a,r,z)
    const green=scale([rand(.23,.34),rand(.373,.468),rand(.15,.215)],rand(.84,1.14))
    rod(base,tip,.004,scale(green,.72),3,4,false,.002)
    for(let j=0;j<12;j++){
      const u=.18+j*.071
      const p=polar(a,t*.154*(1-u)+r*u,.407*(1-u)+z*u)
      const b=a+(j%2?1:-1)*rand(.49,2.36)
      const length=rand(.059,.102),mid=add(p,polar(b,length*.47,rand(.018,.045)))
      const left=add(mid,polar(b+tau/4,.021,-.007))
      const right=add(mid,polar(b-tau/4,.021,-.007))
      const end=add(p,polar(b,length,rand(-.009,.05)))
      const col=scale(green,(.65+u*.56)*rand(.85,1.08))
      tri(p,right,end,col,4)
      tri(p,end,left,scale(col,.92),4)
    }
    if(i%3===0)continue
    const cream=scale([.998,.955,.817],rand(.91,1))
    for(let j=0;j<5;j++){
      const b=a+tau*j/5
      const petal=(offset,rise)=>add(tip,polar(b+offset,.023,rise))
      quad(tip,petal(-.48,.007),petal(0,.014),petal(.48,.008),cream,4)
    }
    const heart=circle(3,b=>add(tip,polar(b,.01,.006)))
    tri(...heart,[.94,.643,.142],4)
  }
  return fit(finish(),.825,.85)
}

// Long axis +X, bench seats on both Y sides.
export function picnic(){
  const {block,rod,finish}=mesh()
  const timber=[.719,.49,.291],frame=[.539,.339,.192]
  const bolt=(x,y,z,s)=>rod([x,y,z],[x+s*.013,y,z],.017,steel,8)
  for(let k=-2;k<=2;k++)block(0,k*.156,.711,2.26,.147,.049,scale(timber,1+.05*Math.sin(k*2)),.006)
  for(const s of sides){
    for(const b of sides)block(0,s*.715+b*.078,.408,2.26,.147,.048,scale(timber,1+.044*b))
    const x=.81*s
    block(x,0,.289,.079,1.743,.119,frame)
    block(x,0,.612,.088,.764,.099,frame)
    for(const b of sides){
      // Splayed legs cut flat at ground and underside of the table.
      block(x-s*.077,0,0,.078,.119,.711,scale(frame,1.13),.003,
        ([u,v,z])=>[u,v+b*(.63-.599*z),z])
      bolt(x+s*.039,b*.426,.347,s)
      bolt(x+s*.044,b*.234,.652,s)
      bolt(x-s*.118,b*.426,.347,-s)
      for(let j=0;j<2;j++){
        const p=[x,b*(.64+.15*j),.455]
        rod(p,add(p,[0,0,.003]),.007,steel,6)
      }
    }
    const brace=([u,v,z])=>[s*(.474+.85*u+.527*z),s*v,.52-.527*u+.85*z]
    block(0,0,-.04,.755,.078,.08,frame,.003,brace)
  }
  block(0,0,.625,1.508,.088,.086,scale(frame,.94))
  return finish()
}

// Empty folding stroller, moving towards +Y. Padded grip at the -Y end.
export function stroller(){
  const {block,quad,tri,rod,join,finish}=mesh()
  const pink=[.849,.265,.491],berry=[.539,.112,.287],piping=[.952,.461,.606]
  const fabric=[.227,.205,.239]
  function wheel(s,y,r,axle){
    const centre=[s*axle,y,r]
    const pt=(x,t,d)=>add(centre,[x,Math.cos(t)*d,Math.sin(t)*d])
    // Revolve a rounded tyre and recessed rim about the X axle.
    let prev
    for(const [x,k] of [[-.024,.63],[-.03,.86],[-.021,1],[.021,1],[.03,.86],[.024,.63]]){
      const ring=circle(16,t=>pt(x,t,k*r))
      if(prev)join(prev,ring,rubber)
      prev=ring
    }
    join(prev,circle(16,t=>pt(-.024,t,.63*r)),graphite)
    for(let i=0;i<5;i++){
      const t=i*tau/5
      rod(centre,pt(0,t,.71*r),.009,graphite,4,0,false)
    }
    rod(pt(-.035,0,0),pt(.035,0,0),.028,graphite,10)
    rod(pt(s*.034,0,0),pt(s*.037,0,0),.016,steel,8)
  }
  const slant=([x,y,z])=>[x,y-.27*(z-.5),z]
  block(0,.006,.446,.401,.363,.058,fabric,.016)
  block(0,-.144,.482,.394,.045,.402,berry,.014,slant)
  block(0,-.115,.503,.329,.027,.342,pink,.01,slant)
  block(0,.11,.501,.346,.155,.028,berry)
  block(0,.257,.313,.325,.173,.035,graphite)
  for(let k=0;k<5;k++)block(0,.207+.022*k,.347,.294,.005,.006,fabric,.002)
  // Sling basket with an open top, sloping fabric sides and a bound rim.
  const basket=(w,d,z)=>[[-w,-d,z],[w,-d,z],[w,d,z],[-w,d,z]]
  const low=basket(.151,.192,.169),high=basket(.2,.245,.326)
  quad(...low,graphite)
  join(low,high,graphite)
  for(let k=0;k<4;k++)rod(high[k],high[(k+1)%4],.01,fabric,5,0,false)
  for(const s of sides){
    const rear=[s*.239,-.337,.123],joint=[s*.235,-.076,.645]
    const fork=[s*.215,.332,.228],grip=[s*.212,-.49,1.011]
    wheel(s,-.337,.123,.266)
    wheel(s,.365,.093,.215)
    rod(rear,joint,.016,steel)
    rod(rear,fork,.012,graphite)
    rod(fork,joint,.018,graphite)
    rod(joint,grip,.016,steel)
    rod([s*.222,-.358,.894],grip,.025,rubber)
    rod([s*.235,-.076,.645],[s*.188,-.076,.645],.042,graphite,10)
    rod([s*.19,.14,.458],[s*.14,.254,.328],.013,graphite)
    for(const f of sides)rod([s*.215+f*.036,.365,.093],fork,.012,graphite,5)
    rod([s*.215,.332,.195],fork,.03,steel)
    rod([s*.166,-.144,.486],[s*.166,.153,.577],.019,berry)
    rod([s*.166,.153,.577],[s*.166,.112,.491],.013,graphite)
    // Shoulder belts.
    rod([s*.096,-.167,.804],[s*.026,-.035,.566],.013,fabric,5)
    rod([s*.143,.042,.522],[s*.026,-.035,.566],.012,graphite,5)
  }
  block(0,-.039,.54,.067,.031,.051,graphite)
  rod([-.24,-.337,.123],[.24,-.337,.123],.019,graphite)
  rod([-.167,.153,.577],[.167,.153,.577],.022,graphite)
  rod([-.213,-.49,1.011],[.213,-.49,1.011],.025,rubber,10)
  // Soft rear organizer.
  block(0,-.3,.384,.34,.113,.266,berry,.023)
  block(0,-.349,.428,.278,.038,.149,pink,.009)
  for(const s of sides)rod([s*.132,-.328,.639],[s*.174,-.248,.793],.011,berry,5)
  // A fan of curved gores gathered into two hinges, with a projecting visor.
  const hood=(i,j)=>{
    const t=-1.38+i*.248,u=j*Math.PI/12
    const r=(.355+(i%3===0?.012:0)+.016*Math.cos(t))*Math.sin(u)**.55
    return [.218*Math.cos(u),-.076+r*Math.sin(t),.645+r*Math.cos(t)]
  }
  const pivot=s=>[s*.218,-.076,.645]
  for(let i=0;i<10;i++){
    const col=scale(pink,(i<3?.77:.962)+.037*(i%3))
    tri(pivot(1),hood(i+1,1),hood(i,1),col)
    tri(pivot(-1),hood(i,11),hood(i+1,11),col)
    for(let j=1;j<11;j++)quad(hood(i,j),hood(i+1,j),hood(i+1,j+1),hood(i,j+1),col)
  }
  for(const i of [0,3,6,10])for(let j=0;j<12;j++){
    const from=j===0?pivot(1):hood(i,j),to=j===11?pivot(-1):hood(i,j+1)
    rod(from,to,.005,i===10?piping:berry,5,0,false)
  }
  // Centre the full silhouette including the grip and the front tyres.
  const data=finish()
  for(let i=1;i<data.length;i+=12)data[i]+=.0285
  return data
}
