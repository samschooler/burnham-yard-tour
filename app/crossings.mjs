// August IMP pp. 14, 19–21: illustrative ordinary-day crossings. The December
// SAP p. 84 leaves locations and design unresolved. Static open gates and
// unlit lenses are visual props, not an operating scheme or engineering detail.
import {xy} from './plan.mjs'
import {mesh} from './streetlife.mjs'

const white=[.97,.955,.88],black=[.077,.09,.105],steel=[.49,.54,.56]
const red=[.87,.064,.065],lens=[.58,.047,.055],gold=[1,.675,.088]
const concrete=[.735,.72,.673],rubber=[.28,.304,.313],green=[.22,.54,.405],darkMetal=[.24,.26,.285]
const sides=[-1,1],railTop=.14

// a is horizontal distance east of the track centreline. b is distance
// left of the eastbound road. Intersect offset lines across the bend at 8th.
function location(u,v,slope,west,east){
  const [x,y]=xy([u,v])
  const kw=Math.hypot(1,west),ke=Math.hypot(1,east)
  const bend=west===east?0:(ke-kw)/(west-east)
  return (a,b,z)=>{
    const left=a<b*(bend+slope*(kw+west*bend))
    const m=left?west:east,k=left?kw:ke
    const dy=(m*a+k*b)/(1+m*slope)
    return [x+a-slope*dy,y+dy,z]
  }
}

function deck(g,p,wide,z){
  const edge=wide?13.4:7.75
  const center=wide?-1.95:0,half=wide?5.4864:3.3528
  const lanes=wide?[
    [-edge,center-half,concrete],
    [center-half,center+half,rubber],[center+half,4.44,concrete],[4.44,8.1,green],[8.1,edge,concrete]
  ]:[[-edge,-half,concrete],[-half,half,rubber],[half,edge,concrete]]
  // The four existing 120 mm rail heads stay exposed through the inlay.
  // A dark recessed shoulder separates each rail from the precast panels.
  const rails=[-2.748,-1.312,1.312,2.748]
  const ranges=[[-4.1,-2.848],[-2.648,-1.412],[-1.212,1.212],[1.412,2.648],[2.848,4.1]]
  function patch(l,r,b,t,h,k,col){
    g.quad(p(l,b,h),p(r,b,k),p(r,t,k),p(l,t,h),col)
  }
  for(const a of rails)patch(a-.106,a+.106,-edge,edge,.112,.112,black)
  for(const [lo,hi,col] of lanes){
    for(const [l,r] of ranges){
      const n=Math.ceil((hi-lo)/1.35)
      for(let j=0;j<n;j++){
        const b=lo+(hi-lo)*j/n,t=lo+(hi-lo)*(j+1)/n
        patch(l,r,b,t,railTop,railTop,col)
        if(j)patch(l,r,b-.012,b+.012,.143,.143,steel)
      }
    }
    const street=col===green?.075:col===rubber?z:wide?.066:.036
    patch(-5.6,-4.1,lo,hi,street+.002,railTop,col)
    patch(4.1,5.6,lo,hi,railTop,street+.002,col)
  }
  for(const [l,r] of ranges){
    const boundary=(b,col,w=.094)=>patch(l,r,b-w/2,b+w/2,.146,.146,col)
    boundary(center,gold)
    for(const s of sides)boundary(center+s*(half-.07),white)
    if(wide)for(const b of [4.51,6.27,8.03])boundary(b,white)
    for(const s of sides)for(const b of [edge-.34,edge-2.84])boundary(s*b,white,.128)
  }
  // Edge returns along the pedestrian walks.
  for(const s of sides)for(const [l,r] of ranges){
    const b=s*edge
    g.quad(p(l,b,.032),p(r,b,.032),p(r,b,railTop),p(l,b,railTop),steel)
  }
}

// Simple stroke alphabet for the two crossed boards, generated without textures.
const letters={
  R:['00062635342303','1330'],A:['000516263530','0333'],I:['1016'],
  L:['060030'],O:['010516263531201001'],D:['00061635312000'],
  C:['351605011030'],S:['36160504032332312000'],N:['00063036'],G:['3516050110303323']
}

function crossbuck(g,f){
  for(const s of sides){
    const depth=s>0?.143:.209
    const frame=([x,y,z])=>f([depth+x,.8*y-.6*s*z,3.79+.6*s*y+.8*z])
    g.block(0,0,-.105,.048,1.93,.21,white,.005,frame)
    const words=s>0?['RAIL','ROAD']:['CROS','SING']
    for(let half=0;half<2;half++)for(let i=0;i<4;i++){
      const x=(half?1:-1)*.547+(i-1.5)*.16-.043
      const point=(u,v)=>frame([.027,x+u*.029,-.071+v*.024])
      for(const line of letters[words[half][i]]){
        for(let k=2;k<line.length;k+=2){
          const a=+line[k-2],b=+line[k-1],c=+line[k],d=+line[k+1]
          const len=Math.hypot(c-a,d-b)
          const u=(b-d)*.34/len,v=(c-a)*.34/len
          g.quad(point(a-u,b-v),point(c-u,d-v),point(c+u,d+v),point(a+u,b+v),black)
        }
      }
    }
  }
}

