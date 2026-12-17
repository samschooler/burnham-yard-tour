// August presentation pp. 9–11 shows uses, not stall geometry. Fit an
// illustrative grid of perpendicular spaces with shared circulation aisles.
// All dimensions here are display assumptions in metres. Never count spaces
// as a projection of capacity, accessibility or vehicle access.
import {xy} from './plan.mjs'
import {bounds} from './geometry.mjs'

const pitch=2.74,depth=5.48,aisle=7.1,moduleWidth=2*depth+aisle
const ink=[.967,.95,.872],line=.12

// Compute the intervals inside the ring over the entire width of the
// aisle + bay. Sample at every vertex event as well as both strip edges.
function spans(ring,left,right){
  const xs=[left,right]
  for(const [x] of ring)if(x>left&&x<right)xs.push(x)
  let spans=[[-Infinity,Infinity]]
  for(const u of xs)for(const x of [u-1e-6,u+1e-6]){
    const ys=[]
    for(let i=0;i<ring.length;i++){
      const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length]
      if((a>x)!==(c>x))ys.push(b+(x-a)*(d-b)/(c-a))
    }
    ys.sort((a,b)=>a-b)
    const overlap=[]
    for(const [lo,hi] of spans)for(let j=1;j<ys.length;j+=2){
      const l=Math.max(lo,ys[j-1]),h=Math.min(hi,ys[j])
      if(h-l>=pitch)overlap.push([l,h])
    }
    spans=overlap
  }
  return spans
}
export function parkingRows(outline,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle)
  const ring=outline.map(xy).map(([x,y])=>[x*c-y*s,x*s+y*c])
  const {left,right,top,bottom}=bounds(ring)
  const n=Math.floor((right-left-2.8)/moduleWidth)
  const center=(right+left)/2
  const rows=[]
  for(let i=0;i<n;i++){
    const axis=center+(i-(n-1)/2)*moduleWidth
    for(const sign of [-1,1]){
      const front=axis+sign*aisle/2,back=front+sign*(depth-.08)
      const other=axis-sign*aisle/2
      for(const [a,b] of spans(ring,Math.min(other,back)-1.25,Math.max(other,back)+1.25)){
        // Cross aisles at the ends, and a break within long rows.
        const margin=b-a>31?6.4:2
        const first=Math.ceil((a+margin-bottom)/pitch)
        const last=Math.floor((b-margin-bottom)/pitch)
        const gap=b-a>65?3:0
        const mid=Math.floor(((top-bottom)/pitch-gap)/2)
        for(const [start,end] of gap?[[first,Math.min(last,mid)],[Math.max(first,mid+gap),last]]:[[first,last]]){
          if(end-start>=2)rows.push({front,back,start:bottom+start*pitch,end:bottom+end*pitch,count:end-start})
        }
      }
    }
  }
  return rows
}
export function paintStalls(quad,outline,z,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle)
  const at=(x,y)=>[x*c+y*s,y*c-x*s,z+.008]
  const paint=(x0,x1,y0,y1)=>quad(at(x0,y0),at(x1,y0),at(x1,y1),at(x0,y1),ink)
  for(const {front,back,start,end,count} of parkingRows(outline,angle)){
    paint(back-line/2,back+line/2,start-line/2,end+line/2)
    for(let k=0;k<=count;k++){
      const y=start+pitch*k
      paint(Math.min(front,back),Math.max(front,back),y-line/2,y+line/2)
    }
  }
}
