// Illustrative street and lawn figures. Metres, Z up, front +Y.
// For seated figures the seat is at .46 m and the hips are above (0,0).
import {mesh} from './streetlife.mjs'

const tau = Math.PI*2
const plus = (p,v,k=1) => p.map((x,i)=>x+k*v[i])
const mix = (p,q,t) => plus(p,plus(q,p,-1),t)
const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x]
const unit = v => v.map(x=>x/Math.hypot(...v))
const tint = (color,f) => color.map(x=>Math.min(1,x*f))
const rgb = hex => [16,8,0].map(n=>(hex>>n&255)/255)
const linen = rgb(0xf1e9d8), ink = rgb(0x252431)

export function person(seed,seated=false) {
  const {tri,join,rod,finish} = mesh()
  // Mix the seed before drawing proportions so consecutive people vary too.
  let state = (seed|0) ^ 0x91ac7183
  function random() {
    state = (state + 0x6d2b79f5)|0
    let n = Math.imul(state ^ state>>>15,1|state)
    n ^= n + Math.imul(n ^ n>>>7,61|n)
    return ((n ^ n>>>14)>>>0)/4294967296
  }
  const pick = list => list[Math.floor(random()*list.length)]
  const skin = rgb(pick([0x784831,0xb36c48,0x925635,0xd59769,0xebb58b,0x593629,0xce8863]))
  const hair = rgb(pick([0x302225,0x211e21,0x523426,0xa77141,0x382920,0x944d32,0xb3a89a]))
  const top = rgb(pick([0xc45935,0x334b72,0x44766e,0xabbcba,0xe28b32,0x973d44,
    0x364755,0xe3d5b7,0x57577d,0x376486,0x6f834c,0xd96731]))
  const denim = rgb(pick([0x37475e,0x242d37,0x50565c,0x567793,0x474035,0xb19a79]))
  const shoe = pick([ink,linen,tint(denim,.73),tint(top,.73)])
  const style = pick(['tee','sweater','jacket','jersey'])
  const hairdo = pick(['short','short','bob','bun','cap','cap','curls'])
  const width = .87+.26*random(), tall = .93+.13*random()
  const hip = seated ? .546 : .917*tall
  const lean = seated ? .018+random()*.108 : random()*.039-.013
  const stride = seated ? 0 : (random()-.5)*.38
  const sides = [-1,1]
  const ring = (n,fn) => Array.from({length:n},(_,i)=>fn(Math.cos(tau*i/n),Math.sin(tau*i/n)))
  function loft(rows,color,bands={}) {
    const end = rows.at(-1)
    for(let i=1;i<rows.length;i++) join(rows[i-1],rows[i],bands[i]??color)
    for(let i=1;i<end.length-1;i++){
      tri(rows[0][0],rows[0][i+1],rows[0][i],bands[1]??color)
      tri(end[0],end[i],end[i+1],bands[rows.length-1]??color)
    }
  }
  // A continuous profile follows each joint, with elliptical cross sections.
  function limb(profile,color,bands,n=8) {
    const rows = profile.map(([p,w,d=w],i)=>{
      const axis = unit(plus(profile[Math.min(i+1,profile.length-1)][0],
        profile[Math.max(i-1,0)][0],-1))
      const across = unit(cross(axis,[1,0,0])), right = cross(across,axis)
      return ring(n,(x,y)=>plus(plus(p,right,w*x),across,d*y))
    })
    loft(rows,color,bands)
  }
  function levels(profile,frame,color,n=10,bands) {
    loft(profile.map(([z,w,d,y=0])=>ring(n,(c,s)=>frame([c*w,y+s*d,z]))),color,bands)
  }

  // Pelvis, trouser folds and low sneakers. Shoe soles share the floor plane.
  const spread = (seated ? .129 : .108)+.042*random()
  const advance = seated ? .37+.08*random() : 0
  const body = ([x,y,z])=>[x*width,y+lean*z/.57,hip+z*tall]
  levels(seated ? [[-.086/tall,.115,.085],[0,.169,.129],[.114,.142,.11]]
    : [[-.067,.117,.082],[.015,.16,.117],[.14,.139,.104]],body,denim)
  for(const s of sides){
    const foot = [s*spread,advance+s*stride,.096]
    const knee = seated ? [s*spread,.408,.51] : [s*spread*.88,s*stride*.5+.029,hip*.555]
    const root = [s*.086*width,0,hip]
    const thigh = mix(root,knee,.32)
    if(seated) thigh[2]=.544
    limb([[root,.079*width,.083],[thigh,.088*width,.08],
      [mix(root,knee,.82),.065,seated ? .056 : .064],[knee,.067,.064],
      [mix(knee,foot,.17),.06,.059],[mix(knee,foot,.37),.061,.059],
      [mix(knee,foot,.94),.045,.047],[foot,.049,.048]],denim,{7:tint(denim,1.16)})
    const yaw = -s*(.045+.19*random()), cs=Math.cos(yaw), sn=Math.sin(yaw)
    const boot = ([x,y,z])=>[foot[0]+x*cs-y*sn,foot[1]+x*sn+y*cs,z]
    levels([[0,.052,.133,.053],[.029,.055,.135,.053],[.064,.053,.131,.051],
      [.085,.048,.084,.014],[.119,.046,.055,-.006]],boot,shoe,10,{1:linen,4:tint(shoe,.85)})
    for(const y of [.076,.099]) rod(boot([-.033,y,.089-y*.08]),boot([.033,y,.089-y*.08]),.004,linen,4,0,false)
  }

  const hem = seated ? .05 : -.018
  const neck = body([0,0,.558])
  rod(body([0,0,.49]),plus(neck,[0,.005,.065]),.061,skin,9)
  const trim = style==='jersey' ? linen : tint(top,.76)
  levels([[hem,.17,.125],[hem+.035,.173,.128],[.165,.153,.116],
    [.31,.183,.129,.008],[.413,.198,.125,.008],[.48,.203,.103],
    [.521,.139,.085],[.532,.075,.073],[.546,.074,.072]],body,top,12,{1:trim,8:trim})
  if(style==='jacket'){
    // Contrast shirt visible between the two edges of an open jacket.
    const rows = [[hem,.035,.126],[hem+.035,.035,.13],[.165,.033,.118],
      [.31,.044,.138],[.413,.05,.135],[.48,.053,.105],[.526,.057,.084]]
    for(let i=1;i<rows.length;i++){
      const [z,x,y]=rows[i-1], [h,w,d]=rows[i]
      for(const s of sides){
        const a=body([0,y,z]),b=body([x*s,y-.004,z]),c=body([0,d,h]),e=body([w*s,d-.004,h])
        if(s>0) {
          tri(a,c,b,linen)
          tri(b,c,e,linen)
        } else {
          tri(a,b,c,linen)
          tri(b,e,c,linen)
        }
        rod(b,e,.006,trim,4,0,false)
      }
    }
  }
  const pocketSide = !seated && Math.abs(stride)<.115 ? pick([-1,0,1]) : 0
  for(const s of sides){
    const pocket = pocketSide===s
    const shoulder = body([s*.176,0,.448])
    const elbow = pocket ? body([s*.25,-.117,.191]) :
      body([s*.224,seated ? .045 : stride*s*.62-.025,.171])
    const wrist = seated ? [s*.122,.316,.63] : pocket ? body([s*.166,.085,.005]) :
      [s*.213*width,stride*s+.065,hip-.104*tall]
    const short = style==='tee'||style==='jersey'
    const sleeve = short ? mix(shoulder,elbow,.64) : mix(elbow,wrist,.95)
    const cuff = short ? .067 : .048
    limb([[plus(shoulder,[0,0,.049]),.037],[shoulder,.078,.081],
      [mix(shoulder,elbow,.29),.071],
      ...(short ? [] : [[elbow,.062],[mix(elbow,wrist,.27),.059]]),
      [mix(sleeve,shoulder,.09),cuff+.004],[sleeve,cuff]],top,{[short?4:6]:trim})
    if(short) limb([[mix(shoulder,elbow,.55),.052],[elbow,.046],[mix(elbow,wrist,.26),.049],[wrist,.032]],skin)
    const fingers = seated ? [s*(.056+.05*random()),.43,.594] :
      pocket ? body([s*.111,.045,-.083]) : plus(wrist,[-s*.018,.025,-.146])
    limb([[mix(elbow,wrist,.89),.031],[wrist,.032],
      [mix(wrist,fingers,.46),.03,.043],[fingers,.018,.026]],skin,{},7)
    const thumb = mix(wrist,fingers,.34)
    rod(thumb,plus(thumb,[-s*.028,.044,-.028]),.016,skin,5,0,true,.011)
  }

  // Turn the head independently of the body. The face remains oriented toward +Y.
  const yaw = (random()-.5)*.53, cs=Math.cos(yaw), sn=Math.sin(yaw)
  const head = ([x,y,z])=>plus(neck,[x*cs-y*sn,.014+x*sn+y*cs,z])
  levels([[.006,.037,.045,.044],[.038,.068,.074,.022],
    [.091,.082,.095,.01],[.153,.084,.099],[.204,.069,.078],[.226,.042,.045]],head,skin,12)
  for (const s of sides){
    rod(head([s*.079,.002,.077]),head([s*.082,.003,.125]),.017,skin,6)
    rod(head([s*.023,.098,.119]),head([s*.043,.089,.12]),.0048,ink,5)
    rod(head([s*.019,.101,.136]),head([s*.049,.087,.134]),.0043,hair,5)
  }
  const nose = head([0,.125,.084])
  for(const s of sides) tri(head([0,.101,.128]),head([s*.016,.1,.079]),nose,tint(skin,.96),0,true)
  rod(head([-.018,.097,.057]),head([.018,.097,.057]),.003,tint(skin,.58),5)
  const curls = hairdo==='curls', bob = hairdo==='bob'
  const hairline = ring(12,(x,y)=>head([x*(bob?.106:.089),y*.108-.006,
    y>.44 ? .163+.012*x : (bob ? -.041 : .057)+.037*y]))
  const crown = [[.151,.095,.113],[.194,.09,.105],[.231,.065,.075],[.246,.027,.031]]
  loft([hairline,...crown.map(([z,w,d])=>ring(12,(x,y)=>head([x*w,y*d-.008,z])))],hair)
  if(hairdo==='cap'){
    levels([[.157,.099,.12,-.004],[.181,.098,.119,-.004],[.225,.084,.094],
      [.251,.054,.058],[.256,.016,.019]],head,top,12,{1:trim})
    levels([[.151,.088,.062,.113],[.16,.088,.062,.113]],head,trim)
  } else if(hairdo==='bun'||curls){
    const count = curls ? 8 : 1
    for(let i=0;i<count;i++){
      const t=tau*i/count
      const p=curls ? [.068*Math.cos(t),.073*Math.sin(t),.198] : [0,-.094,.217]
      const r=curls ? .041 : .063
      levels([[-r,.018,.018],[0,r,r],[r,.019,.019]],v=>head(plus(v,p)),hair,6)
    }
  }
  return finish()
}
