import {published,ept} from './publisher.mjs'
import {offsiteRing} from './offsite.mjs'
import {osageFootprint} from './osage-parking.mjs'
import {plazaWalks} from './concourse.mjs'
import {snapshots,siteStages,lots,northFields,temporaryFields,collisionSet} from './phases.mjs'
import {highlight,linkPassages} from './passages.mjs'
import {annotations} from './citations.mjs'
import {bikeRoute} from './cycleway.mjs'
import {trailLine} from './river-trail.mjs'
import {riverRamps} from './gateway.mjs'
import {channel} from './river.mjs'
import {planToRelief} from './registration.mjs'
import {inventory} from './december.mjs'
import {stationStreet} from './policy.mjs'
import {frontage} from './frontage.mjs'
import {sixthBikeLine} from './sixth-bike.mjs'
import {freeway,osage,service,rampLines} from './sixth.mjs'
import {west8} from './bridge.mjs'
import {occupied} from './geometry.mjs'
import {Camera} from './camera.mjs'
import {touchNavigation,clearRoofs} from './touch.mjs'
import {controls} from './controls.mjs'
import {views,xy,uv,imp,sap,concept,fact,city,zone,sites,stadium,boundary,parkway,mile,turntable} from './plan.mjs'
import {rail,cml,railX} from './mobility.mjs'
import {buildWorld} from './world.mjs'
import {cityRenderer} from './city-render.mjs'
import {context} from './context.mjs'
import {streets} from './streets.mjs'
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas')
const phaseButtons=[...$('phases').querySelectorAll('button')]
const defaultPhase='1'
let phaseValue=defaultPhase,active=-1
linkPassages(document)
function link(target,title,url){
  const a=document.createElement('a')
  a.href=highlight(url,title+' '+(views[active]?.title??''));a.textContent=title+' ↗';a.target='_blank';a.rel='noopener'
  $(target).append(a)
}
inventory($('december'))
for(const [i,title] of ['Phase 1','Phases 2–3','Full buildout'].entries())link('phaseLinks',title,sap+'#page='+(9+i))
link('phaseLinks','IMP · Phasing · p. 65',imp+'#page=65')
$('info').onclick=()=>$('sources').showModal()
$('creditsButton').onclick=()=>$('credits').showModal()
$('settings').onclick=()=>$('options').showModal()
for(const [i,file] of concept.entries())link('gallery',['Turntable Lane','Baker Park market','Mile High Line','Amphitheater at night','Amphitheater on game day'][i],file)
link('gallery','August update',fact)
link('gallery','Broncos gallery · Tryba Architects','https://www.denverbroncos.com/photos/photos-latest-renderings-of-proposed-burnham-yard-mixed-use-district#59b1dbcf-9f13-4afc-974b-1ef66defc043')
function locationPanel(i){
  if(active===i)return
  active=i
  const v=views[i]
  $('region').textContent=$('name').textContent=v.title
  $('note').textContent=i===11&&phaseValue==='1'?'Later phase · The IMP defers the eastern promenade. The early slide differs.':v.note
  if(phaseValue==='1'&&[12,13,22,39].includes(i))$('note').textContent=
    i===39?'Phase 1 shows surface parking on both sides of Osage. The western garage appears at buildout. Stalls are illustrative.':
    i===22?'Slide 9 shows structured parking near the future CoCo stop. Decks and stalls are illustrative.':
    'Phase 1 shows interim surface parking. Stalls and aisles illustrate one possible layout.'
  if(i===9&&phaseValue==='1')$('note').textContent='Future event stop. Slide 9 locates CoCo early. The example platform appears with the later forecourt. No opening date is established.'
  if(i===14&&published)$('note').textContent='OSM footprints, December 2026 extract. Heights use map attributes or observed May–June 2020 USGS lidar where supported. Flat outlines have unknown heights.'
  $('links').replaceChildren()
  if([0,1,2,3,4,5,12,13,15,22,24,32].includes(i))link('links','August · Building forms · p. 9',imp+'#page=9')
  if(v.page)link('links','IMP · p. '+v.page,imp+'#page='+v.page)
  if(v.slide)link('links','Community presentation · p. '+v.slide,sap+'#page='+v.slide)
  if(v.ref)link('links','Tryba · '+v.title,v.ref)
  if(v.city)link('links','City draft · p. '+v.city,city+'#page='+v.city)
  if([16,26,27,29,30].includes(i)){
    for(const p of [13,17,29])if(p!==v.page&&i!==16)link('links','August · p. '+p,imp+'#page='+p)
    for(const p of [86,92,104,105])if(p!==v.city&&!(p===104&&i===16))link('links','December · p. '+p,city+'#page='+p)
  }
  if([6,12,25,37,41].includes(i)){
    for(const p of [15,18,50])if(p!==v.page)link('links','Stadium walks · p. '+p,imp+'#page='+p)
  }
  if([2,9,11,12,13,22,24,38,39,42].includes(i))link('links','IMP · Infrastructure phasing · p. 65',imp+'#page=65')
  if(i===24||i===42){
    for(const p of [13,15,17,19,41,42,50])if(p!==v.page)link('links','August · US 6 · p. '+p,imp+'#page='+p)
    link('links','Denver · Interchange study · p. 94',city+'#page=94')
    link('links','USGS · May–June 2020 · EPT metadata','../data/derived/lidar-3dep-2020/co-drcog-2-2020-ept-burnham-yard.metadata.json')
  }
  if(i===31)link('links','August · East of Burnham · p. 32',imp+'#page=32')
  if([26,27].includes(i)){
    for(const p of [70,94])if(p!==v.city)link('links','December · p. '+p,city+'#page='+p)
    link('links','USGS 3DEP · 2020 · EPT metadata','../data/derived/lidar-3dep-2020/co-drcog-2-2020-ept-burnham-yard.metadata.json')
  }
  if([6,20,21,28,32].includes(i)){
    for(const p of [30,54])if(p!==v.page&&i!==6)link('links','August IMP · p. '+p,imp+'#page='+p)
    if(i===6||i===28||i===32){
      link('links','Broncos · Phase 1 · p. 9',sap+'#page=9')
      link('links','Broncos · Full buildout · p. 11',sap+'#page=11')
      link('links','October · River gateway · p. 104','../research/burnham_yard_small_area_plan_public_review_draft.pdf#page=53')
    }
    for(const p of [61,86,104])if(p!==v.city&&!(p===104&&i===6))link('links','December · p. '+p,city+'#page='+p)
    if(i===28||i===32)link('links','August · Surface bike route · p. 17',imp+'#page=17')
  }
  if([1,2,7,33,34,35].includes(i)){
    for(const [id,label] of [[33,'North doors'],[34,'Crane halls'],[35,'Rooftop view']])if(i!==id){
      const a=document.createElement('a')
      a.href='#'+id;a.textContent='Shop · '+label
      a.onclick=e=>{
        $('sources').close()
        if(location.hash===a.hash){e.preventDefault();window.dispatchEvent(new Event('hashchange'))}
      }
      $('links').append(a)
    }
    const detail=document.createElement('details'),summary=document.createElement('summary'),note=document.createElement('p')
    summary.textContent='1924 core and later additions'
    note.textContent='Historic Denver reports 168 × 436 ft and a 48 ft high eave. The aerial key and paired monitors suggest Denver roofprint group 311372. The city groups parts of the 1924 and 1965 roofs together. The walkthrough follows the narrower proposed footprint. No demolition sequence or current condition verified.'
    detail.append(summary,note);$('links').append(detail)
    for(const [p,label] of [[23,'Dimensions and interior'],[24,'2016 exterior'],[27,'Aerial key'],[33,'Inventory']])
      link('links','Historic Denver · '+label+' · p. '+p,'../research/historic-denver-burnham-yards-research-report-2017.pdf#page='+p)
    link('links','Sasaki · Shop photographs · p. 21','../research/burnhamyard_ldr-pre-app.pdf#page=21')
    for(const p of [25,27,30])if(p!==v.slide)link('links','Broncos · Concept · p. '+p,sap+'#page='+p)
    link('links','Denver · 2022 roofprints','../data/derived/building-outlines-2022/burnham-yard-building-outlines-2022.metadata.json')
    link('links',published?'USGS · 2020 EPT metadata':'USGS 3DEP · 2020 surface','./surface.json')
  }
  if([3,4,37].includes(i)){
    for(const p of [9,18,50])if(v.page!==p)link('links','August · Pedestrian access · p. '+p,imp+'#page='+p)
    if(i!==37)link('links','Walks to stadium','./proposal.html#37')
  }
  if([38,39,40].includes(i)){
    for(const p of [9,10,11])if(v.slide!==p)link('links','August · Phasing · p. '+p,sap+'#page='+p)
    link('links','December · Interim parking · p. 61',city+'#page=61')
    link('links','Market · Baker Park',concept[1])
    link('links','Trail · Baker Park',concept[2])
    for(const k of [38,39,40])if(k!==i)link('links',views[k].title,'./proposal.html#'+k)
  }
  if(i===7)link('links','Tryba · Game day',concept[4])
  if(i===9)link('links','Shared access · p. 88',city+'#page=88')
  if(i===4)link('links','Everyday and game day · pp. 90–91',city+'#page=90')
  if(i===9)link('links','CoCo · Event service · p. 96',city+'#page=96')
  if(i===9)link('links','CDOT · p. 17','../research/cdot-ctio-burnham-yard-transportation-planning-study-final-2024.pdf#page=17')
  if([14,15,16,19].includes(i))link('links','External · atd2019 / Mapillary · W 8th · 3 Aug 2025','https://www.mapillary.com/app/?pKey=4068899649993106')
  if(i===14&&published)link('links','OpenStreetMap · Attribution','https://www.openstreetmap.org/copyright')
  if(i===14&&!published)link('links','Denver · 2022 roofprints','../data/derived/building-outlines-2022/burnham-yard-building-outlines-2022.metadata.json')
  if(i===6)link('links','March massing · p. 13','../research/burnham_yard_imp_1st_submission.pdf#page=13')
  if(i===6)link('links','IMP · South Lawn plan · p. 15',imp+'#page=15')
  if(i===16||i===6||i===20)link('links','IMP · 8th Avenue · p. 13',imp+'#page=13')
  if(i===16||i===6)link('links','IMP · Landbridge section · p. 30',imp+'#page=30')
  if([6,15,16,19,20,21].includes(i))link('links','IMP · Bike network · p. 17',imp+'#page=17')
  if([5,15,17,18,19,23].includes(i))for(const p of [84,86,90,94])if(p!==v.city)link('links','December SAP · p. '+p,city+'#page='+p)
  if([2,4,12,13,21,22,24].includes(i))link('links','December · Street types · p. 88',city+'#page=88')
  if([6,9,22,25].includes(i))link('links','December · 8th and CoCo · p. 104',city+'#page=104')
  if(i===16||i===30)for(const p of [58,64])link('links','Camp Weld · 8th and Vallejo · p. '+p,city+'#page='+p)
  if(i===10)for(const p of [72,78,81,106,107])link('links','December · 13th Avenue · p. '+p,city+'#page='+p)
  if(i===1||i===3)link('links','December · Park and Village Center · p. 61',city+'#page=61')
  if(i===8||i===3||i===36)for(const p of [4,98,110,111])link('links','December · Osage · p. '+p,city+'#page='+p)
  if(i===24)for(const p of [13,15,19])link('links','August IMP · p. '+p,imp+'#page='+p)
  if(i===23)for(const p of [18,19,32])link('links','August IMP · p. '+p,imp+'#page='+p)
  if(i===22||i===9||i===25)for(const p of [9,50,65])link('links','IMP · p. '+p,imp+'#page='+p)
  if(i===21)for(const p of [13,30,32,41,50])link('links','IMP · p. '+p,imp+'#page='+p)
  if([2,9,12,13,22,25,39].includes(i))link('links','Parking · August concept · p. 9',sap+'#page=9')
  if(i===43)for(const p of [10,11])link('links','Parking · August concept · p. '+p,sap+'#page='+p)
  if(i===5)link('links','IMP · Southern trail · p. 53',imp+'#page=53')
  if([2,9,12,13,22,25,39].includes(i))link('links','Parking · August concept · p. 9',sap+'#page=9')
  if(i===43)for(const p of [10,11])link('links','Parking · August concept · p. '+p,sap+'#page='+p)
  if(i===5)link('links','Tryba · Mile High Line',concept[2])
}
function map(point,yaw){
  const ctx=$('mini').getContext('2d')
  ctx.setTransform(.25,0,0,.25,273,114)
  ctx.fillStyle='#e6e5dd';ctx.fillRect(-1100,-460,2520,3300)
  function draw(points,color,width){
    ctx.beginPath()
    for(const p of points)ctx.lineTo(p[0],p[1])
    if(width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
    else{ctx.fillStyle=color;ctx.fill()}
  }
  draw(channel,'#629daf')
  draw([[-853,1238],[-260,1239],west8[0]],'#a79784',14)
  draw([[-545,950],[-455,1238],[-372,1530]],'#a79784',28)
  draw(boundary,'#faf8ee')
  draw(stadium,'#b8c9bf')
  const phase=snapshots[phaseValue]
  draw(offsiteRing,phase===1?'#9a9c9c':'#c9ad90')
  if(phase!==4)for(const ring of northFields)draw(ring,'#9a9c9c')
  draw(osageFootprint,phase===4?'#c9ad90':'#9a9c9c')
  if(phase===1)for(const ring of temporaryFields)draw(ring,'#9a9c9c')
  if(phase!==4)draw(sites[34][4].pad,'#9a9c9c')
  for(const [i,[,,,p,options]] of sites.entries()){
    if(!(siteStages(i)&phase)){
      if(lots.includes(i))draw(options?.pad??p,'#9a9c9c')
      continue
    }
    draw(p,'#c9ad90')
    if(options?.hole)draw(options.hole,'#94b385')
  }
  const later=phase!==1
  for(const p of plazaWalks)draw(p,'#b8996d',6)
  for(const p of [parkway,later?turntable:turntable.slice(3),mile])draw(p,'#809c82',15)
  draw([...west8,[538,1410],[651,1416],[763,1386],[839,1340],[972,1304]],'#a79784',14)
  for(const [l,v,r] of [[335,23,737],[264,273,later?723:518],[279,530,later?589:518],[520,786,818],[516,1039,848],[109,1506,582],[486,1639,later?865:649]])draw([[l,v],[r,v]],'#a79784',11)
  for(const p of [...freeway,...rampLines,...(later?[service]:[]),osage,frontage,stationStreet])draw(p,'#a79784',11)
  if(later){
    draw([[88,1450],[109,1506],[91,1556],[91,1705],[128,1746],[346,1746],[369,1725],[369,1506]],'#a79784',11)
    draw([[231,1506],[231,1746]],'#a79784',11)
    draw([[731,2129],[1089,2129]],'#057366',7)
  }
  for(const p of [rail,cml])draw(p,'#4a5357',8)
  ctx.font='bold 48px system-ui';ctx.fillStyle='#254c45'
  for(const [name,x,y]of [['N ↑',9,-17],['River',-876,1192],['I-25',-498,1160],['Tailgate',245,1406],['13th',740,34],['12th',740,291],['Stadium',202,921],['RTD',802,921],['8th',887,1341],[later?'CoCo':'Future CoCo',64,1520],['Shop',555,1294]])ctx.fillText(name,x,y)
  draw(sixthBikeLine,'#057366',8)
  draw(trailLine,'#057366',9)
  for(const line of riverRamps)draw(line,'#057366',10)
  draw([[-745,1225],[-329,1226],[-329,1250],[-260,1250],[-232,1242],[97,1242]],'#057366',10)
  draw([...($('route').value==='december'?[[471,1362]]:[[461,1271]]),[471,1374],[501,1374],[532,1398],[599,1410],[651,1407],[763,1377],[836,1332],[970,1295],[1041,1288]],'#057366',10)
  const dec=$('route').value==='december'
  draw(bikeRoute(dec),'#057366',10)
  ctx.setLineDash([15,10])
  draw([[1041,1288],[1039.5,1041]],'#057366',9)
  draw(bikeRoute(!dec),'#b04f0c',9)
  ctx.setLineDash([])
  ctx.fillStyle='#057366';ctx.fillText(dec?'December · example':'August · IMP',-1000,1790)
  ctx.fillStyle='#97430c';ctx.fillText(dec?'August · IMP':'December · example',-1000,1856)
  ctx.translate(...point);ctx.rotate(yaw)
  draw([[0,-78],[-37,26],[0,14],[37,26]],'#c5411a')
}
async function init(){
  const equipment=new URLSearchParams(location.search).has('equipment')
  if(published){
    $('texture').checked=false
    $('texture').closest('label').hidden=true
    $('lidar').textContent='USGS 2020 · Source metadata ↗'
  }
  $('equipment').checked=equipment
  $('equipment').onchange=()=>{
    const url=new URL(location.href)
    if($('equipment').checked)url.searchParams.set('equipment','example')
    else url.searchParams.delete('equipment')
    if(views[active]?.point)url.hash=active
    location.replace(url)
  }
  const query=new URLSearchParams(location.search)
  $('route').value=query.get('route')==='august'?'august':'december'
  const uses=['everyday','game','parking']
  $('use').value=String(query.has('lawn')?Math.max(0,uses.indexOf(query.get('lawn'))):location.hash==='#28'?2:0)
  const world=buildWorld({equipment,compare:true})
  const [neighbors,roads]=await Promise.all([context({fullBuildout:true}),streets().catch(()=>null)])
  world.batches.push(neighbors)
  if(roads)world.batches.push(roads)
  else $('streetCredit').append(' · Streets unavailable')
  world.records.push(...neighbors.records)
  phaseValue=Object.hasOwn(snapshots,query.get('phase'))?query.get('phase'):defaultPhase
  $('forms').checked=query.get('forms')!=='simple'
  const camera=new Camera(world)
  const render=await cityRenderer(canvas,world)
  const annotate=annotations($('citations'),world)
  const allRecords=world.records
  const modeButtons=[...$('modes').querySelectorAll('button')]
  const touch=matchMedia('(any-pointer: coarse)')
  const gesture=$('gesture')
  let hintTimer
  function showMode(){
    canvas.dataset.mode=camera.mode
    for(const button of modeButtons){
      button.setAttribute('aria-pressed',String(camera.mode===button.value))
      if(button.value===camera.mode)$('modeName').textContent=button.textContent
    }
    if(!touch.matches)return
    gesture.textContent=camera.mode==='orbit'?'Drag to orbit · Two fingers to pan or pinch':
      camera.mode==='fly'?'Left to fly · Right to look and steer':'Left to walk · Right to look'
    gesture.hidden=false
    clearTimeout(hintTimer)
    hintTimer=setTimeout(()=>gesture.hidden=true,3700)
  }
  let detail
  const refresh=()=>{
    const phase=phaseValue
    if(detail!==$('forms').checked||canvas.dataset.phase!==phase){
      if(canvas.dataset.phase!==phase)active=-1
      canvas.dataset.phase=phase
      world.stage=snapshots[phase]
      for(const button of phaseButtons)button.setAttribute('aria-pressed',String(button.value===phase))
      detail=world.detailed=$('forms').checked
      canvas.dataset.forms=detail?'detailed':'simple'
      world.records=collisionSet(allRecords,world.stage,detail)
      // A later slide can build on the ground beneath a viewer. Keep XY
      // and heading while lifting a stranded camera above the new roofs.
      if(camera.mode!=='orbit'&&occupied(world.records,...camera.target,.32)){
        const roof=allRecords.reduce((h,r)=>r.height>h&&occupied([r],...camera.target,.32)?r.height:h,0)
        if(camera.mode==='walk')camera.flight()
        camera.altitude=Math.max(camera.altitude,roof+3.5)
      }
    }
    world.december=$('route').value==='december'
    world.lawnUse=Number($('use').value)
    if(touch.matches)clearRoofs(camera,($('exempt').checked?+$('range').value:208)*.3048)
    if(canvas.dataset.mode!==camera.mode)showMode()
    const point=uv(camera.target)
    const [x,y]=planToRelief(point)
    $('lidar').hidden=x< -489||y< -748.5||x>=367.5||y>=471.75
    $('lidar').href=published?ept:'./relief.html?x='+x.toFixed(1)+'&y='+y.toFixed(1)
    locationPanel(camera.mode==='walk'&&camera.ground()<-1&&point[0]>0?20:zone(point,camera.mode==='orbit'||camera.mode==='fly'&&camera.altitude>18))
    $('north').style.transform='rotate('+(-camera.yaw)+'rad)'
    if(!$('map').hidden)map(point,camera.yaw)
    $('height').value=$('range').value
    const height=$('exempt').checked?+$('range').value:208
    render(camera,+$('dusk').checked,$('texture').checked,height)
    annotate(camera,height,$('dots').checked)
  }
  const stopTouch=touchNavigation($('scene'),canvas,camera,{
    refresh,stick:$('thumb'),tip:gesture
  })
  for(const dialog of [$('sources'),$('options'),$('credits')]){
    dialog.addEventListener('beforetoggle',e=>{
      if(e.newState==='open'){stopTouch();gesture.hidden=true}
    })
  }
  let initialPose
  function signature(){return [camera.mode,...camera.target,camera.yaw,camera.pitch,camera.distance].join('/')}
  function reset(){
    stopTouch()
    const v=views[Number(location.hash.slice(1))]
    if(!new URLSearchParams(location.search).has('lawn'))$('use').value=location.hash==='#28'?'2':'0'
    const {point,aim}=v?.point?v:views[0],a=xy(point),b=xy(aim)
    camera.floor=undefined
    camera.target=a
    camera.yaw=Math.atan2(b[0]-a[0],b[1]-a[1])
    camera.mode='walk'
    camera.jumpHeight=camera.velocity=0
    camera.pitch=v?.pitch??.08
    const overhead=query.has('overview')&&({
      4:[[487,400],113,.18,-1.15],
      28:[[300,1343],101,.13,-1.14],
      43:[[-280,1110],147,.17,-1.25],
      13:[[290,1608],211,.07,-1.37],
      39:[[843,2027],255,-.19,-1.24],
      12:[[408,331],252,1.01,-.84],
      2:[[650,1506],157,-.47,-.68],
      0:[[657,1110],137,-.84,-.87],
      3:[[620,920],172,.62,-.71],
      16:[[103,1242],37,-1,-1.12],
      41:[[297,903],513,.015,-1.36],
      42:[[553,1758],148,-.21,-1.15],
      24:[[495,1779],292,.11,-1.04],
      21:[[484,1391],57,Math.PI/2-.15,-1.26],
      29:[[-746,1224],30,.17,-1.17]
    })[views.indexOf(v)]
    if(!location.hash){
      // Start vertically over the modeled RTD platform, facing the stadium.
      // Raise the eye on narrow screens to fit the long axis of the volume.
      const target=xy([300,911]),station=xy([railX(915),915])
      const dx=target[0]-station[0]+6,dy=target[1]-station[1]
      const height=Math.max(185,274*canvas.clientHeight/canvas.clientWidth)
      camera.orbit()
      camera.target=target
      camera.yaw=Math.atan2(dx,dy)
      camera.distance=Math.hypot(dx,dy,height)
      camera.pitch=-Math.atan2(height,Math.hypot(dx,dy))
    }else if(overhead){
      camera.orbit()
      camera.target=xy(overhead[0])
      camera.distance=overhead[1]
      camera.yaw=overhead[2]
      camera.pitch=overhead[3]
    }else if(v?.orbit){camera.orbit();camera.distance=v.orbit;camera.pitch=v.tilt??-.69;camera.yaw=v.bearing??-1.01}
    initialPose=!location.hash?signature():null
    refresh()
    canvas.focus({preventScroll:true})
  }
  window.addEventListener('hashchange',reset)
  $('mapButton').onclick=()=>{
    $('map').hidden=!$('map').hidden
    $('mapButton').setAttribute('aria-expanded',!$('map').hidden)
    refresh()
  }
  $('mini').onclick=e=>{
    const r=$('mini').getBoundingClientRect()
    const p=xy([((e.clientX-r.x)*640/r.width-273)/.25,((e.clientY-r.y)*820/r.height-114)/.25])
    camera.floor=undefined
    camera.target=p
    if(touch.matches&&camera.mode==='orbit'){
      camera.distance=160;camera.pitch=-.92
    }else{
      camera.mode='fly';camera.pitch=-.68;camera.altitude=108;camera.yaw=0
    }
    if(touch.matches){
      $('map').hidden=true
      $('mapButton').setAttribute('aria-expanded','false')
    }
    refresh();canvas.focus()
  }
  $('north').onclick=()=>{camera.yaw=0;refresh();canvas.focus()}
  function walk(){
    // A ground landing at the opening pivot would be inside the stadium.
    // Use the station-side walking bookmark beneath the opening orbit.
    if(camera.mode==='orbit' && zone(uv(camera.target))===41 && occupied(world.records,...camera.target,.4)){
      // On phones the narrow view is clearer looking along the Mile High
      // Line beside the platform than directly at the side of a train.
      const station=mile.findIndex(([,v])=>v===views[8].point[1])
      const trailStart=touch.matches&&station>0
      camera.target=xy(trailStart?mile[station]:views[8].point)
      const aim=xy(trailStart?mile[station-1]:views[8].aim)
      camera.yaw=Math.atan2(aim[0]-camera.target[0],aim[1]-camera.target[1])
    }
    if(!occupied(world.records,...camera.target,.4)){camera.mode='walk';camera.pitch=.06;camera.jumpHeight=camera.velocity=0}
    else camera.walk()
    refresh();canvas.focus()
  }
  const modes={g:walk,o:()=>camera.orbit(),f:()=>{if(!camera.flight())camera.walk()},
    r:()=>camera.turn(Math.PI,0),n:()=>{camera.yaw=0}}
  for(const button of modeButtons)button.onclick=()=>{
    $('options').close()
    if(button.value!==camera.mode){
      if(button.value==='walk')walk()
      else if(button.value==='fly')camera.flight()
      else camera.orbit()
    }
    showMode()
    refresh()
  }
  $('homeView').onclick=()=>{
    $('options').close()
    $('map').hidden=true
    $('mapButton').setAttribute('aria-expanded','false')
    reset()
  }
  canvas.addEventListener('keydown',e=>{
    if(['[',']'].includes(e.key)&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      const index=phaseButtons.findIndex(button=>button.value===phaseValue)
      phaseButtons[index+(e.key==='['?-1:1)]?.click()
      e.preventDefault()
      return
    }
    const action=modes[e.key.toLowerCase()]
    if(!action||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
    e.preventDefault()
    action();refresh()
  })
  for(const button of phaseButtons)button.onclick=e=>{
    phaseValue=button.value
    updateOptions()
    if(e.detail)canvas.focus({preventScroll:true})
  }
  for(const key of ['route','use','forms'])$(key).onchange=updateOptions
  function updateOptions(){
    const url=new URL(location.href)
    if($('forms').checked)url.searchParams.delete('forms')
    else url.searchParams.set('forms','simple')
    if(phaseValue===defaultPhase)url.searchParams.delete('phase')
    else url.searchParams.set('phase',phaseValue)
    url.searchParams.set('route',$('route').value)
    url.searchParams.set('lawn',uses[Number($('use').value)])
    history.replaceState(null,'',url)
    refresh()
  }
  for(const key of ['dots','texture','dusk','limited','exempt'])$(key).onchange=refresh
  $('range').oninput=()=>{$('exempt').checked=true;refresh()}
  for(const id of ['options','sources'])$(id).onclose=()=>canvas.focus()
  controls(canvas,camera,{pick:()=>-1},{refresh,reset,select:()=>{},flight:true,wheelTarget:$('scene')})
  if(location.hash==='#7')$('dusk').checked=true
  reset()
  $('hud').hidden=false
  $('loading').hidden=true
  $('creditsButton').classList.add('introduced')
  // Only reframe an untouched opening orbit on a phone orientation change.
  let portrait=canvas.clientHeight>canvas.clientWidth
  new ResizeObserver(()=>{
    const next=canvas.clientHeight>canvas.clientWidth
    if(touch.matches&&next!==portrait&&signature()===initialPose)reset()
    else refresh()
    portrait=next
  }).observe(canvas)
}
init().catch(error=>{console.error(error);$('loading').textContent='3D unavailable · '+error.message})
