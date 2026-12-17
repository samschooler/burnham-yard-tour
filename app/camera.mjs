import {occupied, radians} from './geometry.mjs'

export const clamp = (x,min,max) => Math.max(min,Math.min(max,x))
export const focal = 1/Math.tan(30*radians)

// Disks at successive endpoints cover a 30 cm radius along the entire
// segment, including the worst case halfway between samples.
const step=.2
const clearance=Math.hypot(.30,step/2)

// First wall at eye level along a horizontal ray. Test full edges so even a
// narrow obstruction counts, including along the inside of a courtyard.
function sightline(edges,x,y,angle) {
  const dx=Math.sin(angle),dy=Math.cos(angle)
  let distance=Infinity,subject
  for(const e of edges) {
    const det=dx*e.v-dy*e.u
    if(Math.abs(det)<1e-10) continue
    const a=e.x-x,b=e.y-y
    const t=(a*dy-b*dx)/det
    if(t<0 || t>1) continue
    const d=(a*e.v-b*e.u)/det
    if(d>0 && d<distance) {distance=d;subject=e.record}
  }
  return {distance,subject}
}

function walkView({records,extent},cx,cy,yaw) {
  const nearby=records.filter(r=>r.height && r.box.left<=cx+200 && r.box.right>=cx-200 &&
    r.box.bottom<=cy+200 && r.box.top>=cy-200)
  const edges=[]
  for(const record of nearby) {
    if(record.height<=1.65) continue
    for(const rings of record.parts) for(const ring of rings) for(let i=1;i<ring.length;i++) {
      const [x,y]=ring[i-1]
      edges.push({x,y,u:ring[i][0]-x,v:ring[i][1]-y,record})
    }
  }
  if(!edges.length) return
  let best
  const turn=Math.PI/12
  for(let r=0;r<=60;r+=6) for(let k=0;k<(r?12:1);k++) {
    const x=cx+r*Math.sin(yaw+k*turn*2),y=cy+r*Math.cos(yaw+k*turn*2)
    if(x<extent.left || x>extent.right || y<extent.bottom || y>extent.top ||
       occupied(nearby,x,y,4)) continue
    const rays=Array.from({length:24},(_,i)=>sightline(edges,x,y,yaw+i*turn))
    for(let i=0;i<24;i++) {
      const {distance:d,subject}=rays[i]
      if(d<20 || d>140) continue
      // Favor several visible roofs, some open sky, and a short relocation.
      const sides=[-2,-1,1,2].map(j=>rays[(i+j+24)%24])
      if(sides.some(ray=>ray.distance<15)) continue
      const others=new Set(sides.filter(ray=>ray.distance<=140).map(ray=>ray.subject))
      others.delete(subject)
      const angle=yaw+i*turn
      const score=12*Math.min(2,others.size)+4*Math.cos(angle-yaw)-r*.55-
        Math.abs(d-52)*.18-Math.abs(subject.height/d-.24)*24
      if(!best || score>best.score) best={score,target:[x,y],yaw:angle,
        pitch:clamp(Math.atan2(subject.height*.38-1.65,d),-.06,.16)}
    }
  }
  return best
}

export class Camera {
  constructor(scene) {
    this.scene = scene
    this.reset()
  }

  reset(aspect=1) {
    this.mode = 'orbit'
    this.jumpHeight=0
    this.velocity=0
    this.yaw = 0
    this.pitch = -55*radians
    this.target = [...this.scene.extent.center]
    const {left,right,bottom,top} = this.scene.extent
    this.distance = Math.max((right-left)/aspect, top-bottom)*1.12
    this.limit = Math.max(this.distance*2, this.scene.extent.radius*6)
  }

  pose() {
    const s=Math.sin(this.yaw), c=Math.cos(this.yaw)
    const sp=Math.sin(this.pitch), cp=Math.cos(this.pitch)
    const forward=[s*cp,c*cp,sp], right=[c,-s,0], up=[-s*sp,-c*sp,cp]
    const eye = this.mode==='fly' ? [...this.target,this.altitude] :
      this.mode==='walk' ? [...this.target,this.ground()+1.65+this.jumpHeight] :
      forward.map((f,i)=>(this.target[i]??0)-this.distance*f)
    return {forward, right, up, eye}
  }

  turn(dx,dy) {
    this.yaw += dx
    this.pitch = this.mode!=='orbit' ? clamp(this.pitch+dy,-1.4,1.4)
      : clamp(this.pitch+dy,-1.57,-.12)
  }

  zoom(factor) {
    this.distance=clamp(this.distance*factor,6,this.limit)
  }

  focus(record, aspect=1) {
    this.mode='orbit'
    this.target=[...record.box.center]
    this.pitch=-.74
    this.distance=Math.max(30,record.box.radius*2.8,record.height*3)/Math.min(1,aspect)
    this.limit=Math.max(this.limit,this.distance*1.5)
  }

  ground() {
    return this.scene.grade?.(...this.target,this.floor)??0
  }

  flight() {
    if(this.mode==='fly'){
      if(occupied(this.scene.records,...this.target,.4))return false
      this.mode='walk'
    } else {
      const {eye}=this.pose()
      this.target=eye.slice(0,2)
      this.mode='fly'
      this.altitude=Math.max(this.ground()+3.5,eye[2])
    }
    this.velocity=this.jumpHeight=0
    return true
  }

  vertical(dt,direction) {
    if(this.mode==='fly') this.altitude=clamp(this.altitude+direction*dt*11,this.ground()+1.65,900)
    if(this.mode==='walk' && (this.jumpHeight||this.velocity)){
      this.velocity-=9.81*dt
      this.jumpHeight=Math.max(0,this.jumpHeight+this.velocity*dt)
      if(!this.jumpHeight)this.velocity=0
    }
  }

