import {mesh} from './streetlife.mjs'
import {mile,xy,scale} from './plan.mjs'
import {clearTrail} from './trail.mjs'
// SAP p.110 Osage extension toward 9th. Trace the indicative street
// east of the RTD alignment. Road widths, the bend and sidewalks inferred.
// P.88 shared-street treatment via Turntable Green, using IMP p.15 paths.
export const stationStreet=[[739,786],[739,870],[743,895],[756,939],[783,1039]]
export function localRoutes({strip,batches}){
  // SAP p.81, illustrative pedestrian lights and resting places on the
  // planted edge. Avoid intersection approaches and the station platform.
  const {rod,block,finish}=mesh()
  const steel=[.23,.245,.229],wood=[.574,.382,.232]
  for(let v=88,i=0;v<1750;v+=32,i++){
    if(!clearTrail(v)||v>820&&v<1000||Math.abs(v-1639)<24)continue
    const j=mile.findIndex(([,b])=>b>v)
    const [a,b]=mile[j-1],[c,d]=mile[j]
    const t=(c-a)/(d-b),h=Math.hypot(1,t)
    const [x,y]=xy([a+t*(v-b),v])
    const frame=([r,q,z])=>[x+(r-t*q)/h,y+(q+t*r)/h,z]
    rod(frame([4.7,0,0]),frame([4.7,0,4.19]),.066,steel)
    block(4.22,0,4.16,1.08,.21,.09,steel,.014,frame)
    block(3.94,0,4.115,.47,.17,.045,[1,.855,.615],.01,frame)
    if(i%5===0){
      for(const k of [1.2,2.7])block(4.19,k,.04,.51,.16,.42,steel,.008,frame)
      for(let k=0;k<5;k++)block(3.95+.119*k,1.95,.46,.11,2,.06,wood,.01,frame)
    }
  }
  batches.push({vertices:finish()})
  const road=[.36,.38,.39],walk=[.721,.702,.654]
  strip(stationStreet,14,walk,.029)
  strip(stationStreet,7.2,road,.043)
  for(const v of [786,1039])strip([[v===786?739:783,v===786?786:1025],[v===786?739:783,v===786?802:1039]],7.2,road,.057)
  // Turntable Green stays free of pavement through the center.
  const loop=Array.from({length:73},(_,i)=>[649+54*Math.sin(i*Math.PI/36),1506-54*Math.cos(i*Math.PI/36)])
  for(const path of [loop,[[657,1392],[657,1421],[650,1452]],[[649,1560],[649,1639]],[[562,1506],[595,1506]]]){
    strip(path,10.2,[.826,.783,.721],.047,5)
    strip(path,5.78,[.61,.557,.512],.05,5)
  }
}
