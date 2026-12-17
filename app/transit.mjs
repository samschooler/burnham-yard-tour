// Illustrative RTD light rail kit, not a vehicle survey or a placement layer.
// Local metres, +Z up. XYZ, normal, sRGB, material (0 solid, 3 lamp), unused UV.
// The city shader's glass materials contain room imagery, so transit glazing
// uses opaque, graduated sky colours instead.
const white=[.94,.935,.90],silver=[.72,.75,.76],steel=[.39,.44,.47]
const dark=[.115,.145,.17],rubber=[.062,.076,.09],navy=[.07,.18,.34]
const red=[.84,.095,.12],amber=[1,.63,.12],light=[1,.91,.68]
const brass=[.72,.46,.23],teal=[.095,.265,.29],glass=[.19,.33,.425]
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k)
const mul=(a,k)=>a.map(x=>x*k)
const unit=a=>mul(a,1/Math.hypot(...a))
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const sides=[-1,1]

function mesh(){
  const data=[]
  function tri(a,b,c,color,m=0,cb=color,cc=color){
    const n=unit(cross(sub(b,a),sub(c,a)))
    data.push(...a,...n,...color,m,0,0,...b,...n,...cb,m,0,0,...c,...n,...cc,m,0,0)
  }
  function quad(a,b,c,d,col,m=0,top=col){
    tri(a,b,c,col,m,col,top)
    tri(a,c,d,col,m,top,top)
  }
  function join(a,b,col,m=0){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(a[i],a[j],b[j],b[i],col,m)
    }
  }
  function cap(ring,col,m=0){
    for(let i=2;i<ring.length;i++)tri(ring[0],ring[i-1],ring[i],col,m)
  }
  function block(x,y,z,w,d,h,col,m=0){
    const ring=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+j*d/2,t])
    const a=ring(z),b=ring(z+h)
    join(a,b,col,m)
    quad(...a.reverse(),col,m)
    quad(...b,col,m)
  }
  function rod(a,b,r,col,n=8,r2=r,m=0){
    const dir=unit(sub(b,a)),u=unit(cross(dir,Math.abs(dir[2])>.9?[1,0,0]:[0,0,1])),v=cross(dir,u)
    const ring=(p,radius)=>Array.from({length:n},(_,i)=>{
      const t=i*Math.PI*2/n
      return add(add(p,u,radius*Math.cos(t)),v,radius*Math.sin(t))
    })
    const lo=ring(a,r),hi=ring(b,r2)
    join(lo,hi,col,m)
    cap(lo.reverse(),col,m)
    cap(hi,col,m)
  }
  // Face coordinates run left to right as seen from outside.
  function panel(face,x,z,w,h,col,inset=0,bevel=0,top=col,m=0){
    const p=(a,b)=>face(x+a,z+b,inset),l=-w/2,r=w/2,k=bevel
    quad(p(l,k),p(r,k),p(r,h-k),p(l,h-k),col,m,top)
    if(k){
      quad(p(l+k,0),p(r-k,0),p(r,k),p(l,k),col,m)
      quad(p(l,h-k),p(r,h-k),p(r-k,h),p(l+k,h),top,m)
    }
  }
  function window(face,x,z,w,h,offset=0){
    panel(face,x,z,w,h,rubber,offset,.065)
    panel(face,x,z+.043,w-.086,h-.086,mul(glass,.64),offset+.008,.045,mul(glass,1.44))
    panel(face,x,z+h*.73,w-.086,.025,dark,offset+.012)
  }
  // Half-turn preserves face winding and swaps the two sides of the car.
  function duplicate(){
    const size=data.length
    for(let i=0;i<size;i+=12) data.push(-data[i],-data[i+1],data[i+2],
      -data[i+3],-data[i+4],data[i+5],...data.slice(i+6,i+12))
  }
  return {tri,quad,block,join,rod,cap,panel,window,duplicate,finish:()=>new Float32Array(data)}
}

// Simple geometric lettering, no external fonts, route numbers or destinations.
function initials({panel,quad},face,x,z,s,offset,col){
  const bar=(u,v,w,h)=>panel(face,x+(u+w/2-5.5)*s,z+v*s,w*s,h*s,col,offset)
  for(const b of [[0,0,.7,5],[.7,4.3,2,.7],[2.45,2.4,.7,2.15],[.7,2,2,.7],
    [3.7,4.3,3.4,.7],[5.05,0,.7,4.3],[7.7,0,.7,5],[8.4,0,2,.7],
    [8.4,4.3,2,.7],[10.3,.55,.7,3.9]]) bar(...b)
  const p=(u,v)=>face(x+(u-5.5)*s,z+v*s,offset)
  const a=p(2.48,0),b=p(3.36,0),c=p(1.85,2),d=p(1,2)
  // Use a single sloping leg on the R.
  quad(a,b,c,d,col)
}