  orbit() {
    if (this.mode==='orbit') return
    this.mode='orbit'
    this.distance=100
    this.pitch=-.8
  }

  walk(record) {
    if (this.mode==='walk') return true
    const {records,extent} = this.scene
    const [cx,cy]=record?.box.center ?? this.target
    // Try a clear approach to an actual outer edge. Never assign a street
    // or entrance to this viewpoint. If no side is clear, search nearby.
    if (record) {
      // Include a flat foundation in the approach test only. It remains
      // walkable, and its actual geometry and recorded height stay unchanged.
      const flat=!record.height
      const footprint=flat ? [{...record,height:1}] : [record]
      const edges=record.parts.flatMap(([ring])=>ring.slice(1).map(([x,y],i)=>{
        const [a,b]=ring[i]
        return {x:(x+a)/2,y:(y+b)/2,dx:x-a,dy:y-b,len:Math.hypot(x-a,y-b)}
      })).filter(e=>e.len).sort((a,b)=>b.len-a.len)
      const distances=flat ? [8,2,22] : [Math.max(42, Math.min(85,record.box.radius*1.9)),36,22,8,2]
      for (const d of distances) for (const e of edges) for (const sign of [1,-1]) {
        const dx=sign*e.dy/e.len, dy=-sign*e.dx/e.len
        const x=e.x+dx*d, y=e.y+dy*d
        if (occupied(records,x,y,clearance) || occupied(footprint,x,y,clearance)) continue
        // Aim inside the cap, away from the numerically ambiguous edge.
        const inset=flat ? [2,.5,.1,.02].find(t=>occupied(footprint,e.x-dx*t,e.y-dy*t)) : 0
        if (inset===undefined || occupied(footprint,e.x+dx*.01,e.y+dy*.01)) continue
        let clear=true
        for (let t=flat ? -inset : .1;t<d;t+=.5) {
          if (occupied(records,e.x+dx*t,e.y+dy*t,flat ? .26 : 0)) {clear=false;break}
        }
        if (clear) {
          this.target=[x,y]
          this.yaw=Math.atan2(-dx,-dy)
          this.pitch=clamp(Math.atan2(record.height*.4-1.65,d+inset),-1.4,.65)
          this.mode='walk'
          return true
        }
      }
      if (flat) return false
    } else {
      const view=walkView(this.scene,cx,cy,this.yaw)
      if(view) {
        this.target=view.target
        this.yaw=view.yaw
        this.pitch=view.pitch
        this.mode='walk'
        return true
      }
    }
    for (let r=0;r<=extent.radius+50;r+=2) for (let i=0;i<24;i++) {
      const angle=this.yaw+i*Math.PI/12
      const x=cx-r*Math.sin(angle), y=cy-r*Math.cos(angle)
      if (!occupied(records,x,y,clearance)) {
        this.target=[x,y]
        this.yaw=angle
        this.pitch=0
        this.mode='walk'
        return true
      }
    }
    return false
  }

  move(side,ahead) {
    const {extent,records}=this.scene, c=Math.cos(this.yaw), s=Math.sin(this.yaw)
    const walking=this.mode==='walk'
    const n=walking ? Math.max(1,Math.ceil(Math.hypot(side,ahead)/step)) : 1
    for (let i=0;i<n;i++) {
      const [x,y]=this.target
      const a=clamp(x+(side*c+ahead*s)/n,extent.left-50,extent.right+50)
      const b=clamp(y+(ahead*c-side*s)/n,extent.bottom-50,extent.top+50)
      const clear=(u,v)=>{
        if(!walking)return true
        if(occupied(records,u,v,clearance))return false
        if(!this.scene.grade)return true
        const current=this.ground()
        const next=this.scene.grade(u,v,current)
        if(Math.abs(next-current)>.35)return false
        this.floor=next
        return true
      }
      if(clear(a,y))this.target[0]=a
      if(clear(this.target[0],b))this.target[1]=b
    }
  }
}

// First intersection along the camera ray. Uses the same triangle buffer as GL.
export function pick(faces,pose,x,y,aspect) {
  const {eye,forward,right,up}=pose
  const [dx,dy,dz]=forward.map((v,i)=>v+(x*aspect*right[i]+y*up[i])/focal)
  let closest=Infinity, index=-1
  for (let i=0;i<faces.length;i+=15) {
    const ax=faces[i], ay=faces[i+1], az=faces[i+2]
    const bx=faces[i+5]-ax, by=faces[i+6]-ay, bz=faces[i+7]-az
    const cx=faces[i+10]-ax, cy=faces[i+11]-ay, cz=faces[i+12]-az
    const px=dy*cz-dz*cy, py=dz*cx-dx*cz, pz=dx*cy-dy*cx
    const det=bx*px+by*py+bz*pz
    if (Math.abs(det)<1e-10) continue
    const tx=eye[0]-ax,ty=eye[1]-ay,tz=eye[2]-az
    const u=(px*tx+py*ty+pz*tz)/det
    if (u<0 || u>1) continue
    const qx=ty*bz-tz*by,qy=tz*bx-tx*bz,qz=tx*by-ty*bx
    const v=(dx*qx+dy*qy+dz*qz)/det
    if (v<0 || u+v>1) continue
    const t=(cx*qx+cy*qy+cz*qz)/det
    if (t>=.08 && t<closest) {closest=t;index=faces[i+4]-1}
  }
  return index
}
