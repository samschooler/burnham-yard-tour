// The August IMP p.9 legend colors the *district* purple. Broncos SAP
// meeting slides 9, 10 and 11 label the east parcel "SURFACE PARKING"
// even at full buildout. The garage on slide 11 is WEST of Osage.
// IMP p.19 shows grey paving. P.65 distinguishes horizontal work from
// vertical development and gives no construction date for this lot.
import {xy,scale} from './plan.mjs'

const pavement=[.455,.469,.473],sidewalk=[.769,.75,.697],verge=[.495,.58,.3]
const turf=[.54,.624,.335],curb=[.776,.766,.705],soil=[.362,.311,.227]
const line=[.98,.969,.91]

// IMP p.50 at 18000 px, crop (7040,7845), first island x≈174, pitch
// ≈80 px. End rows y≈172,578,626,900. Additional trees read against
// those rows on pp.9/19. Trim the margins to the roads in sixth.mjs.
const column=i=>764.7+26.75*i
const east=v=>929+.512*(v-1838)

export function bakerLot({cap,place,quad}){
  const surface=(points,z,color,mat=0)=>cap(points.map(xy),z,color,mat)
  // The open band on Osage is separate from the paved field. Carry the
  // central aisle through the double row of islands, preserving both gaps.
  surface([[711,1838],[746,1838],[746,2105],[733,2105],[734,1933],[726,1888]],.019,verge,8)
  surface([[746,1838],[east(1838),1838],[east(2090),2090],[1061,2105],[746,2105]],.021,pavement)
  surface([[733,1995.5],[1009,1995.5],[1014,2006],[733,2006]],.024,[.415,.433,.44])
  for(const [a,b] of [[1838,1995.5],[2006,2105]]){
    const end=Math.min(b,2090)
    surface([[east(a)-9,a],[east(a),a],[east(end),end],...(end===b?[]:[[1061,b]]),
      [east(end)-9,b]],.029,verge,8)
    for(let v=a+6;v<b-3;v+=11)tree(east(Math.min(v,2090))-4.5,v,.029)
    for(let v=a+6;v<b-3;v+=12)tree(740,v,.019)
  }

  // Illustrative perpendicular striping within the p.50 paired rows.
  // Individual spaces and designations aren't resolved in the plan.
  // Use one flat quad per 10 cm stroke, sharing dividers across the spine.
  function paint(left,top,right,bottom){
    const point=(u,v)=>[...xy([u,v]),.032]
    quad(point(left,top),point(left,bottom),point(right,bottom),point(right,top),line)
  }
  function stripe(u,a,b){
    const half=.05/scale,depth=5.4/scale
    const span=(b-a)*scale-.17
    const n=Math.min(Math.round(span/2.7),Math.floor(span/2.45))
    if(n<1)return
    const step=Math.min(span/n,2.9)/scale
    const start=(a+b-n*step)/2
    paint(u-half,start,u+half,start+n*step)
    for(let i=0;i<=n;i++){
      const v=start+i*step
      paint(u-depth,v-half,u+depth,v+half)
    }
  }
  function bay(u,a,b,trees=[]){
    surface([[u-8,a],[u+8,a],[u+8,b],[u-8,b]],.026,[.487,.499,.502])
    const h=4.2
    let start=a
    for(const v of trees){
      if(v<=a||v>=b)continue
      stripe(u,start,v-h/2)
      island(u,v,3.8,h,true)
      start=v+h/2
    }
    stripe(u,start,b)
  }

  function tree(u,v,z){
    const seed=Math.round(u*7+v*13)
    place('tree'+seed%3,...xy([u,v]),.82+(seed%7)*.022,seed%23,z)
  }

  // Plan UV runs clockwise here. The outward normal points to the left
  // of the corresponding edge after conversion to scene metres.
  function planter(edge,inside,color){
    for(let i=0;i<edge.length;i++){
      const p=edge[i],q=edge[(i+1)%edge.length]
      const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy)
      quad([...p,.021],[...p,.156],[...q,.156],[...q,.021],sidewalk,0,[-dy/len,dx/len,0])
    }
    cap(edge,.156,curb)
    cap(inside,.16,color,8)
  }
  function island(u,v,w,h,small=false){
    const rim=inset=>{
      const a=w/2-inset,b=h/2-inset,r=Math.min(a,b,1.35)
      const points=[]
      for(let j=0;j<4;j++){
        const x=j===0||j===3?a-r:r-a,y=j<2?b-r:r-b
        for(let k=0;k<=2;k++){
          const t=(j*2+k)*Math.PI/4
          points.push(xy([u+x+r*Math.cos(t),v+y+r*Math.sin(t)]))
        }
      }
      return points
    }
    planter(rim(0),rim(.32),small?soil:turf)
    tree(u,v,.16)
  }

  // The diagonal ends are stepped in the plan. P.9 shows pairs of
  // crowns on the long islands and single trees on the truncated ends.
  function tip(u,v,short){
    const rim=d=>(short?
      [[-8+d,-17+d],[-6-d,-17+d],[4-d,1-d],[3-d,2.5-d],[-7+d,2.5-d],[-8+d,1-d]]:
      [[-8+d,-13+d],[-6-d,-13+d],[8-d,12-d],[8-d,14-d],[d,14-d],[d,2-d],[-8+d,2-d]]
    ).map(([x,y])=>xy([u+x,v+y]))
    planter(rim(0),rim(.32),turf)
    if(short)tree(u,v-2,.16)
    else{
      tree(u-4,v-4,.16)
      tree(u+3.5,v+9,.16)
    }
  }

  for(let i=0;i<11;i++){
    const u=column(i)
    if(i<6){
      island(u,1857,16,5)
      bay(u,1860,1990.5,[1875,1893,1933,1950])
    }else if(i<8){
      const v=i===6?1885:1938
      tip(u,v,false)
      bay(u,v+14,1990.5)
    }
    if(i<8)island(u,1993,16,5)
    if(i===8)tip(u,1993,true)
    if(i<10){
      if(i===9)tip(u,2042,false)
      else island(u,2008.5,16,5)
      bay(u,i===9?2056:2011,2096,[2035,2053,2083])
      island(u,2100.5,16,8)
    }
    if(i===10)tip(u,2102,true)
  }
}