function truck(g,y){
  const {rod,block}=g
  block(0,y,.415,1.44,2.5,.25,dark)
  for(const end of sides){
    const py=y+end*.91
    rod([-.99,py,.36],[.99,py,.36],.09,steel)
    for(const s of sides){
      const wheel=(x1,x2,r,col,n=20)=>rod([s*x1,py,.36],[s*x2,py,.36],r,col,n)
      wheel(.67,.805,.36,steel)
      wheel(.803,.823,.312,rubber)
      wheel(.82,.836,.253,dark)
      wheel(.835,.862,.173,steel,12)
      wheel(.85,1.025,.118,dark,12)
      wheel(1.024,1.047,.074,silver,8)
      block(s*.921,py,.5,.12,.26,.19,steel)
      for(let k=0;k<4;k++)block(s*.964,py-end*.38,.397+k*.051,.11,.168,.028,steel)
    }
  }
  for(const s of sides){
    block(s*.924,y,.605,.148,2.41,.119,dark)
    block(s*.912,y,.284,.156,1.28,.115,steel)
    rod([s*.99,y-.46,.38],[s*.99,y+.18,.68],.039,silver)
  }
}

function carHalf(g){
  const {quad,block,rod,join,cap,panel,window}=g
  // Section normal points forward (+Y). Tapered, swept-back cab corners.
  const section=(y,w,front=false)=>[
    [-w+.12,.84],[-w,1.03],[-w,3.13],[-w+.075,3.34],[-w+.24,3.47],
    [w-.24,3.47],[w-.075,3.34],[w,3.13],[w,1.03],[w-.12,.84]
  ].map(([x,z])=>[x,front?12.22-.158*(z-1.05):y,z])
  const a=section(.39,1.30),b=section(11.42,1.30),c=section(0,1.075,true)
  join(a,b,white);join(b,c,white);cap(a.reverse(),steel);cap(c,white)
  const front=(u,z,d=0)=>[-u,12.22-.158*(z-1.05)+d,z]
  panel(front,0,1.59,2.055,1.6,rubber,.01,.109)
  panel(front,0,1.68,1.92,1.19,[.065,.115,.15],.015,.084,[.235,.39,.49])
  panel(front,0,1.665,.044,1.22,dark,.023)
  panel(front,0,2.92,1.36,.203,dark,.021,.032)
  initials(g,front,0,2.956,.027,.028,amber)
  panel(front,0,1.04,2.135,.126,navy,.015)
  panel(front,0,1.17,2.135,.066,red,.015)
  initials(g,front,0,1.29,.044,.021,red)
  for(const s of sides){
    const point=(u,z,d)=>front(s*u,z,d)
    rod(point(.19,1.69,.039),point(.71,2.01,.039),.017,rubber,5)
    rod(point(.43,1.84,.043),point(.87,2.15,.043),.022,dark,5)
    panel(front,s*.727,1.278,.526,.25,dark,.024,.046)
    for(const [u,r,col,m] of [[.623,.085,light,3],[.838,.061,red,0]]){
      rod(point(u,1.4,.03),point(u,1.4,.065),r+.019,steel,12)
      rod(point(u,1.4,.064),point(u,1.4,.083),r,col,12,r,m)
    }
    panel(front,s*.818,3.007,.155,.058,amber,.031,.018)
    block(s*.778,12.269,.859,.455,.108,.115,dark)
    const corner=(t,z)=>[s*(1.307-.225*t),11.42+(12.22-.158*(z-1.05)-11.42)*t,z]
    const pts=[corner(.035,1.65),corner(.944,1.65),corner(.944,2.99),corner(.035,2.99)]
    quad(...(s>0?pts:pts.reverse()),glass)
    const face=(u,z,d=0)=>[s*(1.30+d),s*u,z]
    const strip=(y,z,w,h,col,d=.005)=>panel(face,s*y,z,w,h,col,d)
    strip(5.90,1.052,11.01,.119,navy)
    strip(5.90,1.187,11.01,.062,red)
    strip(5.9,1.56,11,1.436,dark)
    strip(5.9,3.055,11,.058,red)
    window(face,s*10.91,1.64,.881,1.285,.009)
    for(const y of [1.22,4.05,5.59,7.13,8.51]){
      const w=y===8.51?1.05:1.395
      window(face,s*y,1.635,w,1.272,.009)
    }
    for(const y of [2.638,9.756]){
      strip(y,1.035,1.406,2.021,rubber,.011)
      for(const leaf of sides){
        const center=y+leaf*.336
        strip(center,1.066,.638,1.955,silver,.013)
        panel(face,s*center,1.574,.547,1.287,rubber,.016,.053)
        panel(face,s*center,1.621,.47,1.197,mul(glass,.7),.02,.04,mul(glass,1.28))
        strip(center,1.24,.637,.064,red,.017)
        strip(center,1.148,.637,.077,navy,.017)
        strip(center-leaf*.209,1.39,.062,.085,amber,.022)
      }
      block(s*1.23,y,.82,.19,1.43,.087,steel)
      block(s*1.237,y,.909,.172,1.41,.05,amber)
      strip(y,3.065,.23,.055,amber,.012)
    }
    initials(g,face,s*5.59,1.295,.042,.009,red)
    for(const y of [1.8,6.33,10.56])strip(y,1.3,.098,.059,amber)
    // Vent slots on the underfloor equipment enclosures.
    for(let k=0;k<12;k++)block(s*1.046,4.29+.102*k,.433,.025,.053,.278,dark)
  }
  block(0,6.14,.747,2.32,11.63,.115,dark)
  block(0,4.86,.344,2.078,1.94,.408,steel)
  block(0,6.875,.425,1.935,1.918,.332,dark)
  block(0,11.969,.543,.46,1.062,.168,steel)
  block(0,12.374,.486,.652,.22,.265,dark)
  block(0,12.482,.546,.335,.036,.137,rubber)
  // Roof package with two recessed fan grilles and longitudinal rails.
  block(0,6.32,3.463,1.71,8.82,.105,steel)
  block(0,7.61,3.564,1.84,3.87,.295,silver)
  for(const x of sides){
    block(x*.937,6.05,3.459,.087,10.54,.117,white)
    for(let k=0;k<4;k++)block(x*.925,7.61,3.61+.055*k,.02,3.58,.026,dark)
  }
  for(const y of [6.74,8.46]){
    rod([0,y,3.856],[0,y,3.872],.615,dark,24)
    for(let j=-5;j<=5;j++)block(0,y+j*.102,3.872,2*Math.sqrt(.604**2-(j*.102)**2),.029,.021,steel)
    rod([0,y,3.893],[0,y,3.91],.14,silver,12)
  }
  truck(g,9.32)
}

