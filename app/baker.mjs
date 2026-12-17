// Baker Crescent Park, south of the service road only. IMP 9, 15, 19, 50
// and August slides 7, 9–11 for extent and character. December draft 79
// supports canopy here. All paths, plants and furnishings are illustrative.
import {xy,uv} from './plan.mjs'
import {mesh} from './streetlife.mjs'

const stone=[.82,.77,.67],earth=[.68,.6,.49],turf=[.55,.692,.353]
const sides=[-1,1]

// Round the corners of a control polygon for the two clearings on IMP 15.
function oval(points){
  const ring=[]
  for(let i=0;i<points.length;i++){
    const a=points[(i+points.length-1)%points.length],b=points[i],c=points[(i+1)%points.length]
    for(let j=0;j<8;j++){
      const t=j/8
      ring.push(b.map((v,k)=>v+.5*((a[k]-v)*(1-t)**2+(c[k]-v)*t*t)))
    }
  }
  return ring
}

export function baker({cap,strip,place,batches,phase=()=>{}}){
  const g=mesh()
  const put=(type,u,v,size=1,angle=0,z=.014)=>place(type,...xy([u,v]),size,angle,z)
  const path=(line,width=2.55)=>{
    strip(line,width+.34,earth,.021)
    strip(line,width,stone,.024,5)
  }
  cap([[732,2120.23],[1090,2120.23],[1150,2240],[1182,2302],
    [1171,2292],[1132,2255],[1107,2235],[1075,2213],[1040,2195],
    [1017,2186],[979,2179],[949,2177],[920,2178],[880,2187],
    [875,2188],[874,2171],[824,2210],[777,2247],[734,2289],
    [733.8,2213]].map(xy),.013,[.412,.565,.302],8)

  // The dotted east-west link on IMP 17 reaches the existing scene walks.
  // Keep these surfaces below both walks, with no new street markings.
  phase(6)
  path([[731,2129],[1089.3,2129]],3.85)
  phase(7)
  for(const controls of [
    [[745,2137],[813,2137],[837,2158],[831,2190],[790,2222],[745,2260]],
    [[1007,2137],[1053,2137],[1083,2179],[1069,2196],[1014,2177]]
  ]){
    const loop=oval(controls)
    cap(loop.map(xy),.017,turf,8)
    path([...loop,loop[0]])
  }
  path([[731,2160],[751,2160]])
  path([[731,2279],[745,2255],[752,2240]])
  phase(6)
  path([[780,2138],[780,2129]])
  phase(7)
  path([[835,2172],[864,2158],[906,2158],[960,2158],[1012,2158]])
  phase(6)
  for(const u of [864,924,983])path([[u,2129],[u,2158]],2.2)
  path([[1031,2138],[1031,2129]])

  phase(7)
  // Local metres along and across the trail. The park is on its west side.
  // The yellow display car, open picnic trellis and planted stone seats
  // interpret the Baker Park Mile High Line view, not a surveyed layout.
  const origin=xy([1082+50*72/140,2150]),angle=Math.atan2(-140,72)
  const c=Math.cos(angle),s=Math.sin(angle)
  const frame=([x,y,z=0])=>[origin[0]+c*x-s*y,origin[1]+s*x+c*y,z+.026]
  const p=(x,y)=>uv(frame([x,y]))
  const set=(type,x,y,size=1,rot=0,z=.026)=>{
    const [a,b]=frame([x,y])
    place(type,a,b,size,angle+rot,z)
  }
  cap([[-9,-23],[16,-23],[16,-9],[-9,-9]].map(pt=>frame(pt).slice(0,2)),.025,[.758,.687,.566],5)
  path([p(-20.6,-8.65),p(23,-8.65),p(28,-7.8),p(34,-4.7)],2.9)
  for(const x of [-10,6,16])path([p(x,-9.6),p(x,-4.8)])
  path([[1077,2186],p(13,-22)])
  path([[1060,2149],p(-8,-22)])
  displayCar(g,([x,y,z])=>frame([x,y-13,z]))
  // Slatted timber shade over two picnic tables.
  const wood=[.66,.431,.24],cedar=[.782,.558,.326],steel=[.25,.232,.209]
  const box=(x,y,z,w,d,h,color)=>g.block(x,y,z,w,d,h,color,.006,frame)
  for(const side of sides){
    const y=-18.45+side*2.18
    for(const x of [5,9.5,14]){
      box(x,y,0,.26,.26,2.83,wood)
      box(x,y,0,.29,.29,.24,steel)
    }
    box(9.5,y,2.83,9.93,.21,.31,wood)
    set('bench',9.5+side*2.23,-18.45)
    set('sit'+(side+3),9.5+side*2.23,-18.45+.715,1,Math.PI)
    set('sit'+(side+4),9.9+side*2.23,-18.45-.715)
  }
  for(let i=0;i<=25;i++)box(4.5+.4*i,-18.45,3.14,.142,5.32,.205,cedar)
  set('ped3',3.4,-16.1,1,-1.81)
  set('ped1',2.8,-16.9,.72,-2.5)
  set('pot0',14.75,-20.7)
  set('pot1',4.15,-20.7)
  // Low bands of flowers with breaks for entries from the trail.
  for(let i=-7;i<=12;i++){
    const x=i*1.91
    if([-10,6,16].some(t=>Math.abs(x-t)<2.75))continue
    set('verge',x,-6.1,.92+.09*Math.sin(i),Math.PI/2,.014)
    if(i%3===0)set('stone'+Math.abs(i%4),x,-6.12,.68,0,.014)
  }
  for(let i=0;i<5;i++)set('verge',i*2-5,-10.97,.85,Math.PI/2)
  set('stroller',19,-8.68,1,-Math.PI/2,.024)
  set('ped1',18.05,-8.68,.96,-Math.PI/2,.024)
  set('ped4',18.25,-7.7,1,-Math.PI/2,.024)
  set('ped2',19.05,-7.73,.68,-Math.PI/2,.024)
  for(const x of [-5,1,10,11.5])set('ped'+Math.abs(Math.floor(x)%6),x,-8.45,1,Math.PI/2,.024)

  // Canopy rows leave both lawns open. Keep a central walk through the grove.
  const trees=[]
  for(let i=0;i<32;i++)trees.push([740+10.7*i,2123.2])
  for(let i=0;i<12;i++)if(i!==2)trees.push([738.5,2139+i*10.4])
  for(let i=0;i<16;i++){
    const u=842+i*10.6
    if(![864,924,983].some(x=>Math.abs(x-u)<4)){
      trees.push([u,2137],[u,2150])
    }
    if(u>=880)trees.push([u,2169+2*Math.sin(i)])
  }
  trees.push([750,2137],[823,2138],[839,2188],[827,2200],
    [813,2211],[800,2221],[786,2232],[771,2243],[756,2256],[741,2271],
    [852,2178],[866,2170],[888,2180],[900,2176],[1022,2185],
    [1040,2190],[1082,2210],[1096,2217],[1108,2227],[1121,2238],
    [1134,2249],[1147,2256],[1158,2266],[1166,2285],[1071,2137])
  for(const [i,[u,v]] of trees.entries()){
    put('tree'+i%3,u,v,.86+.23*Math.sin(i*7.3),i*2.4)
    if(i%5===2)put('verge',u,v,.92,i*.7)
  }
  for(const [i,[u,v]] of [[849,2143],[878,2143],[909,2143],[952,2144],[973,2143],
    [888,2164],[937,2164],[993,2164]].entries()){
    put('bench',u,v)
    if(i%3===1)continue
    const [x,y]=xy([u,v])
    place('sit'+i%6,x-.36,y+.715,1,Math.PI,.014)
    place('sit'+(i+2)%6,x+.23,y-.715,1,0,.014)
  }
  for(const [i,[u,v]] of [[749,2129],[751,2129],[795,2137],[830,2173],[817,2201],
    [863,2149],[864.5,2149],[897,2158],[928,2129],[930,2129],[966,2158],
    [982,2147],[1004,2158],[1038,2137],[1040,2137],[1051,2188]].entries())
    put('ped'+i%6,u,v,.96+i%3*.035,i*2,.024)
  batches.push({vertices:g.finish()})
}

