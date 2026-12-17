// South Lawn, read in IMP p. 50 paper space from pp. 15, 19 and 51.
// No surveyed terrain profile is supplied. A continuous shared surface is
// used for the lawn, paths, planting and camera. Roof + cover estimated
// graphically at ~6 ft in section 3.08.09, over the labeled 18 ft clearance.
import {xy,scale} from './plan.mjs'
import {mesh} from './streetlife.mjs'
// Match the plaza immediately south. 28 mm is the draw order offset for
// this ground layer. There is no raised podium or northward rise.
export const roofLevel=.028
export const roadLevel=roofLevel-24*.3048
export const westPortal=215,eastPortal=381
const edge=v=>Math.min(29,Math.max(0,(v-1344)*.34))
function limits(v){return [westPortal+edge(v),eastPortal-edge(v)]}
export function elevation(u,v){
  const [l,r]=limits(v)
  if(v<1070||v>1430||u<l||u>r)return 0
  return roofLevel
}
const pos=(u,v,delta=0)=>[...xy([u,v]),elevation(u,v)+delta]
export function lawn({batches,place,cap}){
  const {quad,finish}=mesh()
  const paving=[.825,.767,.69],concrete=[.675,.637,.599]
  // Central turf rectangle and loop on a level lawn at the plaza datum.
  // The transverse bikeway is modeled by cycleway.mjs.
  for(let v=1070;v<1430;v++){
    const row=y=>{
      const [l,r]=limits(y)
      return [l,l+3,l+8.296,l+12,265,338,r-12,r-6,r]
    }
    const a=row(v),b=row(v+1)
    for(let j=0;j<a.length-1;j++){

      const turf=j===4&&v>=1170&&v<1320
      const path=j===1||j===6||v<1136||v>1420
      const hue=turf?[.36,.549,.237]:path?paving:[.515,.638,.306]
      if(v>=1372&&!path){
        // Subdivide the southern arc independently from the long straightaways.
        const count=Math.max(1,Math.ceil(a[j+1]-a[j]))
        const u=(row,k)=>row[j]+(row[j+1]-row[j])*k/count
        for(let k=0;k<count;k++){
          const paved=Math.hypot((u(a,k+.5)-299)/54,(v-1372)/48)>1
          quad(pos(u(b,k),v+1),pos(u(b,k+1),v+1),pos(u(a,k+1),v),pos(u(a,k),v),paved?paving:hue,paved?5:8)
        }
      }else quad(pos(b[j],v+1),pos(b[j+1],v+1),pos(a[j+1],v),pos(a[j],v),hue,path?5:8)
    }
    for(const j of [0,8]){
      const opening=j===0?1255:1327
      const y=Math.abs(v+.5-opening)<Math.ceil(19.5*.3048*Math.hypot(1,j===0?36/92:36/74)/scale)?roadLevel+18*.3048:0
      quad([...xy([a[j],v]),y],[...xy([b[j],v+1]),y],pos(b[j],v+1),pos(a[j],v),concrete)
    }
  }
  // December SAP 104 names a tailgating lot without a surveyed boundary.
  // Keep the IMP p.18 central walk clear. 1 = gathering, 2 = optional cars.
  // Asphalt pads only appear with the parking example. No surveyed limits.
  const pads=mesh()
  for(const u of [271,328]){
    const rect=(a,b,c,d,z,color)=>pads.quad(pos(a,d,z),pos(c,d,z),pos(c,b,z),pos(a,b,z),color)
    rect(u-18,1330,u+18,1349,.003,[.435,.45,.448])
    for(const offset of [-18,-6,6,18]){
      const x=u+offset
      rect(x-.08,1331,x+.08,1342,.005,[.96,.94,.84])
    }
  }
  batches.push({vertices:pads.finish(),cover:true,overCut:true,parkingOnly:true})
  const event=(name,u,v,angle=0,size=1,mode=1)=>place(name,...xy([u,v]),size,angle,roofLevel,mode)
  for(const [i,u] of [259,271,283,316,328,340].entries()){
    const v=1345+Math.sin(i*8)*1.1
    const yaw=.11*Math.sin(i)
    event('auto'+i,u,v-8,yaw,1,2)
    event('tent'+i%3,u,v,yaw)
    event('ped'+i,u-.64,v+1.34,yaw)
    event('ped'+(i+3)%6,u+.65,v-1.31,Math.PI+yaw)
    event('ped'+(i+2)%6,u-2.93,v+1,-1.34)
    event('ped'+(i+4)%6,u-1.85,v+.74,1.89)
    const tx=u+Math.cos(i)*1.4,ty=v+8.4
    event('bench',tx,ty)
    for(const sign of [-1,1])event('sit'+(i+2+sign)%7,tx+sign*.51,ty+sign*.94,sign>0?0:Math.PI)
    if(i%2===0)event('stroller',tx-2.56,ty+.35,i)
  }
  for(const side of [-1,1])for(let i=0;i<9;i++){
    const u=300+side*(12+i%3*6)+(i%2)*1.5,v=1361+Math.floor(i/3)*6
    event('ped'+i%6,u,v,i*1.17)
    event('ped'+(i+2)%6,u+1.22,v+.65,1.99)
  }
  const nose=limits(1070)
  quad([...xy([nose[0],1070]),0],[...xy([nose[1],1070]),0],pos(nose[1],1070),pos(nose[0],1070),concrete)
  // Graphic field stripes on IMP 19. No painted sports markings assumed.
  for(const v of [1177,1245,1313])quad(pos(265,v,.007),pos(265,v+.5,.007),pos(338,v+.5,.007),pos(338,v,.007),[.48,.655,.356])
  for(const s of [-1,1])for(let k=0;k<19;k++){
    if(k===10||s>0&&k===12)continue
    const v=1149+k*13.5
    const [a,b]=limits(v)
    const u=s<0?a+(k===0?17:15):b-15
    place('tree'+(k%3),...xy([u,v]),.88+.13*Math.sin(v),k,elevation(u,v))
    if(k%3!==0)place('ped'+k%6,...xy([s<0?a+5:b-9,v+3]),1,k%2?0:3.14,elevation(u,v+3))
    for(let j=0;j<4;j++){
      const x=u-s*(2+j%2),y=v+j*2
      place('verge',...xy([x,y]),.74,j,elevation(x,y))
    }
  }
  cap([[233,1431],[359,1431],[352,1486],[248,1486]].map(xy),.028,paving,5)
  batches.push({vertices:finish(),overCut:true,cover:true})
}
