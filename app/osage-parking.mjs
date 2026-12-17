// Presentation pp. 9–11. Paving remains visible in the two earlier options.
// The long mass in IMP pp. 9/19 suggests horizontal layers. Interpret
// them as open levels. No vehicle access, capacity or layout is known.
import {xy,scale} from './plan.mjs'
import {paintStalls} from './stalls.mjs'
import {mesh} from './streetlife.mjs'
export const osageFootprint=[[618,1985],[681,1985],[681,2225],[618,2225]]
export function parkingStructure({batches,cap,place,quad,phase}){
  const {block,finish}=mesh()
  const [x,y]=xy([649.5,2105]),w=63*scale,d=240*scale
  const slab=[.735,.703,.65],edge=[.863,.827,.753],reveal=[.338,.327,.325]
  const record=cap(osageFootprint.map(xy),.056,[.44,.427,.4],0,true)
  record.name='Osage · Structured parking'
  record.height=13.74
  record.stages=4
  phase(3)
  paintStalls(quad,osageFootprint,.056)
  phase(4)
  paintStalls(quad,osageFootprint,4*3.42)
  phase(7)
  for(let i=0;i<4;i++){
    const z=(i+1)*3.42
    block(x,y,z-.31,w,d,.31,slab,.028)
    for(const s of [-1,1]){
      block(x+s*(w/2-.02),y,z-.72,.245,d,.81,edge,.018)
      block(x,y+s*(d/2-.02),z-.72,w-.33,.245,.81,edge,.018)
      if(i===3)continue
      for(const h of [.24,.56,.88]){
        block(x+s*(w/2-.19),y,z+h,.078,d-.23,.065,reveal)
        block(x,y+s*(d/2-.19),z+h,w-.5,.078,.065,reveal)
      }
    }
  }
  for(let i=0;i<=5;i++)for(let j=0;j<=21;j++){
    const u=x+(i/5-.5)*(w-1.45),v=y+(j/21-.5)*(d-1.45)
    block(u,v,0,.61,.61,13.26,i===0||i===5?slab:reveal,.035)
  }
  for(let v=1990;v<2224;v+=13)if(Math.abs(v-2113)>11)
    place('tree'+v%3,...xy([686,v]),.851,v,.015)
  batches.push({stages:4,vertices:finish()})
}