// Freestanding vignette from the concept image. No operating track, lettering
// or inference about the identity, dimensions or disposition of rolling stock.
function displayCar(g,f){
  const amber=[.915,.591,.136],gold=[1,.74,.224],iron=[.184,.166,.152]
  const rim=[.355,.299,.235],glass=[.186,.248,.275],oxide=[.532,.26,.143]
  const box=(x,y,z,w,d,h,col)=>g.block(x,y,z,w,d,h,col,.005,f)
  const tube=(a,b,r=.023,col=gold,n=6)=>g.rod(f(a),f(b),r,col,n)
  box(0,0,0,11.36,2.48,.105,rim)
  box(0,0,.96,10.91,2.58,.235,iron)
  box(0,0,1.195,8.61,2.79,2.555,amber)
  box(0,0,3.75,10.98,3.03,.132,oxide)
  box(0,0,3.882,10.94,2.73,.064,rim)
  box(.86,0,3.946,2.91,2.57,1.11,gold)
  box(.86,0,5.056,3.17,2.8,.116,iron)
  tube([-1.48,0,3.94],[-1.48,0,5.22],.1,rim,10)
  tube([-1.48,0,5.21],[-1.48,0,5.31],.155,iron,10)
  for(const s of sides){
    box(0,s*1.399,1.198,8.61,.055,.121,oxide)
    box(0,s*1.399,3.622,8.61,.055,.113,gold)
    for(const x of [-3.29,-1.91,.16,2.17,3.39]){
      box(x,s*1.414,2.188,.777,.051,.885,rim)
      box(x,s*1.446,2.262,.646,.029,.744,glass)
      box(x,s*1.468,2.717,.855,.12,.062,gold)
    }
    for(const x of [.19,1.53]){
      box(x,s*1.29,4.123,1.09,.049,.767,oxide)
      box(x,s*1.32,4.169,.994,.028,.675,glass)
    }
    box(.86+s*1.46,0,4.166,.044,2.11,.702,glass)
    box(.86+s*1.49,0,4.12,.044,.1,.814,gold)
    box(4.335*s,0,1.21,.071,.878,2.178,oxide)
    box(4.38*s,0,2.366,.043,.695,.913,glass)
    box(4.93*s,0,1.189,1.21,2.54,.074,rim)
    box(5.5*s,0,.793,.148,2.63,.445,iron)
    tube([s*5.46,-1.25,2.345],[s*5.46,1.25,2.345])
    tube([s*5.46,-1.25,1.71],[s*5.46,1.25,1.71])
    for(const t of sides){
      box(s*4.32,t*.931,2.242,.055,.612,.81,glass)
      tube([s*5.46,t*1.24,1.21],[s*5.46,t*1.24,3.75])
      tube([s*5.46,t*.4,1.21],[s*5.46,t*.4,2.35])
      tube([s*4.38,t*1.25,2.34],[s*4.38,t*1.25,1.1])
      for(let i=0;i<4;i++)box(s*4.92,t*(1.31+i*.219),.944-i*.237,1.06,.245,.079,amber)
      for(const k of sides){
        const edge=s*4.92+k*.5
        tube([edge,t*1.08,1.19],[edge,t*2.02,.18],.062,rim)
        const x=s*3.05+k*.73
        tube([x,t*.69,.532],[x,t*.89,.532],.426,iron,16)
        tube([x,t*.89,.532],[x,t*1.035,.532],.288,rim,12)
        tube([x,t*1.03,.532],[x,t*1.13,.532],.134,iron,10)
      }
      box(s*3.05,t*.973,.536,1.55,.166,.17,iron)
      box(s*3.05,t*.912,.665,.795,.242,.32,rim)
    }
  }
}
