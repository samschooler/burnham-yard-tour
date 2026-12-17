// IMP 50–52 plaza limits. P.52 captions the presentation p.23 illustration
// "Village Piazza". Exact building assignment and camera registration unknown.
import {xy,sites} from './plan.mjs'
import {mesh} from './streetlife.mjs'
import {boulder,pot,picnic,stroller} from './park-assets.mjs'
const steel=[.23,.174,.145],wood=[.68,.47,.31],bronze=[.495,.316,.198]
export function stationPark({cap,place,batches}){
  const {rod,block,quad,finish}=mesh()
  const edge=[[601,877],[689,884],[703,941],[638,957],[616,971],[601,950],[597,914]]
  cap(edge.map(xy),.032,[.825,.796,.746],5)
  const arc=t=>[625+15.7*Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.72,913+28*Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**.78]
  const lawn=Array.from({length:80},(_,i)=>xy(arc(i*Math.PI/40)))
  cap(lawn,.067,[.495,.63,.248],8)
  // Segmented stone edges at the play lawn, as suggested by SAP p.61.
  // Keep gaps for access. Height and arc extents are inferred.
  const edgePoint=(i,d,z)=>{
    const [x,y]=lawn[i%80],a=lawn[(i+79)%80],b=lawn[(i+1)%80]
    const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)
    return [x+dy*d/l,y-dx*d/l,z]
  }
  for(const [start,end] of [[2,12],[23,30],[38,46],[52,57],[66,76]]){
    for(let i=start;i<end;i++){
      const pt=(j,d,z)=>edgePoint(j,d,z)
      const a=pt(i,-.49,.44),b=pt(i,.04,.44),c=pt(i+1,.04,.44),d=pt(i+1,-.49,.44)
      quad(a,d,c,b,[.865,.811,.707])
      const foot=([x,y])=>[x,y,.029],stone=[.714,.642,.554]
      quad(a,foot(a),foot(d),d,stone)
      quad(c,foot(c),foot(b),b,stone)
      if(i===start)quad(b,foot(b),foot(a),a,stone)
      if(i+1===end)quad(d,foot(d),foot(c),c,stone)
    }
  }
  const put=(type,u,v,size=1,angle=0,z=.034)=>place(type,...xy([u,v]),size,angle,z,0,(type==='lights'||type==='cafe')?6:7)
  for(let i=0;i<19;i++){
    const [u,v]=arc(-1.54+i*.16)
    put('pot'+i%2,u+(u-625)*.086,v+(v-913)*.047,.83+i%3*.09,i)
  }
  for(const [j,[u,v]] of [[631,915],[628,916],[626,914],[624,914],[621,912],[619,912],[618,915],[623,907],[628,909],[630,908],[622,920],[625,921],[620,930],[618,928],[630,925],[636,918]].entries())
    put('stone'+j%4,u,v,.61+((j*7)%11)/18,j*.84,.067)
  const log=(a,b,r)=>rod([...xy(a),a[2]],[...xy(b),b[2]],r,wood,10)
  for(const [u,v] of [[615,901],[618,904],[617,921]]){
    log([u-1,v-1,.27],[u+3,v+2,.44],.216)
    log([u+1,v-3,.18],[u,v+3,.53],.155)
  }
  for(const u of [614,617]){
    log([u,893,.05],[u,896,1.45],.086)
    log([u,896,1.45],[u,899,.05],.086)
  }
  for(let j=0;j<5;j++)log([614,893+j*.75,.13+j*.33],[617,893+j*.75,.13+j*.33],.083)
  for(const [i,[u,v]] of [[616,898],[618,902],[622,903],[621,919],[628,918],[629,922],[634,917],[617,925],[625,926],[632,930],[625,905],[614,910]].entries())
    put('ped'+i%6,u,v,.59+(i%5)*.058,i,.068)
  for(const [i,[u,v]] of [[605,881],[604,895],[603,907],[604,920],[606,934],[609,946],[619,956],[633,950],[646,952],[672,942],[683,938],[673,889],[656,884]].entries()){
    put('tree'+i%3,u,v,.76+i%2*.14,i)
    if(i%2)put('bench',u+2,v,.86,i)
  }
  for(let i=0;i<7;i++){
    put('cafe',580+4.5*i,966-1.2*i,.84,i)
    put('cafe',601+Math.abs(i-3)*.78,885+i*9,.89,i)
    put('ped'+i%6,601+i*6,955-i*1.28,1,i)
    put('ped'+i%6,645,913+i*5,.98,i+1)
  }
  put('stroller',642.1,905.3,1,Math.PI-.14)
  put('ped1',642,903.9,.955,Math.PI-.14)
  const terraceStart=finish().length
  put('lights',624.5,976,.98,.48)
  put('lights',619,985,1,.48)
  // The low, planted terrace and cantilevered steel trellis stand along
  // the bowed west frontage. Vertical placement follows our example facade.
  const west=sites[13][3].map(xy)
  // Recessed upper floor behind the corner, visible beyond the low terrace.
  const volume=(u,v,z,w,d,h,c)=>block(...xy([u,v]),z,w,d,h,c)
  volume(584,933,8.75,13.9,20,4.62,[.65,.546,.453])
  volume(584,933,13.37,14.15,20.3,.17,steel)
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const [x,y]=xy([584,933]),o=2.46+j*5-10
    block(x+s*6.98,y+o,9.28,.13,3.93,3.45,steel)
    block(x+s*7.06,y+o,9.42,.034,3.68,3.09,[.38,.434,.46])
    block(x+s*7.1,y+o,9.4,.085,.074,3.19,steel)
    block(x+s*7.1,y+o,11.84,.085,3.69,.082,steel)
    if(j<3){
      block(x-4.6+j*4.6,y+s*10,9.28,3.5,.14,3.42,steel)
      block(x-4.6+j*4.6,y+s*10.08,9.4,3.21,.04,3.09,[.36,.401,.425])
      block(x-4.6+j*4.6,y+s*10.14,9.4,.08,.055,3.19,steel)
    }
  }
  for(const i of [1,2]){
    const [x,y]=west[i],[u,v]=west[i+1]
    const length=Math.hypot(x-u,y-v),dx=(u-x)/length,dy=(v-y)/length
    const f=([a,b,z])=>[x+dx*a-dy*b,y+dy*a+dx*b,z]
    block(length/2,-.16,8.86,length,.73,.56,bronze,.016,f)
    for(let j=.51;j<length;j+=1.4){
      block(j,-.35,11.07,.088,4.38,.115,steel,.01,f)
      if(j%4.2<1.4)block(j,-1.88,8.78,.105,.105,2.34,steel,.008,f)
      place('pot0',...f([j,-.18,0]).slice(0,2),.91,j,9.4,0,6)
    }
    for(let j=-2.2;j<1.7;j+=.36)rod(f([0,j,11.13]),f([length,j,11.13]),.024,steel)
    for(const j of [.25,4.65,8.64])block(length/2,.33,j,length,.36,.32,bronze,.012,f)
  }
  const vertices=finish()
  batches.push({vertices:vertices.subarray(0,terraceStart)},{stages:6,vertices:vertices.subarray(terraceStart)})
  return {pot0:pot(3),pot1:pot(8),bench:picnic(),stroller:stroller(),
    stone0:boulder(11),stone1:boulder(5),stone2:boulder(3),stone3:boulder(18)}
}

