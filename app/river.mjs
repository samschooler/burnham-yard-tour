// Protomaps Basemap z15/6825/12437 · © OpenStreetMap contributors, ODbL.
// OSM replication 2026-12-16 04:00 UTC. The water layer's river polygon
// at West 8th, registered by toPlan, clipped to 950 <= v <= 1510. Values
// rounded to .001 crop px to preserve the tile geometry, not survey precision.
// The outline records mapped water, not stage, elevation or top of bank.
// See river-test.mjs for independent extraction from the local PMTiles.
import {nearTrail} from './river-trail.mjs'
import {riverRamps} from './gateway.mjs'
import {xy,scale} from './plan.mjs'

const east=[
  [-694.282,950],[-689.157,1102.676],[-698.085,1129.807],[-700.230,1150.658],
  [-699.942,1160.918],[-693.559,1178.368],[-686.862,1181.388],[-684.287,1175.125],
  [-679.560,1181.038],[-673.547,1198.810],[-660.206,1222.646],[-656.751,1250.689],
  [-652.336,1271.514],[-642.235,1289.912],[-630.911,1304.777],[-620.936,1322.694],
  [-597.925,1350.018],[-588.557,1370.823],[-572.757,1390.641],[-533.619,1488.605],
  [-533.108,1510]
]
const west=[
  [-572.276,1510],[-560.049,1503.941],[-561.472,1488.716],[-565.835,1481.198],
  [-577.824,1454.792],[-589.895,1438.967],[-592.933,1422.145],[-586.039,1412.498],
  [-596.754,1395.386],[-614.958,1393.695],[-621.325,1380.253],[-642.719,1354.846],
  [-660.793,1323.815],[-686.073,1286.238],[-699.165,1262.723],[-715.284,1225.110],
  [-724.023,1206.707],[-729.839,1145.165],[-729.355,1111.334],[-731.883,1067.094],
  [-739.997,1019.188],[-736.091,1005.224],[-730.760,1007.287],[-730.740,1012.257],
  [-715.764,1011.556],[-716.300,970.194],[-719.735,950]
]
const island=[
  [-707.870,1066.357],[-712.298,1042.485],[-717.006,1041.542],[-719.573,1049.889],
  [-721.276,1057.432],[-720.253,1065.444],[-716.527,1068.636]
]

// Local roads layer, kind=path. Use the unnamed footway as an alignment
// reference for the SAP p.105 east-side trail concept. South of 8th the
// short unnamed cycleway joins the named South Platte River Trail. No
// inferred crossing or ramp between the two parts. Widths are illustrative.
const northPath=[[-667.811,950],[-665.255,1011.996],[-660.931,1040.677],
  [-645.646,1117.413],[-629.013,1190.777],[-620.804,1210]]
const southPath=[[-576.757,1318.830],[-579.714,1322.209],[-581.030,1333.758],
  [-568.739,1342.687],[-558.659,1355.793],[-543.521,1395.815],[-527.176,1427.815],
  [-520.805,1442.380],[-512.021,1472.005],[-504.596,1502.438],[-503.557,1510]]

// Outermost intersection handles the small reentrant bends on both banks.
function bank(line,v,side){
  let u=-Infinity
  for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[a,b]=line[i]
    if((y>v)!==(b>v))u=Math.max(u,side*(x+(a-x)*(v-y)/(b-y)))
  }
  return side*u
}