function collector({block,rod}){
  for(const s of sides){
    for(const y of [2.55,4.59]){
      for(let i=0;i<3;i++)rod([s*.48,y,3.56+i*.06],[s*.48,y,3.62+i*.06],.092,brass,8,.055)
    }
    block(s*.48,3.57,3.734,.094,2.24,.096,dark)
    // Single-arm collector with articulated upper fork and travelling head.
    rod([s*.31,4.49,3.825],[s*.21,2.91,4.61],.059,red)
    rod([s*.21,2.91,4.61],[s*.51,4.24,5.416],.036,red)
    rod([s*.244,3.06,4.6],[s*.45,4.22,5.27],.017,steel)
    rod([s*.51,4.24,5.392],[s*.51,4.24,5.555],.038,steel)
    for(const y of [4.115,4.365]){
      rod([s*.71,y,5.575],[s*.94,y,5.39],.022,steel)
    }
  }
  for(const [y,z,r] of [[4.49,3.834,.067],[2.91,4.61,.064],[4.24,5.41,.046]]){
    rod([-.56,y,z],[.56,y,z],r,dark)
  }
  for(const x of [-.51,.51])block(x,4.24,5.52,.063,.37,.045,dark)
  for(const y of [4.115,4.365])block(0,y,5.555,1.44,.073,.045,rubber)
}

export function train(){
  const g=mesh()
  carHalf(g)
  g.duplicate()
  truck(g,0)
  g.block(0,0,.752,2.215,.83,.133,dark)
  // Pleated gangway between the two independently tapered sections.
  for(let k=0;k<13;k++){
    const ridge=k%2
    g.block(0,(k-6)*.06,.878,2.34+ridge*.137,.061,2.448+ridge*.097,ridge?steel:dark)
  }
  collector(g)
  return g.finish()
}

