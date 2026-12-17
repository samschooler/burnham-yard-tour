// Illustrative Burnham Parkway props after local SAP presentation slide 34.
// No site placements, brand marks or textures. Ground at Z=0, front +Y.
// Geometry and materials use the streetlife.mjs conventions.
import {mesh} from './streetlife.mjs'

const tau=Math.PI*2,sides=[-1,1]
const dark=[.093,.108,.123],black=[.052,.063,.078],metal=[.64,.666,.683]
const light=[.829,.891,.913],red=[.736,.063,.097]
const orange=[.939,.337,.097],navy=[.078,.166,.278],white=[.95,.945,.895]
const tint=(c,k)=>c.map(x=>x*k)
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const palette=[navy,[.73,.747,.735],[.272,.289,.313],white,[.56,.093,.077],
  [.114,.147,.182],[.62,.638,.649],[.146,.195,.273],[.836,.302,.114],[.96,.94,.89]]

function random(seed){
  let n=2166136261
  for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619)
  return (a=0,b=1)=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0
    return a+(b-a)*n/4294967296
  }
}

function wheel(g,s,y,alloy){
  const pt=(x,a,r)=>[s*x,y+r*Math.cos(a),.322+s*r*Math.sin(a)]
  const ring=(x,r)=>Array.from({length:20},(_,i)=>pt(x,tau*i/20,r))
  let previous
  for(const [x,r,col] of [[.668,.2,black],[.67,.294,black],[.698,.322,dark],
    [.837,.322,black],[.861,.299,dark],[.873,.228,black],[.875,.202,alloy],[.844,.189,dark]]){
    const next=ring(x,r)
    if(previous)g.join(previous,next,col)
    previous=next
  }
  g.rod([s*.667,y,.322],[s*.845,y,.322],.206,dark,16)
  g.rod([s*.844,y,.322],[s*.881,y,.322],.058,alloy,10)
  for(let i=0;i<6;i++){
    const a=i*tau/6
    g.quad(pt(.88,a-.32,.047),pt(.868,a-.019,.204),pt(.868,a+.19,.204),pt(.88,a+.32,.047),alloy)
  }
}

// A continuous body shell. Its lower edge follows each wheel arch, keeping
// the tyre visible from the side and recessing the dark inner liner.
function shell(g,paint){
  const stations=[[-2.239,.637,.274,.884],[-2.191,.792,.25,.924],[-2.04,.847,.206,.966]]
  for(const y of [-1.355,1.355]){
    stations.push([y-.404,.884,.195,.966])
    for(let i=0;i<=12;i++){
      const a=i*Math.PI/12
      stations.push([y-.383*Math.cos(a),.9,.322+.383*Math.sin(a),.966])
    }
    stations.push([y+.404,.884,.195,.966])
  }
  stations.push([2.027,.841,.224,.865],[2.177,.789,.249,.814],[2.24,.651,.284,.766])
  let last
  for(const [y,w,b,h] of stations){
    const side=[ [w-.161,y,b],[w-.036,y,b],[w-.009,y,b+.043],
      [w,y,.762*(h/.966)+.12*(b-.195)],[w-.016,y,h-.059],[w-.068,y,h] ]
    const ring=[...side,...side.slice().reverse().map(([x,y,z])=>[-x,y,z])]
    if(last){
      for(let i=0;i<ring.length;i++){
        const j=(i+1)%ring.length,k=Math.min(i,ring.length-2-i)
        const col=k<1?black:k===1?dark:k===2?tint(paint,.909):k===3?paint:tint(paint,1.025)
        g.quad(last[i],ring[i],ring[j],last[j],col)
      }
    }else{
      // The first two vertices share the underside, so the end starts at 1.
      for(let i=1;i<5;i++)g.quad(ring[i],ring[i+1],ring[10-i],ring[11-i],paint)
    }
    last=ring
  }
  for(let i=1;i<5;i++)g.quad(last[i],last[11-i],last[10-i],last[i+1],paint)
}

