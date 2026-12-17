// Touch interaction for the proposal. The archive keeps its picking controls.
import {clamp,focal} from './camera.mjs'
import {occupied} from './geometry.mjs'

// Ground plane through the orbit pivot, in metres right and forward.
// Limit the lever arm near the horizon so a drag can't fling the map away.
export function groundOffset(camera,x,y,w,h){
  const sx=(2*x-w)/(h*focal),sy=(h-2*y)/(h*focal)
  const pitch=Math.max(.28,-camera.pitch)
  const depth=camera.distance/Math.max(.36,1-sy/Math.tan(pitch))
  return [sx*depth,sy*depth/Math.sin(pitch)]
}

export function pinch(camera,from,to,w,h){
  const [a,b]=groundOffset(camera,from.x,from.y,w,h)
  camera.zoom(Math.max(28,from.span)/Math.max(28,to.span))
  const [x,y]=groundOffset(camera,to.x,to.y,w,h)
  camera.move(a-x,b-y)
}

export function travel(camera,x,y,dt){
  const amount=Math.hypot(x,y)
  if(amount<6)return
  const flying=camera.mode==='fly'
  const speed=flying?clamp(camera.altitude*.48,12,80):4.8
  const k=dt*speed*clamp((amount-6)/48,0,1)/amount
  camera.move(k*x,-k*y*(flying?Math.cos(camera.pitch):1))
  if(flying)camera.altitude=clamp(camera.altitude-k*y*Math.sin(camera.pitch),camera.ground()+2,900)
}

// Bound aerial gestures above occupied roofs. The stadium is a variable-height
// envelope whose selected height can exceed the base collision record.
export function clearRoofs(camera,stadiumHeight){
  if(camera.mode==='walk')return
  const {eye:[x,y,z]}=camera.pose()
  let floor=-Infinity
  for(const r of camera.scene.records){
    const height=r.stadium?stadiumHeight:r.height
    if(height+2>Math.max(z,floor)&&x>=r.box.left&&x<=r.box.right&&y>=r.box.bottom&&y<=r.box.top&&occupied([r],x,y))
      floor=height+2
  }
  if(floor<=z)return
  if(camera.mode==='fly')camera.altitude=floor
  else{
    const horizontal=camera.distance*Math.cos(camera.pitch)
    camera.distance=Math.hypot(horizontal,floor)
    camera.pitch=-Math.atan2(floor,horizontal)
  }
}

export function touchNavigation(scene,canvas,camera,{refresh,stick,tip}){
  const fingers=new Map()
  let drive,frame=0,previous=0,lastTap,suppress=false,mode
  function pair(){
    const [a,b]=fingers.values()
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(a.x-b.x,a.y-b.y)}
  }
  function tick(now){
    frame=0
    if(drive?.drag){
      travel(camera,drive.x-drive.startX,drive.y-drive.startY,clamp((now-previous)/1000,0,.08))
      previous=now
      if(Math.hypot(drive.x-drive.startX,drive.y-drive.startY)>6)queue()
    }
    refresh()
  }
  function queue(){
    if(!frame)frame=requestAnimationFrame(tick)
  }
  function cancel(){
    fingers.clear()
    drive=lastTap=null
    stick.hidden=true
    cancelAnimationFrame(frame)
    frame=0
  }
  function down(e){
    if(e.pointerType!=='touch'){suppress=false;return}
    if(e.target.closest('.citeTip')){suppress=false;lastTap=null;return}
    // Leave actual taps on a citation to the anchor's preview/link handlers.
    if(e.target===canvas){
      e.stopPropagation()
      canvas.focus({preventScroll:true})
    }
    if(!fingers.size){suppress=false;mode=camera.mode}
    tip.hidden=true
    const {clientX:x,clientY:y}=e
    const p={x,y,startX:x,startY:y,pin:e.target!==canvas,time:e.timeStamp}
    fingers.set(e.pointerId,p)
    if(mode!=='orbit'&&!drive&&x<canvas.clientWidth/2)drive=p
    if(fingers.size>1){
      suppress=true
      lastTap=null
      for(const point of fingers.values())point.multi=true
    }
  }
  function move(e){
    const p=fingers.get(e.pointerId)
    if(!p||e.pointerType!=='touch')return
    if(camera.mode!==mode){cancel();return}
    const {clientX:x,clientY:y}=e
    const tx=x-p.startX,ty=y-p.startY,r=Math.hypot(tx,ty)
    if(!p.drag){
      if(!p.multi&&r<6)return
      p.drag=suppress=true
      lastTap=null
      tip.hidden=true
      canvas.focus({preventScroll:true})
      canvas.setPointerCapture(e.pointerId)
      if(p===drive)previous=performance.now()
    }
    const w=canvas.clientWidth,h=canvas.clientHeight
    const before=mode==='orbit'&&fingers.size===2?pair():null
    const dx=x-p.x,dy=y-p.y
    p.x=x;p.y=y
    if(before)pinch(camera,before,pair(),w,h)
    else if(p===drive){
      const scale=Math.min(1,42/Math.max(1,r))
      stick.hidden=false
      stick.style.left=p.startX+'px'
      stick.style.top=p.startY+'px'
      stick.firstElementChild.style.transform='translate('+tx*scale+'px,'+ty*scale+'px)'
    }else if(mode!=='orbit'||!p.multi){
      const rate=clamp(2.7/Math.min(w,h),.004,.008)
      camera.turn(dx*rate,-dy*rate)
    }
    queue()
  }
  function up(e){
    const p=fingers.get(e.pointerId)
    if(!p)return
    fingers.delete(e.pointerId)
    if(p===drive){
      const remaining=(performance.now()-previous)/1000
      if(p.drag&&e.type==='pointerup'&&remaining>0){
        travel(camera,p.x-p.startX,p.y-p.startY,Math.min(.06,remaining))
        queue()
      }
      drive=null
      stick.hidden=true
    }
    if(p.drag||p.multi||p.pin||e.type!=='pointerup'||e.timeStamp-p.time>300){lastTap=null;return}
    if(mode==='orbit'&&lastTap&&e.timeStamp-lastTap.time<350&&Math.hypot(lastTap.x-p.x,lastTap.y-p.y)<32){
      const [x,y]=groundOffset(camera,p.x,p.y,canvas.clientWidth,canvas.clientHeight)
      camera.move(x,y)
      camera.zoom(.52)
      lastTap=null
      queue()
    }else lastTap=p
  }
  scene.addEventListener('pointerdown',down,true)
  scene.addEventListener('pointermove',move,true)
  scene.addEventListener('pointerup',up,true)
  scene.addEventListener('pointercancel',up,true)
  scene.addEventListener('lostpointercapture',e=>{
    if(e.target===canvas)up(e)
  },true)
  scene.addEventListener('click',e=>{
    if(suppress&&e.detail){e.preventDefault();e.stopPropagation()}
  },true)
  window.addEventListener('blur',cancel)
  window.addEventListener('resize',cancel)
  document.addEventListener('visibilitychange',cancel)
  return cancel
}