// Centred on the platform surface. The open side and bench face -X.
export function shelter(){
  const g=mesh(),{quad,block,rod,join,panel}=g
  // A shallow barrel vault with a contrasting soffit, edge channels and ribs.
  const arc=(x,y,z=0)=>[x,y,3.18-.288*(x/1.2)**2+z]
  for(let i=0;i<12;i++){
    const x=(i-6)*.2,u=x+.2
    const ends=y=>[arc(x,y),arc(u,y),arc(u,y,-.077),arc(x,y,-.077)]
    join(ends(-3),ends(3),teal)
    for(const s of sides){
      const e=ends(s*3)
      quad(...(s>0?e:e.reverse()),teal)
    }
    for(const y of [-2.85,-1.425,0,1.425,2.85]){
      rod(arc(x,y,-.098),arc(u,y,-.098),.036,silver,5)
    }
  }
  for(const s of sides){
    block(s*1.14,0,2.764,.12,6,.143,teal)
    block(s*1.163,0,2.795,.075,6,.033,silver)
    block(s*.65,0,2.958,.069,5.47,.078,light,3)
  }
  for(const y of [-2.79,0,2.79]){
    block(.817,y,0,.24,.25,.109,steel)
    block(.817,y,.102,.134,.145,2.856,teal)
    block(0,y,2.698,2.198,.117,.089,teal)
    rod([.809,y,2.153],[-.813,y,2.74],.044,teal)
    rod([-.766,y,2.744],[-.766,y,2.997],.036,teal)
  }
  // Two short wind screens with clear gaps below and above.
  for(const s of sides){
    block(.887,1.395*s,.301,.047,2.7,1.819,[.54,.69,.72])
    for(const z of [.247,1.005,2.12])block(.879,1.395*s,z,.077,2.76,.069,teal)
    for(const z of [1.35,1.419])block(.861,1.395*s,z,.022,2.64,.028,white)
    // Slatted bench, three arm rests, short end returns.
    for(let k=0;k<6;k++)block(.054+k*.083,1.42*s,.43,.071,2.39,.053,brass)
    for(let k=0;k<4;k++)block(.5+k*.017,1.42*s,.616+k*.089,.052,2.39,.074,brass)
    for(const y of [.38,1.41,2.44]){
      block(.268,y*s,0,.328,.084,.437,teal)
      block(.532,y*s,.406,.052,.052,.543,teal)
      rod([.095,y*s,.471],[.095,y*s,.668],.022,steel)
      rod([.095,y*s,.668],[.525,y*s,.668],.022,steel)
    }
    block(.389,s*2.79,.291,.691,.055,1.639,[.46,.617,.659])
    block(.019,s*2.79,.235,.072,.084,1.762,teal)
    for(const z of [.235,1.93])block(.422,s*2.79,z,.858,.076,.06,teal)
  }
  // Agency blade without a station name, timetable or route assignment.
  block(-1.027,0,2.389,.123,1.546,.41,navy)
  block(-1.029,0,2.39,.132,1.546,.04,red)
  const sign=(u,z,d)=>[-1.09-d,-u,z]
  initials(g,sign,0,2.488,.049,.004,white)
  panel(sign,-.485,2.555,.237,.046,red,.006)
  panel(sign,.485,2.555,.237,.046,red,.006)
  return g.finish()
}

// Origin on track centreline, mast on the right. The registration arm
// meets the caller's contact wire at [0,0,5.6]. No track or wire spans.
export function pole(){
  const {block,rod,finish}=mesh()
  block(3,0,0,.49,.49,.137,steel)
  rod([3,0,.13],[3,0,.47],.187,dark,12,.145)
  rod([3,0,.46],[3,0,6.85],.136,steel,12,.08)
  rod([3,0,6.84],[3,0,6.91],.093,dark,12,.065)
  for(const x of [2.814,3.186])for(const y of [-.186,.186]){
    rod([x,y,.137],[x,y,.18],.026,dark,6)
  }
  for(const z of [1.08,4.96,6.16,6.65]){
    const r=.163-.008*z
    rod([3,0,z],[3,0,z+.096],r,dark,12)
  }
  block(2.865,0,1.23,.036,.12,.28,amber)
  rod([3,0,6.21],[0,0,6.21],.05,steel)
  rod([2.96,0,5],[1.148,0,6.21],.039,steel)
  rod([3,0,6.7],[.144,0,6.21],.022,dark)
  rod([1.11,0,6.21],[.785,0,6.015],.029,steel)
  rod([.785,0,5.756],[0,0,5.621],.023,dark)
  block(0,0,5.6,.083,.146,.065,brass)
  rod([0,0,6.18],[0,0,6.393],.033,dark)
  for(let i=0;i<6;i++){
    const x=2.218+.068*i
    rod([x,0,6.21],[x+.053,0,6.21],.097,brass,10,.056)
    rod([.785,0,5.722+i*.053],[.785,0,5.772+i*.053],.068,dark,8,.041)
  }
  return finish()
}