function signal(g,f){
  const post=(a,b,r,col,n=8)=>g.rod(f(a),f(b),r,col,n)
  g.block(0,0,0,.46,.49,.158,steel,.018,f)
  post([0,0,.13],[0,0,4.12],.082,steel,10)
  post([0,0,.16],[0,0,.43],.13,black)
  post([0,0,4.11],[0,0,4.29],.121,black,10)
  post([0,-.66,2.73],[0,.66,2.73],.048,steel)
  for(const s of sides){
    const y=.384*s
    post([0,y,2.73],[.111,y,2.73],.267,black,16)
    post([.112,y,2.73],[.136,y,2.73],.199,steel,16)
    post([.137,y,2.73],[.155,y,2.73],.173,lens,16)
    // Projecting visor over each signal lens.
    const rim=(x,t)=>f([x,y+.2*Math.cos(t),2.73+.2*Math.sin(t)])
    for(let i=0;i<8;i++){
      const a=i*Math.PI/8,b=(i+1)*Math.PI/8
      g.quad(rim(.117,a),rim(.117,b),rim(.314,b),rim(.314,a),black)
    }
  }
  crossbuck(g,f)
  // Cabinet and raised striped arm on the carriageway side of the post.
  g.block(0,-.285,.627,.383,.553,.527,steel,.028,f)
  post([0,-.58,.903],[0,.17,.903],.094,black)
  post([-.27,-.59,.917],[.272,-.59,.917],.122,darkMetal)
  const arm=([x,y,z])=>[x,-.59+.985*y-.174*z,.917+.174*y+.985*z]
  const gate=p=>f(arm(p))
  for(let i=0;i<11;i++)g.block(0,0,i*.355,.093,.125,.355,i%2?red:white,.003,gate)
  for(const z of [1.23,2.65,3.81])post(arm([0,0,z]),arm([.081,0,z]),.064,lens)
}

function approach(g,p,s,m,wide,z){
  const roadCenter=wide?-1.95:0,half=wide?5.4864:3.3528
  const k=Math.hypot(1,m)
  const frame=(a,b,h)=>{
    const [x,y]=p(s*a,b,h)
    return ([u,v,w])=>[x+s*(u-m*v)/k,y+s*(m*u+v)/k,h+w]
  }
  signal(g,frame(6.83,roadCenter+s*(half+.445),z))
  const paint=frame(8.35,roadCenter+s*half/2,z+.009)
  const stripe=(u,v,w,d,angle=0)=>{
    const c=Math.cos(angle),t=Math.sin(angle)
    const q=(a,b)=>paint([u+c*a-t*b,v+t*a+c*b,0])
    g.quad(q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2),white)
  }
  stripe(0,0,.361,half-.22)
  for(const sign of sides){
    stripe(3.38,0,2.79,.145,sign*.46)
    // Paired R marks as seen from the incoming lane.
    const y=sign*.99
    stripe(3.38,y-.2,1.29,.106)
    stripe(2.79,y,.109,.41)
    stripe(3.07,y+.2,.61,.104)
    stripe(3.34,y,.109,.41)
    stripe(3.665,y+.069,.738,.1,.46)
  }
  // Tactile thresholds, contrasting keep-clear edges and short guide rails
  // on each sidewalk. Leave the pedestrian lane open throughout.
  const outer=wide?13.4:7.75
  for(const side of sides){
    const sidewalk=wide?.066:.032
    const f=frame(6.29,side*(outer-1.59),sidewalk)
    g.block(0,0,0,.632,2.36,.035,gold,.009,f)
    for(let j=-7;j<=7;j++)for(const x of [-.175,0,.175]){
      const y=j*.15
      g.quad(f([x-.03,y-.03,.039]),f([x+.03,y-.03,.039]),
        f([x+.03,y+.03,.039]),f([x-.03,y+.03,.039]),[.79,.391,.056])
    }
    const rail=frame(6.04,side*(outer-.18),sidewalk)
    for(const x of [0,1.34,2.68])g.rod(rail([x,0,0]),rail([x,0,1.066]),.041,steel)
    for(const h of [.54,1.044])g.rod(rail([0,0,h]),rail([2.68,0,h]),.036,darkMetal)
    const warning=frame(6.84,side*(outer-2.967),sidewalk)
    g.block(0,0,0,.215,.22,1.09,darkMetal,.014,warning)
    g.block(0,0,1.033,.234,.244,.106,gold,.01,warning)
    g.block(0,0,1.135,.146,.147,.272,steel,.007,warning)
    g.block(.012,0,1.405,.236,.315,.355,black,.017,warning)
    for(const h of [1.504,1.668])g.rod(warning([.132,0,h]),warning([.149,0,h]),.066,lens,10)
  }
}

export function crossings(equipment=false){
  const g=mesh()
  for(const [u,v] of [[692,786],[756,1039],[839,1340]]){
    const wide=v===1340,z=wide?.068:.061
    const west=wide?46/76:0,east=wide?36/133:0
    const p=location(u,v,wide?.27:.253,west,east)
    deck(g,p,wide,z)
    if(equipment)for(const side of sides)approach(g,p,side,side<0?west:east,wide,z)
  }
  return g.finish()
}