function cabin(g,paint,tall){
  const z=tall?1.612:1.467,back=tall?-1.39:-1.017
  const base=tall?-1.907:-1.773
  const pane=[.137,.226,.301],sky=[.323,.435,.505]
  const glass=(a,b,c,d)=>{
    const e=mix(a,d,.81),f=mix(b,c,.81)
    g.quad(a,b,f,e,pane)
    g.quad(e,f,c,d,sky)
  }
  for(const s of sides){
    // Side windows, pillars and bright belt trim, all on one ruled surface.
    const side=(u,v)=>[s*(.828-.153*v),base+(back-base)*v+u*((1.059-base)*(1-v)+(.392-back)*v),.966+(z-.966)*v]
    const patch=(a,b,c,d,col)=>{
      const pts=[side(a,c),side(b,c),side(b,d),side(a,d)]
      if(s<0)pts.push(...pts.splice(0,2))
      if(s<0)pts.reverse()
      if(col)g.quad(...pts,col)
      else glass(...pts)
    }
    patch(0,1,0,.076,paint)
    patch(0,1,.076,.1,metal)
    patch(0,1,.92,1,paint)
    for(const [a,b,c] of [[0,.085,paint],[.085,.241],[.241,.275,dark],
      [.275,.573],[.573,.613,black],[.613,.953],[.953,1,paint]])patch(a,b,.1,.92,c)
    const left=side(0,1),right=side(1,1)
    const shoulder=[left,right,[s*.56,.309,z+.049],[s*.56,back+.074,z+.049]]
    g.quad(...(s>0?shoulder:shoulder.reverse()),paint)
    // Door seams track the belt and the lower rocker. Keep hardware inside
    // the body width, including the small side mirror.
    for(const y of [-.954,base+.593*(1.059-base),.954]){
      g.rod([s*.889,y,.252],[s*.894,y,.76],.0055,dark,4,0,false)
      g.rod([s*.894,y,.76],[s*.882,y,.911],.0055,dark,4,0,false)
      g.rod([s*.882,y,.911],[s*.827,y,.968],.0055,dark,4,0,false)
    }
    for(const y of [-.718,.16])g.block(s*.885,y,.822,.03,.189,.034,metal,.006)
    g.block(s*.842,.737,1.032,.111,.167,.086,paint,.021)
    g.block(s*.843,.651,1.035,.089,.008,.056,dark,.002)
    if(tall){
      for(const y of [back+.217,.13])g.block(s*.507,y,z+.048,.051,.093,.044,dark)
      g.rod([s*.507,back+.174,z+.092],[s*.507,.177,z+.092],.021,metal,6)
    }
  }
  for(const front of [false,true]){
    const a=front?1.059:base,b=front?.392:back
    const p=(u,v)=>[(front?-1:1)*u*(.828-.153*v),a+(b-a)*v,.966+(z-.966)*v]
    for(const [l,r] of [[-1,-.941],[.941,1]])g.quad(p(l,0),p(r,0),p(r,1),p(l,1),paint)
    g.quad(p(-.941,0),p(.941,0),p(.941,.087),p(-.941,.087),black)
    glass(p(-.941,.087),p(.941,.087),p(.941,.948),p(-.941,.948))
    g.quad(p(-.941,.948),p(.941,.948),p(.941,1),p(-.941,1),dark)
    const y=front?.309:back+.074
    g.quad(p(-1,1),p(1,1),[front?-.56:.56,y,z+.049],[front?.56:-.56,y,z+.049],paint)
    for(const s of sides){
      const start=p(s*.86,.108),end=p(s*.063,.166)
      start[2]+=.012;end[2]+=.012
      g.rod(start,end,.012,black,5,0,false)
    }
  }
  g.block(0,(back+.074+.309)/2,z+.005,1.12,.309-back-.074,.044,paint,.004)
  g.rod([0,back+.28,z+.049],[0,back+.167,z+.134],.023,dark,6,0,true,.004)
}

export function car(seed=0){
  const g=mesh(),rand=random(seed),paint=palette[Math.floor(rand(0,palette.length))]
  const tall=rand()>.49,alloy=rand()>.35?metal:[.382,.395,.413]
  shell(g,paint)
  cabin(g,paint,tall)
  for(const s of sides){
    for(const axle of sides)wheel(g,s,axle*1.355,alloy)
    // Wrap the lamps around the corners of each bumper.
    const lamp=(y,x,d,w,z,h,col)=>{
      const a=[s*x,y,z],b=[s*w,d,z],u=[s*w,d,z+h*.83],v=[s*x,y,z+h]
      g.quad(...(s*y>0?[b,a,v,u]:[a,b,u,v]),col)
    }
    lamp(2.249,.426,2.249,.656,.588,.12,light)
    lamp(2.249,.656,2.181,.797,.599,.109,light)
    lamp(2.181,.797,2.096,.837,.618,.081,[.98,.58,.096])
    lamp(-2.248,.433,-2.248,.648,.596,.161,red)
    lamp(-2.248,.648,-2.193,.801,.606,.15,red)
    lamp(-2.193,.801,-2.056,.856,.618,.14,red)
    g.block(s*.534,2.239,.353,.17,.02,.081,dark,.004)
    g.block(s*.524,-2.242,.34,.155,.013,.041,red,.004)
  }
  g.block(0,2.24,.395,.795,.014,.289,black,.004)
  for(let k=0;k<5;k++){
    const z=.425+.051*k
    if(k>=1 && k<=3)for(const s of sides)g.block(s*.266,2.249,z,.224,.002,.013,metal,.0005)
    else g.block(0,2.249,z,.756,.002,.013,metal,.0005)
  }
  for(const s of sides)g.block(0,s*2.241,.466,.301,.018,.139,white,.004)
  g.block(0,-2.24,.745,.65,.013,.025,metal,.004)
  return g.finish()
}

