// Screen-space links share the WebGL projection. Check sight lines against
// opaque scene triangles rather than covering the canvas with hit targets.
// Keep a sparse XY index and omit paint, translucent windows and small trim.
import {focal} from './camera.mjs'
const cell=x=>Math.floor(x/9)
const key=(x,y)=>x*4096+y
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export function project(point,{eye,forward,right,up},w,h){
  const d=point.map((p,i)=>p-eye[i]),depth=dot(d,forward)
  if(depth<=.45)return
  const k=focal*h/(2*depth)
  return [w/2+k*dot(d,right),h/2-k*dot(d,up),depth]
}
export function visibility(batches){
  const tiles=new Map(),slabs=[]
  for(const {vertices:v,instances,ground,glazing,stadium,december,detailed,stages} of batches){
    if(instances||ground||glazing||december!==undefined)continue
    for(let i=0;i<v.length;i+=36){
      const x=v[i],y=v[i+1],z=v[i+2]
      const ax=v[i+12],ay=v[i+13],az=v[i+14],bx=v[i+24],by=v[i+25],bz=v[i+26]
      if(Math.max(z,az,bz)<.14&&Math.min(z,az,bz)>-.05)continue
      const u=ax-x,m=ay-y,n=az-z,r=bx-x,s=by-y,t=bz-z
      const a=m*t-n*s,b=n*r-u*t,c=u*s-m*r
      if(a*a+b*b+c*c<.038)continue
      const face=[x,y,z,u,m,n,r,s,t,a,b,c,stadium?1:0,detailed,stages]
      const l=cell(Math.min(x,ax,bx)),h=cell(Math.max(x,ax,bx))
      const bottom=cell(Math.min(y,ay,by)),top=cell(Math.max(y,ay,by))
      if((h-l+1)*(top-bottom+1)>220){slabs.push(face);continue}
      for(let j=l;j<=h;j++)for(let k=bottom;k<=top;k++){
        const id=key(j,k)
        if(!tiles.has(id))tiles.set(id,[])
        tiles.get(id).push(face)
      }
    }
  }
  return (eye,target,scale=1,detail=true,stage=4)=>{
    const dx=target[0]-eye[0],dy=target[1]-eye[1],dz=target[2]-eye[2]
    const far=1-.18/Math.hypot(dx,dy,dz)
    function blocked(list){
      if(!list)return false
      for(const f of list){
        if(f[14]&&!(f[14]&stage))continue
        if(f[13]!==undefined&&f[13]!==detail)continue
        const height=f[12]?scale:1
        const x=eye[0]-f[0],y=eye[1]-f[1],z=eye[2]/height-f[2]
        const den=dx*f[9]+dy*f[10]+dz/height*f[11]
        if(Math.abs(den)<1e-8)continue
        const k=-(x*f[9]+y*f[10]+z*f[11])/den
        if(k<=.0001||k>=far)continue
        const a=x+k*dx,b=y+k*dy,c=z+k*dz/height
        // Barycentric coordinates in the dominant projection plane.
        const i=Math.abs(f[9])>Math.abs(f[10])?0:1
        const j=Math.abs(f[9+i])>Math.abs(f[11])?i:2
        const u=j===0?b*f[8]-c*f[7]:j===1?c*f[6]-a*f[8]:a*f[7]-b*f[6]
        const v=j===0?f[4]*c-f[5]*b:j===1?f[5]*a-f[3]*c:f[3]*b-f[4]*a
        const norm=f[j+9]
        if(u/norm>=0&&v/norm>=0&&(u+v)/norm<=1)return true
      }
      return false
    }
    if(blocked(slabs))return false
    // Visit every crossed cell, including shallow diagonals and axis rays.
    const sx=Math.sign(dx),sy=Math.sign(dy)
    let i=cell(eye[0]),j=cell(eye[1])
    const endX=cell(target[0]),endY=cell(target[1])
    while(true){
      if(blocked(tiles.get(key(i,j))))return false
      if(i===endX&&j===endY)return true
      const tx=i===endX?Infinity:((i+(sx>0?1:0))*9-eye[0])/dx
      const ty=j===endY?Infinity:((j+(sy>0?1:0))*9-eye[1])/dy
      if(tx<ty)i+=sx
      else j+=sy
    }
  }
}
