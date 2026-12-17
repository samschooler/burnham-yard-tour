// IMP 15, 37 and 50, schematic west paving. No stall count, parking use
// or access restrictions can be read from these shapes.
import {xy} from './plan.mjs'
export const frontage=[[50,1235],[48,920],[48,618],[93,615],[147,604],[210,582],[279,552],[329,536],[399,529],[442,530]]
export function westSide({strip,cap,place}){
  const asphalt=[.374,.394,.403],paving=[.553,.555,.537],green=[.483,.591,.284]
  strip(frontage,32*.3048,[.747,.717,.66],.025)
  strip(frontage,25*.3048,asphalt,.037,0,3.5*.3048)
  // p.50 shape samples in paper coordinates. Green medians divide the
  // paved areas on either side of the transverse access around v910.
  const patch=(ring,h,color,mat=0)=>cap(ring.map(xy),h,color,mat)
  patch([[63,656],[74,655],[147,625],[129,666],[102,751],[90,813],[78,864],[70,872],[48,872],[48,861],[63,860]],.027,paving)
  patch([[85,665],[116,655],[90,732],[85,737]],.032,green,8)
  patch([[50,900],[102,900],[102,919],[71,919],[71,941],[84,946],[94,1044],[123,1141],[165,1192],[51,1189]],.027,paving)
  patch([[73,952],[78,954],[91,1087],[83,1085],[74,1064]],.031,green,8)
  patch([[74,1101],[98,1112],[103,1123],[74,1111]],.031,green,8)
  patch([[74,1146],[97,1155],[105,1175],[74,1168]],.031,green,8)
  for(const [a,b] of [
    [[49,750],[93,750]],[[49,864],[71,864]],[[49,909],[107,909]],[[59,647],[145,619]]
  ])strip([a,b],6.3,paving,.03)
  // Plaza-side tree line follows the outside of the bowl.
  for(const [i,[u,v]] of [[135,648],[124,682],[113,717],[102,753],[96,800],[92,831],[90,869],[94,940],[98,977],[104,1020],[110,1055],[122,1099],[149,1150],[163,1185]].entries()){
    place('tree'+i%3,...xy([u,v]),.89,i,.032)
  }
}