// Square pop-up with a bowed hem, telescoping posts, scissor frame and a
// serving table set back from the open +Y side. Original striped fabric.
export function tent(seed=0){
  const g=mesh(),{rod,quad,block,tri}=g,rand=random(seed)
  const kind=rand(),cloth=kind<.61?orange:kind<.92?navy:white
  const trim=cloth===navy?orange:navy
  const peak=[0,0,3.105],base=2.302
  const frame=[.428,.445,.459]
  for(const x of sides)for(const y of sides){
    const a=x*1.433,b=y*1.433
    block(a,b,0,.13,.13,.024,metal)
    block(a,b,.024,.046,.046,1.114,metal)
    block(a,b,1.113,.057,.057,1.187,white)
    block(a,b,1.103,.073,.073,.067,dark)
    block(a,b,1.978,.072,.072,.137,dark)
    rod([a,b,2.237],[0,0,2.873],.021,frame,5,0,false)
  }
  rod([0,0,2.849],[0,0,3.103],.037,dark)
  for(let j=0;j<4;j++){
    // Tangent and outward normal in the horizontal plane.
    const c=Math.cos(j*tau/4),s=Math.sin(j*tau/4)
    const p=(x,y,z)=>[x*c-y*s,x*s+y*c,z]
    const roof=(u,t,lift=0)=>{
      const slack=(1-u*u)*.055
      return p(1.5*u*t,-1.5*t,peak[2]-(peak[2]-base)*t-slack*t*(2-t)+lift)
    }
    const fabric=tint(cloth,j%2?.967:1)
    for(let i=0;i<10;i++){
      const a=i/5-1,b=(i+1)/5-1
      tri(peak,roof(a,.28),roof(b,.28),fabric)
      for(const [u,v,k] of [[.28,.73,1],[.73,.766,.97],[.766,.96,1],[.96,1,.94]]){
        quad(roof(a,u),roof(a,v),roof(b,v),roof(b,u),tint(fabric,k))
      }
      // Sewn valance and contrasting piping.
      for(const [top,low,col] of [[0,-.022,white],[-.022,-.163,trim],[-.163,-.183,cloth]]){
        quad(roof(a,1,low),roof(b,1,low),roof(b,1,top),roof(a,1,top),col)
      }
    }
    // Two slim inverted chevrons follow the fabric pitch.
    for(const h of [.383,.515])for(const sign of sides){
      const a=roof(0,h,.009),b=roof(.31*sign,h+.125,.009)
      const d=roof(0,h+.069,.009),e=roof(.284*sign,h+.194,.009)
      quad(...(sign>0?[a,d,e,b]:[a,b,e,d]),white)
    }
    for(let i=0;i<4;i++){
      const a=(i-2)*.7165,b=a+.7165
      rod(p(a,-1.428,2.236),p(b,-1.428,2.023),.016,metal,4,0,false)
      rod(p(a,-1.401,2.023),p(b,-1.401,2.236),.016,frame,4,0,false)
      rod(p(a,-1.433,2.021),p(a,-1.398,2.021),.025,dark,6)
    }
  }

  // Folding trestles with rubber feet, cloth runner and an insulated chest.
  for(const s of sides){
    for(const t of sides){
      const py=-.27+t*.304
      rod([s*.735,py,.014],[s*.605,-.27+t*.211,.72],.022,frame)
      rod([s*.735,py,0],[s*.735,py,.05],.028,black)
      rod([s*.65,-.27+t*.24,.462],[s*.212,-.27+t*.212,.715],.013,metal,5)
    }
    rod([s*.693,-.544,.268],[s*.693,.004,.268],.015,frame)
  }
  block(0,-.27,.704,1.862,.764,.066,white,.015)
  block(0,-.27,.768,1.867,.769,.012,trim,.003)
  for(const s of sides){
    const hem=(i,z)=>[i*.117,s*(.387+.013*Math.sin(i*2)*(1-z))-.27,z]
    for(let i=-8;i<8;i++){
      const z=.463+Math.cos(i)*.012
      const next=.463+Math.cos(i+1)*.012
      const pts=[hem(i,z),hem(i+1,next),hem(i+1,.777),hem(i,.777)]
      quad(...(s>0?pts.reverse():pts),tint(trim,i%2?.97:1))
    }
  }
  block(-.537,-.28,.78,.546,.371,.286,cloth,.017)
  block(-.537,-.28,1.061,.566,.395,.054,white,.012)
  for(const s of sides)block(-.537+s*.275,-.28,.93,.035,.166,.055,metal)
  block(-.537,-.085,1.009,.064,.024,.076,dark)
  block(.512,-.291,.78,.544,.322,.033,metal)
  for(const x of [.327,.497,.667])for(const y of [-.36,-.22]){
    const r=rand(.048,.063)
    rod([x,y,.813],[x,y,.85],r,[.722,.423,.157],8,0,true,r*.87)
    rod([x,y,.849],[x,y,.864],r*.87,[.952,.678,.354],8,0,true,r*.53)
  }
  for(const x of [-.138,-.005,.128])for(const y of [-.411,-.234]){
    const col=rand()<.45?orange:white
    rod([x,y,.78],[x,y,.903],.031,col,9,0,true,.047)
    rod([x,y,.903],[x,y,.912],.05,white,9)
    rod([x,y,.912],[x,y,.914],.042,[.31,.161,.091],9)
  }
  return g.finish()
}
