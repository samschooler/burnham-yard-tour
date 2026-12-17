// West lawn of proposed shop reuse. The arc follows the green patch on
// IMP 50/52. All seating, slat dimensions and screen pose are inferred.
import {shopUV,length} from './shop.mjs'
import {xy} from './plan.mjs'
import {mesh} from './streetlife.mjs'
import {person} from './people.mjs'
const rust=[.57,.28,.135],edge=[.38,.215,.123],iron=[.15,.145,.142],limestone=[.83,.79,.72],lamp=[1,.84,.55]
export function venue({batches,place,quad}){
  const {rod,block,quad:face,finish}=mesh()
  const [x,y]=xy(shopUV(0,length/2))
  const arc=(t,r,h)=>[x-r*Math.cos(t),y+1.61*r*Math.sin(t),h]
  const frame=t=>([a,b,c])=>arc(t+b/48,30+a,c)
  for(let j=-18;j<18;j++){
    const a=j*.077,b=a+.077
    for(const [l,r,h,col,mat] of [[4,27,.062,[.45,.55,.255],8],[27,33,.066,limestone,5]])
      quad(arc(a,l,h),arc(b,l,h),arc(b,r,h),arc(a,r,h),col,mat)
    const f=frame(a)
    block(0,0,.03,.43,.5,4.99,rust,.01,f)
    block(.02,0,.04,.49,.61,.28,edge,.01,f)
    for(const k of [-1,1])block(k*.255,0,.27,.03,.27,1.19,lamp,.004,f)
    for(const z of [4.5,5.02])block(0,1.85,z,.59,3.77,.068,edge,.009,f)
    block(0,1.85,4.56,.4,3.77,.48,rust,.016,f)
    rod(f([-.23,0,4.52]),f([-.23,3.74,4.52]),.03,lamp,5,3)
    for(let k=0;k<6;k++){
      const g=frame(a+k*.077/6)
      block(0,0,5,.113,.125,.4,rust,.012,g)
      block(0,0,5.04,6.2,.111,.312,rust,.012,g)
      block(0,0,5.32,6.21,.19,.048,edge,.005,g)
      for(let l=0;l<12;l++){
        const s=l*.47-2.6,h=5.39+.085*Math.sin(l+3*k)
        face(g([s,-.26,h]),g([s+.17,0,h-.14]),g([s,.27,h+.12]),g([s-.24,.07,h]),[.39,.455+.08*Math.sin(l),.16],4,true)
      }
    }
    for(let k=0;k<3;k++){
      for(let l=0;l<17;l++){
        const v=l*.293,c=(l+k)*2.13
        const leaf=(u,h)=>f([.33*Math.cos(c)+u,.36*Math.sin(c),v+h])
        face(leaf(-.11,0),leaf(0,-.12),leaf(.12,.01),leaf(0,.19),[.37,.52,.12],4,true)
      }
    }
  }
  // Three low terraces and a gathering area against the shop.
  for(let i=0;i<4;i++){
    const r=12+i*4.38
    for(let j=-12;j<12;j++){
      if(j===0||j===-1)continue
      const a=j*.087,b=a+.087
      face(arc(a,r,.065),arc(a,r,.49),arc(b,r,.49),arc(b,r,.065),limestone,0,true)
      face(arc(a,r,.49),arc(a,r+.49,.49),arc(b,r+.49,.49),arc(b,r,.49),limestone,0,true)
      face(arc(a,r+.49,.065),arc(b,r+.49,.065),arc(b,r+.49,.49),arc(a,r+.49,.49),limestone,0,true)
      if(j%4===0){
        const [u,v]=arc(a,r+.23,0)
        block(u,v,.49,.25,.25,.035,iron)
        block(u,v,.83,.25,.25,.035,iron)
        for(const d of [-1,1])for(const e of [-1,1])block(u+d*.109,v+e*.109,.52,.021,.021,.32,iron)
        rod([u,v,.52],[u,v,.823],.113,lamp,6,3)
      }
      if((j+2*i)%5!==0)for(const k of [.29,.73]){
        const [u,v]=arc(a+k*.087,r+.16,0)
        place('sit'+Math.abs(i*3+j+(k>.5?1:0))%7,u,v,.99,-Math.atan2(x-u,y-v),.056)
      }
    }
  }
  // Projecting canopy and brackets bridge the small change of bearing
  // between the screen and the registered west wall.
  for(const d of [-6,0,6])for(const z of [5.15,12.3])
    block(x-.07,y+d,z,.95,.14,.23,iron)
  block(x-.69,y,4.53,.59,14.95,8.6,iron)
  // Local-only, cropped screen quadrilateral. Same fixed 3D screen from all sides.
  quad([x-1,y-7.2,4.8],[x-1,y+7.2,4.8],[x-1,y+7.2,12.83],[x-1,y-7.2,12.83],lamp,9,[-1,0,0])
  for(let i=-18;i<=18;i++){
    block(x-1.81,y+i*.82,4.23,4.38,.072,.157,iron)
    rod([x-3.9,y+i*.82,4.28],[x-.24,y+i*.82,4.79],.021,iron)
  }
  for(const d of [-1,1])block(x-2,y+d*14.78,4.2,4,.12,.22,iron)
  block(x-3.96,y,4.17,.1,29.65,.22,iron)
  for(let i=0;i<23;i++)place('ped'+i%6,x-2.4-Math.cos(i)*1.24,y+(i-11)*2.44,1,i,.05)
  batches.push({vertices:finish()})
  const assets={}
  for(let i=0;i<7;i++){
    assets['sit'+i]=person(i+28,true)
    if(i<6)assets['ped'+i]=person(i+5)
  }
  return assets
}