// Details follow the facade plane on each side of the inferred infill.
export function parkBay({id,k,pt,w0,w1,low,high,f,panel,ledge,quad,n,kind}){
  if(id<10||id>15)return
  if(id===12&&f===0){
    const r=(w1-w0)*.5,c=w0+r,spring=high-r-.08
    const color=[.675,.535,.413]
    for(let i=0;i<16;i++){
      const pos=(t,R)=>[c+R*Math.cos(t),spring+R*Math.sin(t)]
      const a=i*Math.PI/16,b=(i+1)*Math.PI/16
      const [x,z]=pos(a,r),[u,h]=pos(b,r)
      quad(pt(x,.14,z),pt(u,.14,h),pt(u,.14,high+.12),pt(x,.14,high+.12),color,0,n)
      const [X,Z]=pos(a,r+.1),[U,H]=pos(b,r+.1)
      quad(pt(x,.16,z),pt(X,.16,Z),pt(U,.16,H),pt(u,.16,h),steel,0,n)
    }
    panel(w0,w1,spring-.045,spring+.045,.15,steel)
    if(k%2===0){
      quad(pt(w0,.18,2.9),pt(w1,.18,2.9),pt(w1,1.52,2.47),pt(w0,1.52,2.47),[.18,.223,.31])
      panel(w0,w1,2.31,2.47,1.52,[.11,.16,.23])
    }
  }
  if(id===11&&f>0&&k%3!==0){
    ledge(w0,w1,low-.15,.72,steel)
    panel(w0,w1,low-.28,low-.15,.72,steel)
    panel(w0,w1,low+.76,low+.82,.72,steel)
    for(let x=w0;x<w1;x+=.15)panel(x,x+.025,low-.16,low+.78,.72,steel)
  }
  if(id===13){
    panel(w0-.26,w0-.15,low-.4,high+.5,.47,bronze)
    panel(w1+.15,w1+.26,low-.4,high+.5,.47,bronze)
  }
}
