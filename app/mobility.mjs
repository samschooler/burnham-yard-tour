import {seam} from './junction.mjs'
// IMP 13–14, 19, 22–44, 50. Line locations measured on conceptual map.
// Rail and platform profiles are examples. SAP 106 keeps 13th at grade.
import {eighth} from './trail.mjs'
import {xy,scale} from './plan.mjs'
import {mesh} from './streetlife.mjs'
import {pole,train,shelter} from './transit.mjs'
export const rail=[[609,-100],[615,21],[627,273],[643,572],[657,646],[683.145,751],[692,786],[756,1039],[764.855,1074],[829.55,1305],[839,1340],[848.45,1375],[948,1788],[961,1820],[992,1880],[1057,2000],[1111,2100],[1216,2290]]
export const cml=[[15,0],[37,1506],[42,1850]]
export function railX(v,line=rail){
  const i=Math.max(1,line.findIndex(p=>p[1]>=v))
  const [x,y]=line[i-1],[a,b]=line[i]
  return x+(v-y)*(a-x)/(b-y)
}
export const railZ=v=>v<55?6.6:v<250?6.6-(v-55)*2/195:v<293?4.6:Math.max(.14,4.6-(v-293)*.019)
const steel=[.24,.245,.24],white=[.96,.94,.84],rust=[.56,.286,.16],gold=[1,.68,.14]
const slab=[.71,.696,.653],green=[.22,.54,.405],road=[.36,.38,.39],sides=[-1,1]
// The event platform is 6 m east of the CML axis. Coordinate its example
// approach with the platform frame and with the same later phase as the plaza.
const stationYaw=(v,line)=>Math.atan((railX(v+2,line)-railX(v-2,line))/4)
const [cx,cy]=xy([railX(1506,cml),1506]),cocoYaw=stationYaw(1506,cml)
const edge=6+4.36/2,run=9.7,rise=d=>.395-(.395-.036)*d/run
export function cocoGrade(x,y){
  const a=(x-cx)*Math.cos(cocoYaw)+(y-cy)*Math.sin(cocoYaw)
  const b=(y-cy)*Math.cos(cocoYaw)-(x-cx)*Math.sin(cocoYaw)
  if(Math.abs(b)<=700*.3048/2&&a>=3.82&&a<=edge)return .395
  if(Math.abs(b)<=2&&a>edge&&a<=edge+run)return rise(a-edge)
  return 0
}
export function mobility({strip,place,batches,phase=()=>{}}){
  const {quad,block,rod,finish}=mesh()
  // Stripes and ribbons with offsets in metres, right of travel positive.
  function bikes(path,edge,width,side,z){
    strip(path,width,green,z,0,side*(edge+width/2))
    for(const dx of [edge,edge+width])strip(path,.11,white,z+.004,0,side*dx)
  }
  const avenue=[[535,23],[737,23]]
  strip(avenue,77*.3048,slab,.051)
  strip(avenue,32*.3048,road,.056)
  for(const side of sides){
    bikes(avenue,16*.3048,6*.3048,side,.06)
    strip(avenue,.1,gold,.062,0,side*5*.3048)
  }
  const later=mesh()
  phase(6)
  const walk=[[526,273],[723,273]]
  strip(walk,52*.3048,[.81,.77,.7],.048,5)
  strip(walk,20*.3048,[.63,.56,.47],.057,5)
  for(const u of [598,651])for(let n=-3;n<=3;n++){
    const [x,y]=xy([u,273])
    later.rod([x,y+n*1.55,.05],[x,y+n*1.55,.91],.085,steel)
    later.rod([x,y+n*1.55,.75],[x,y+n*1.55,.83],.089,white)
  }
  phase(7)
  // Parkway J.3, J.4 and Eighth F.3
  const south=[[486,1385],[487,1660]]
  strip(south,111*.3048,slab,.041)
  strip(south,62*.3048,road,.045)
  strip(south,20*.3048,[.49,.57,.29],.049,8)
  for(let v=1432;v<1630;v+=16)if(Math.abs(v-1506)>13&&Math.abs(v-1639)>15)place('tree'+v%3,...xy([487,v]),1,v)
  for(const s of sides){
    bikes(south,31*.3048,6*.3048,s,.049)
    strip(south,.095,white,.051,0,s*21*.3048)
  }
  // Share the first active cross-section with the junction apron.
  const east=(width,color,z,mat=0,offset=0)=>strip(eighth,width,color,z,mat,offset,z>=.075?seam+.05:seam)
  east(i=>(i<4?89:90)*.3048,slab,.066)
  east(36*.3048,road,.068,0,1.95)
  for(const s of sides){
    east(.103,white,.072,0,1.95+s*10*.3048)
    east(8*.3048,[.49,.57,.29],.067,8,s===1?9.34:-9.38)
  }
  east(.125,gold,.073,0,1.95)
  east(12*.3048,green,.075,0,-4.44-6*.3048)
  for(const d of [4.44,4.44+12*.3048])east(.11,white,.079,0,-d)
  east(.096,white,.079,0,-6.27)
  // Transverse crossings. Widths of individual paint strokes inferred.
  for(const [a,b,v] of [[532,589,530],[541,810,786],[540,848,1039],[109,562,1506],[478,649,1639],[649,865,1639]]){
    const future=v===1639&&a===649||v===530
    phase(future?6:7)
    const path=[[a,v],[b,v]]
    strip(path,(v===786||v===1039?22:20)*.3048,road,.061)
    strip(path,.097,gold,.065)
    const markings=future?later.block:block
    const bars=v===1639?[b-25]:[a+17,b-25]
    for(const u of bars)for(let i=-4;i<=4;i++){
      const [x,y]=xy([u,v])
      markings(x,y+i*.75,.068,2.85,.36,.008,white,.002)
    }
  }
  phase(7)
  // Carry J.4 into the p.17 bicycle link instead of painting over it
  // with the eastern 7th approach. The junction treatment is illustrative.
  bikes([[486.87,1626],[486.97,1652]],31*.3048,6*.3048,-1,.072)
  // Bridge girders, guardrails, concrete abutments and steel canopy lighting.
  const standard={block,rod}
  for(const [v,r] of [[23,12.3],[273,8.5]]){
    const [x,y]=xy([railX(v),v]),z=railZ(v)
    const {block,rod}=v===273?later:standard
    block(x,y,z-.89,10.6,2*r,.77,steel)
    for(const side of sides){
      block(x+side*5.21,y,z-.83,.27,2*r+.15,1.11,rust)
      for(const h of [.33,1.31])block(x+side*5.2,y,z+h,.12,2*r,.09,steel)
      for(let a=-r;a<=r;a+=1.65)block(x+side*5.2,y+a,z+.26,.08,.08,1.1,steel)
      block(x,y+side*(r+.52),0,10.94,1.09,z-.12,slab)
      for(let i=-6;i<=6;i++)block(x+i*.83,y+side*(r-.065),.04,.8,.16,z-1.05,[green,rust,[.78,.59,.25]][(i+6)%3])
      for(let i=-4;i<=4;i++)rod([x+i,y+side*(r-1),z-.96],[x+i,y+side*(r-.5),z-.96],.055,white,6,3)
    }
  }
  // Sweep a paired track bed. The two tracks and exact gauge are illustrative.
  for(const light of [true,false]){
    const path=light?rail:cml
    const xyz=(v,dx,h=0)=>[...xy([railX(v,path),v]).map((p,i)=>i?p:p+dx),(light?railZ(v):.14)+h]
    const ribbon=(a,b,l,r,h,k,col)=>quad(xyz(a,l,h),xyz(b,l,h),xyz(b,r,k),xyz(a,r,k),col)
    for(let v=path[0][1];v<path.at(-1)[1];v+=2){
      const bridge=light&&(Math.abs(v+1-23)<=18||Math.abs(v+1-273)<=12)
      const crossing=light&&[786,1039,1340].some(w=>Math.abs(v-w)<17)
      if(!bridge&&!crossing){
        ribbon(v,v+2,-5,5,-.107,-.107,[.48,.45,.42])
        for(const s of sides)quad(xyz(v,5*s,-.107),xyz(v+2,5*s,-.107),[...xyz(v+2,5*s).slice(0,2),0],[...xyz(v,5*s).slice(0,2),0],slab)
      }
      for(const s of sides){
        const x=2.03*s
        if(!crossing)for(const k of [0,1])ribbon(v+k,v+k+.31,x-1.35,x+1.35,-.082,-.082,[.33,.294,.245])
        for(const d of sides){
          const t=x+d*.718
          ribbon(v,v+2,t-.06,t+.06,0,0,[.78,.757,.7])
          quad(xyz(v,t,0),xyz(v+2,t,0),xyz(v+2,t,-.095),xyz(v,t,-.095),steel)
        }
        if(light){
          ribbon(v,v+2,x-.023,x+.023,5.6,5.6,steel)
          if(v%42===0&&!crossing&&!bridge)place('pole',...xyz(v,x).slice(0,2),1,s<0?Math.PI:0,railZ(v))
        }
      }
    }
  }
  for(const [light,v,length] of [[true,915,86],[false,1506,700*.3048]]){
    // Show the example CoCo station only with its future forecourt.
    // CML tracks stay visible throughout. This pairing is illustrative.
    phase(light?7:6)
    const station=light?standard:later
    const line=light?rail:cml
    const angle=stationYaw(v,line)
    const [x,y]=xy([railX(v,line),v])
    const frame=([a,b,z])=>[x+a*Math.cos(angle)-b*Math.sin(angle),y+b*Math.cos(angle)+a*Math.sin(angle),z]
    const sign=light?-1:1
    const dx=6*sign
    if(!light){
      const p=(d,b)=>frame([edge+d,b,rise(d)])
      later.quad(p(0,-2),p(run,-2),p(run,2),p(0,2),[.75,.71,.65])
    }
    station.block(dx,0,.015,4.36,length,.38,slab,.015,frame)
    station.block(sign*4.13,0,.397,.42,length,.025,gold,.004,frame)
    for(let i=-1;i<=1;i++){
      const [a,b]=frame([dx+sign*.56,i*length*.31])
      place('shelter',a,b,1,angle+(light?Math.PI:0),.396)
      for(let j=-2;j<3;j++)place('ped'+(j+3)%6,...frame([dx-sign*.85,i*length*.31+j*1.46]).slice(0,2),1,angle+sign*1.5,.4)
    }
    if(light)for(const k of [-1,0,1])place('train',...frame([-2.03,k*25.4]).slice(0,2),1,angle,.14)
  }
  phase(7)
  place('train',...xy([railX(21),21]).map((p,i)=>p+(i?0:2.03)),1,.048,railZ(21))
  // Rail alignment is shared. Without the future passage, carry its bed
  // straight across on a solid embankment instead of leaving a floating span.
  const bed=mesh()
  bed.block(...xy([railX(273),273]),0,10.2,24,railZ(273)-.10,slab)
  batches.push({vertices:finish()},{vertices:later.finish(),stages:6},{vertices:bed.finish(),stages:1})
  const fence=mesh()
  fence.block(0,0,1.18,.06,2.02,.089,steel)
  fence.block(0,0,.117,.052,2.02,.052,steel)
  fence.block(0,-.98,.004,.084,.084,1.306,steel)
  for(let i=-6;i<=6;i++)fence.block(0,i*.147,.15,.025,.025,1.04,steel)
  return {fence:fence.finish(),pole:pole(),train:train(),shelter:shelter()}
}