// Paired with a 1.30 m deck. check-laz.mjs gives 6.479 m deck to water.
// Edge slopes and flat stage are illustrative, not lidar-derived bank contours.
export const waterZ=-5.18
export const channel=[...east,...west]
const rim=channel.map(([u,v],i)=>xy([u+(i<east.length?6:-6),v]))
export function river({place,cap,strip,quad}){
  // Flat graphic layers. Restoration envelope, plant communities, rocks,
  // spacing and paths' finishes are examples from the vision on Denver
  // December SAP pp.104–105. No designed grading or hydraulic model.
  const landscape=[[-737,950],[-748,1018],[-740,1110],[-742,1150],[-735,1205],
    [-714,1268],[-672,1330],[-635,1387],[-609,1420],[-595,1452],[-588,1510],
    [-492,1510],[-506,1440],[-548,1342],[-567,1312],[-602,1265],[-618,1210],
    [-627,1172],[-642,1095],[-655,1000],[-656,950]]
  cap([[-1500,-1500],[1500,-1500],[1500,1500],[-1500,1500]],0,[.815,.795,.742],0,false,[rim])
  cap(landscape.map(xy),.003,[.56,.63,.355],8,false,[rim])
  const slope=(inner,outer,z)=>{
    for(let i=0;i<inner.length;i++){
      const j=(i+1)%inner.length
      quad?.([...inner[i],waterZ],[...inner[j],waterZ],[...outer[j],z],[...outer[i],z],[.42,.465,.285])
    }
  }
  slope(channel.map(xy),rim,.004)
  cap(island.map(xy),waterZ+.54,[.44,.51,.255],8)
  slope(island.map(xy),island.map(xy),waterZ+.54)
  cap(channel.map(xy),waterZ,[.29,.477,.55],10,false,[island.map(xy)])
  for(const path of [northPath,southPath]){
    strip(path,3.8,[.62,.555,.413],.016)
    strip(path,3.2,[.825,.764,.65],.018)
  }

  // Reuse the scene's instanced meshes. Leave the bridge and plaza
  // reservation v=1210..1265 clear, including space for tree crowns.
  let seed=105
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const put=(type,u,v,size)=>{
    const angle=rand()*Math.PI*2
    if(u< -550&&nearTrail(...xy([u,v])))return
    for(const line of riverRamps)for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1],[c,d]=line[j]
      if(v>=b&&v<=d&&Math.abs(u-a-(c-a)*(v-b)/(d-b))*scale<3.2)return
    }
    place(type,...xy([u,v]),size,angle,bankHeight(u,v))
  }
  function bankHeight(u,v){
    const offset=Math.min(u-bank(east,v,1),bank(west,v,-1)-u)
    return offset<0?waterZ+.54:waterZ*Math.max(0,1-offset/6)+.003
  }
  for(const [line,s] of [[west,-1],[east,1]]){
    for(let v=954;v<1507;v+=2+rand()*4){
      if(v>1205&&v<1270)continue
      const edge=bank(line,v,s)
      if(rand()<.62)put('stone'+Math.floor(4*rand()),edge+s*(.2+rand()),v,.34+rand()*.79)
      put('verge',edge+s*(1.8+rand()*2.6),v,.69+rand()*.63)
      if(rand()<.55)put('verge',edge+s*(4.8+rand()*2.4),v,.8+rand()*.63)
    }
    for(let v=960;v<1501;v+=11+rand()*10){
      if(v>1198&&v<1277)continue
      const edge=bank(line,v,s)
      const setback=s<0?5+rand()*2:7+rand()*4
      put('tree'+Math.floor(3*rand()),edge+s*setback/scale,v,.68+rand()*.37)
    }
  }
  // Low cover at the exposed bank, outside the bridge and plaza.
  for(const [line,s] of [[west,-1],[east,1]]){
    for(let v=1133;v<1321;v+=.85){
      if(v>=1204&&v<=1271)continue
      const u=bank(line,v,s)
      const d=rand()*5.4+.22
      put('stone'+Math.floor(rand()*4),u+s*d,v,.6+rand()*.83)
      put('verge',u+s*(d+.44),v,1.23+rand()*.83)
      put('verge',u+s*(6+rand()*1.7),v,.94+rand()*.78)
      if(v<1197&&v>1146&&Math.floor(v)%6===0)
        put('tree'+Math.floor(rand()*3),u+s*(8+rand()*4),v,1+rand()*.48)
    }
  }
  for(const p of [[-715,1047],[-714,1053],[-717,1061],[-712,1063]])put('verge',...p,.91)
}
