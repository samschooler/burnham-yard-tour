export function controls(canvas,camera,renderer,{refresh,select,reset,flight=false,wheelTarget=canvas}) {
  const keys=new Set(), pointers=new Map()
  const distance=()=>{
    const [a,b]=pointers.values()
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointerdown=e=>{
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button===2||e.shiftKey,travel:0})
    if (pointers.size>1) for (const p of pointers.values()) p.travel=Infinity
  }
  canvas.onpointermove=e=>{
    const p=pointers.get(e.pointerId)
    if (!p) return
    const dx=e.clientX-p.x,dy=e.clientY-p.y, pinch=pointers.size===2 && camera.mode==='orbit'
    const before=pinch && distance()
    p.x=e.clientX
    p.y=e.clientY
    p.travel+=Math.hypot(dx,dy)
    if (pinch) camera.zoom(Math.max(1,before)/Math.max(1,distance()))
    else if (p.pan && camera.mode==='orbit') {
      const scale=camera.distance/canvas.clientHeight
      camera.move(-dx*scale,dy*scale)
    } else camera.turn(dx*.006,-dy*.006)
    refresh()
  }
  canvas.onpointerup=e=>{
    const p=pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if (p && !p.pan && p.travel<6) select(renderer.pick(camera,e.clientX,e.clientY))
  }
  canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
  // Capture over the scene and its source links without intercepting clicks
  // or scrolling in the sibling dialogs and other controls.
  wheelTarget.addEventListener('wheel',e=>{
    if (camera.mode!=='orbit' || e.ctrlKey) return
    e.preventDefault()
    camera.zoom(Math.exp(Math.sign(e.deltaY)*.14))
    refresh()
  },{passive:false,capture:true})

  function move(dt) {
    const direction=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    const flying=camera.mode==='fly'
    const speed=(flying?14:camera.mode==='walk'?2.4:camera.distance*.45)*dt*(keys.has('q')||(!flying&&keys.has('shift'))?3:1)
    camera.move(direction('d','a')*speed,direction('w','s')*speed)
    if(flight) camera.vertical(dt,direction(' ','shift'))
    camera.turn(direction('arrowright','arrowleft')*dt*1.35,direction('arrowup','arrowdown')*dt)
    if (camera.mode==='orbit') camera.zoom(Math.exp(direction('-','+')*dt*1.6))
    refresh()
  }
  let frame,previous,lastSpace=-Infinity
  function tick(time) {
    if (!keys.size && !(flight && camera.mode==='walk' && (camera.velocity || camera.jumpHeight))) {frame=null;return}
    move(Math.min(.06,Math.max(0,(time-previous)/1000)))
    previous=time
    frame=requestAnimationFrame(tick)
  }
  function start(key) {
    if(flight&&key===' '){
      const now=performance.now()
      if(now-lastSpace<360){
        if(!camera.flight())camera.walk()
        lastSpace=-Infinity
      } else {
        lastSpace=now
        if(camera.mode==='walk'&&!camera.jumpHeight) camera.velocity=5.2
      }
    }
    keys.add(key)
    if (!frame) {
      previous=performance.now()
      move(.05)
      frame=requestAnimationFrame(tick)
    }
  }
  const code=e=>e.key==='=' ? '+' : e.key.toLowerCase()
  canvas.onkeydown=e=>{
    if (e.ctrlKey || e.altKey || e.metaKey) return
    const key=code(e)
    if (key==='home') {e.preventDefault();reset();return}
    if (!(flight&&[' ','q'].includes(key)) && !['w','a','s','d','+','-','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(key)) return
    if (key!=='shift') e.preventDefault()
    if (!e.repeat) start(key)
  }
  canvas.onkeyup=e=>keys.delete(code(e))
  canvas.onblur=()=>keys.clear()
  window.addEventListener('blur',()=>{keys.clear();pointers.clear()})
  for (const btn of document.querySelectorAll('[data-move]')) {
    const key=btn.dataset.move
    btn.onpointerdown=e=>{
      e.preventDefault()
      btn.setPointerCapture(e.pointerId)
      start(key)
    }
    btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=()=>keys.delete(key)
    btn.onclick=e=>{
      if (!e.detail) {keys.add(key);move(.24);keys.delete(key)}
    }
  }
}
