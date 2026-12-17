import {citationURL,published} from './publisher.mjs'
import {fromPlan} from './registration.mjs'
import {rampLines} from './sixth.mjs'
import {profile} from './sixth-profile.mjs'
import {lots,siteStages} from './phases.mjs'
import {highlight} from './passages.mjs'
import {city,imp,sap,concept,sites,xy,uv,scale,mile,stadium} from './plan.mjs'
import {bikeRoute,cycleGrade} from './cycleway.mjs'
import {gatewayGrade} from './gateway.mjs'
import {west8} from './bridge.mjs'
import {north} from './cite-north.mjs'
import {center} from './cite-center.mjs'
import {west} from './cite-west.mjs'
import {project,visibility} from './visibility.mjs'
const docs={
  city:['Denver draft · Dec 2026',city],imp:['IMP · Aug 2026',imp],
  slides:['Broncos · Aug 2026',sap],
  march:['IMP · Mar 2026','../research/burnham_yard_imp_1st_submission.pdf'],
  ldr:['Pre-application · Nov 2025','../research/burnhamyard_ldr-pre-app.pdf'],
  historic:['Historic Denver · 2017','../research/historic-denver-burnham-yards-research-report-2017.pdf'],
  study:['CDOT · 2024','../research/cdot-ctio-burnham-yard-transportation-planning-study-final-2024.pdf']
}
export function reference(type,page,name=''){
  if(type==='image')return ['Tryba Architects · Concept image',citationURL(concept[page])]
  if(type==='roof')return ['Denver · 2022 roofprint #'+page,'./index.html?roof='+page]
  const [label,url]=docs[type]
  return [label+' · p. '+page,highlight(url+'#page='+page,name)]
}
const linework=[
  [-280,1110,.21,'Wyandot–Vallejo lot','slides',9,'Interim parking. IMP p. 65 shows early development. Stalls inferred.',{stages:1}],
  [302,190,.19,'Northwest lot','slides',9,'Interim lot. Striping and circulation are illustrative.',{stages:3}],
  [302,696,.19,'Stadium apron','imp',18,'Open plaza. Extent and paving seams illustrative.'],
  [300,622,.19,'North lawn','imp',15,'Lawn and flanking walks traced approximately from the underlay.'],
  [232,620,.19,'Northwest walk','imp',18,'Illustrative width within the light paved area.'],
  [372,635,.19,'Northeast walk','imp',50,'Connection toward the Parkway. Width inferred.'],
  [117,895,.19,'West promenade','imp',50,'The open space wraps around the stadium. Surface inferred.'],
  [296,1126,.19,'South promenade','imp',18,'Stadium approach from the lawn. No gate location assumed.'],
  [399,1176,.19,'South garden','imp',15,'Approximate lawn footprint between approaches.'],
  [924,2129,.18,'Baker link','imp',17,'Timing inferred from the future service corridor.',{stages:6}],
  [497,679,.23,'North stadium walk','imp',18,'Primary arrow at the Parkway split. Paint and grade inferred.'],
  [537,851,.23,'North park crossing','imp',18,'Primary arrow to the stadium. Crossing treatment illustrative.'],
  [538,971,.23,'South park crossing','imp',18,'Primary arrow to the stadium. Crossing treatment illustrative.'],
  [575,863,.22,'North plaza passage','imp',50,'Open passage between development blocks. Width inferred.'],
  [574,962,.22,'South plaza passage','imp',50,'Open passage between development blocks. Width inferred.'],
  [543,1160,.2,'Village approach','imp',18,'Shared route to the Parkway. No through crossing indicated.'],
  [648,2108,13.91,'Structured parking','slides',11,'Full-buildout example. Height, façade and deck count estimated.',{stages:4}],
  [648,2108,.21,'Interim surface lot','slides',9,'Structured parking appears at full buildout.',{stages:3}],
  [844,2001,.18,'Surface parking','slides',11,'Shown even at buildout. City policy discourages permanent lots.'],
  [872,1933,.32,'Parking islands','imp',50,'Rows inferred from the concept. No stall count assumed.'],
  [946,2048,.2,'Surface lot','city',61,'Slide 11 retains this lot. City policy discourages permanent lots.'],
  [783,2171,.2,'Baker Crescent Park','imp',9,'Concept green space. Lawn and path outlines approximate.'],
  [912,2158,.2,'Park walk','city',79,'Park canopy guidance. Planting pattern inferred.'],
  [1043,2163,.2,'Eastern lawn','slides',11,'Clearing and paths interpreted from the concept.'],
  [1091,2159,4.25,'Display car','image',2,'Baker rendering. Car, orientation and placement illustrative.'],
  [1090,2174,3.53,'Picnic shade','image',2,'Slatted canopy shown beside the trail. Location inferred.'],
  [621,1154,9.9,'Planted terraces','slides',25,'Setback depths are estimated from the concept.',{detailed:true}],
  [697,1097,10,'Open courtyard','imp',19,'Upper wings interpreted from the oblique diagram.',{detailed:true}],
  [686,1270,10.81,'Gabled hall','slides',30,'East of the shop. Pitch and reuse status unresolved.',{detailed:true}],
  [517,-236,.14,'Rio Court approach','city',86,'Priority corridor. Final treatment unresolved.'],
  [709,2500,.14,'Osage toward 3rd','city',112,'Planning link along the existing street.'],
  [1260,2463,.14,'Southern trail study','city',77,'Future corridor. The alignment remains under study.'],
  [-245,1245.6,.26,'CML approach','imp',29,'Shared path. Transition into the bridge is illustrative.'],
  [103,1243.1,1.58,'Bridge path landing','imp',17,'Alignment read from the bike network. Grade inferred.'],
  [657,1141,.18,'Turntable Lane paving','image',0,'Concept pavers inform this surface. Exact materials unknown.'],
  [665,1138,3.18,'Turntable Lane shopfronts','image',0,'Glazing and brick bays illustrate the street rendering.'],
  [645.1,1123,6.05,'Retail frontage','city',61,'Village Center design example. Bay proportions inferred.'],
  [658,1133,4.95,'Overhead lights','slides',27,'Illustrative fixture spacing and height.'],
  [640.7,913,.55,'Play lawn edge','city',61,'Stone seating edge inferred from the park illustration.'],
  [645.8,1052.3,5.1,'Village Center signage','city',61,'Projecting signs are examples. Tenants unspecified.'],
  [657,1120,4.78,'Alley lighting','city',61,'Festoon strands interpret the Village Center view.'],
  [259,1337,1.78,'Example event parking','city',104,'Parking limits and access unresolved.',{event:2}],
  [316,1345,3.15,'Event tents','imp',54,'Movable tents illustrate game-day use.',{event:1}],
  [486,1395,.18,'8th & Burnham','city',88,'Collector and arterial. Junction geometry is illustrative.'],
  [486,1374.55,.16,'Bike crossing','city',86,'Direct corridor. The crossing position and markings are inferred.'],
  [506,1384,.17,'Cycle track turn','imp',31,'12 ft section. Side and curve inferred.'],
  [471,1362.5,.19,'South Lawn connection','city',86,'The network map does not specify this exact turn.'],
  [486,1419,.19,'Pedestrian crossing','city',93,'High-visibility markings are an example.'],
  [457,1381,.17,'Tunnel approach','imp',30,'Three lanes. Transition and paint inferred.'],
  [528,1407,.16,'8th Avenue','imp',31,'Preliminary section with parking and a two-way cycle track.'],
  [599,1410,.16,'Protected cycling','imp',31,'12 ft track. North side inferred.'],
  [651,1416,.15,'8th at Turntable','imp',15,'Illustrative street alignment.'],
  [704,1406,.16,'8th east','imp',32,'Preliminary street section.'],
  [763,1386,.16,'8th Avenue bike corridor','city',86,'Continues east along 8th.'],
  [807,1359,.19,'Trail crossing','city',94,'Crossing details remain under study.'],
  [839,1340,.24,'8th · RTD','city',84,'August at-grade scenario. Final crossing design unresolved.'],
  [1041,1288,.19,'Mariposa bikeway','imp',17,'Tie-in and taper are illustrative.'],
  [650,1452,.16,'Shared lane','city',88,'The city concept extends Turntable Lane south of 8th.'],
  [649,1506,.24,'Turntable Green','slides',30,'Illustrative lawn, paths and trees.'],
  [605,1506,.21,'Turntable pit','city',60,'Preservation intent. Exact pit treatment unresolved.'],
  [649,1560,.19,'Turntable connection','imp',52,'Interpretation of the green and its edge.'],
  [535,1506,.17,'Roundhouse Way','imp',33,'August street scenario. Later plans may differ.'],
  [486,1450,.22,'Parkway median','imp',41,'20 ft planted median south of 8th.'],
  [487,1590,.18,'South Parkway','city',90,'City concept extends toward Quivas.'],
  [281,1506,.18,'Roundhouse Way','imp',15,'August mixed-use layout. Future phasing unresolved.'],
  [587,1639,.15,'7th Avenue west','imp',34,'Preliminary section west of Osage.'],
  [796,1639,.15,'7th Avenue east','imp',35,'Preliminary section east of Osage.'],
  [649,1700,.17,'Osage Street','city',88,'Corridor alignment is schematic.'],
  [487,1656,.17,'6th Avenue approach','imp',13,'Signal or roundabout still under study.'],
  [562,1760.5,.22,'Parkway bike connection','imp',17,'Approach, transition and Osage crossing inferred.'],
  [656,1778,.23,'Crossing Osage','imp',17,'Cycle link shown schematically. Paint and side change inferred.'],
  [681,1802,.22,'Bikeway under 6th','imp',42,'12 ft track south of 6th. Exact join inferred.'],
  [486,1814,profile(486,0)+.15,'6th Avenue interchange','city',90,'Mapped road with illustrative vertical separation.'],
  [663,1809,.17,'Osage under 6th','city',94,'No verified clearance.'],
  [740,1820,profile(740,0)+.15,'US 6','imp',15,'Through route. Elevation inferred.'],
  [706,2094,.16,'South Osage','imp',42,'Illustrative road within the preliminary section.'],
  [708,2324,.16,'Southern connection','city',112,'Area plan corridor. Exact transitions are open.'],
  [930,2113,.18,'Service road','imp',15,'Generalized plan alignment.'],
  [158,1605,.25,'South End','slides',9,'Earlier phases show interim parking.'],
  [352,1770,.18,'South End phasing','imp',65,'Phasing is conceptual.']
]
export function citationRows(world){
  const rows=[...north,...center,...west.filter(r=>r[2]<60),...linework]
  for(const [u,v] of [[-747.19,1192],[-746.53,1207],[-745.27,1225.46],[-688,1225.46],[-580,1226.46],[-403,1226.46]]){
    rows.push([u,v,gatewayGrade(...xy([u,v]))+.15,v<1217?'West ramp':'River bridge bikeway','city',v<1217?104:105,
      v<1217?'Local mapping supplies the ramp. Profile inferred.':'Protected two-way path. Dimensions and approach inferred.'])
  }
  for(const [i,title] of ['Westbound entrance','Westbound exit','Osage ramp'].entries()){
    const z=i===2?.055:.045
    const end=profile(rampLines[i][64][0],i===2?0:1)
    for(const k of [12,33,55])rows.push([...rampLines[i][k],z+(end-z)*k/64+.15,title,'imp',15,'Conceptual ramp. Curvature, grade and paint inferred.',{group:title}])
  }
  for(const id of lots){
    if(id===9)continue
    const ring=sites[id][4]?.pad??sites[id][3]
    const centroid=[0,1].map(j=>ring.reduce((sum,p)=>sum+p[j]/ring.length,0))
    rows.push([...centroid,.19,'Interim parking','slides',9,'Stalls and aisles inferred. No capacity specified.',{stages:7^siteStages(id)}])
  }
  for(const batch of world.batches??[]){
    if(!batch.instances||batch.distant)continue
    for(const {type,x,y,z,size,event,stages} of batch.instances){
      const [u,v]=uv([x,y])
      const add=(h,name,src,page,note,range=27)=>rows.push([u,v,z+size*h,name,src,page,note,{range,event,stages,detail:true}])
      if(type==='cafe')add(2.74,'Outdoor dining',v<1000?'slides':'image',v<1000?23:0,'Concept seating. Furniture and exact locations inferred.')
      if(type==='planter')add(.69,'Planted edge','image',0,'Illustrative planting and bench.')
      if(type.startsWith('tree'))add(3.68,'Tree canopy','city',78,'Aspirational canopy policy. Individual tree placement inferred.',18)
      if(type.startsWith('tent'))add(3.06,'Event gathering',v<700?'city':'imp',v<700?90:54,'Illustrative tents and furnishings.')
    }
  }
  const marker={stadium:true,group:'stadium'}
  rows.push([300,913,63.55,'Stadium envelope','imp',65,'The August plan gives no roof height.',marker])
  for(const [x,y] of stadium){
    const t=8*Math.PI/48
    rows.push([300+(x-300)*Math.cos(t),913+(y-913)*Math.cos(t),.18+(208*.3048-.04)*Math.sin(t),
      'Stadium envelope','imp',65,'Proposed location. Height scenario in Controls.',marker])
  }
  for(const [u,v] of mile.slice(12))rows.push([u,v,.16,'Mile High Line','city',77,'Extension subject to feasibility, alignment and phasing.'])
  for(const [u,v,z] of west8.slice(0,-1)){
    rows.push([u,v,z+.21,'8th Avenue', 'imp',u<115?29:30,'Conceptual profile. No surveyed grade.'])
    if(u<=44)rows.push([u,v+15*.3048/scale,z+.17,'Bridge path','imp',29,'10 ft shared path. Side and paint inferred.'])
  }
  for(const route of [true,false]){
    const line=bikeRoute(route)
    for(let i=5;i<line.length;i+=39){
      const [u,v]=line[i]
      rows.push([u,v,cycleGrade(u,v,route)+.14,'South Lawn bikeway',route?'city':'imp',route?86:17,
        route?'December corridor with August width. Alignment inferred.':'August surface route. Tapers inferred.',{route}])
    }
  }
  // Reference the dated source record for each context roof, and the
  // development envelope rather than a claimed design for example infill.
  for(const r of world.records){
    if(!r.name&&!r.id||r.name==='Locomotive Shop')continue
    const label=r.id?'Surrounding building':r.name
    const ref=r.site===28?['slides',9,'Phase 1 in this view. IMP p. 65 assigns this block to a later phase.']:
      ['Central plant concept','Turntable garage','CoCo-side garage'].includes(r.name)?['slides',9,'Program from slide 9. Dimensions and structure illustrative.']:
      r.name==='Wyandot–Vallejo · Structured parking'?['slides',10,'Example decks and stalls. Slide 9 shows surface parking.']:
      r.name==='Osage · Structured parking'?['slides',11,'Garage at full buildout. Deck count and façade inferred.']:r.detailed?['imp',9,'Diagram massing. Setbacks, heights and finishes inferred.']:r.id?['roof',r.id,published?(r.lidar?'Approximate height from 2020 USGS lidar. Dates differ.':r.height?'OSM height attribute. Survival unverified.':'Footprint only. Height unknown.'):'Observed roofprint. Survival and façade unverified.']:
      ['imp',r.name.includes('South')||r.name.includes('CoCo')?9:50,'Development area only. Form, height and finishes inferred.']
    const ring=r.parts[0][0],group='block'+rows.length
    const sign=Math.sign(ring.slice(1).reduce((s,[x,y],i)=>s+ring[i][0]*y-x*ring[i][1],0))
    let best=0,roof=r.box.center
    for(let i=1;i<ring.length;i++){
      const [x,y]=ring[i-1],[a,b]=ring[i],l=Math.hypot(a-x,b-y)
      if(!l)continue
      const mid=[(x+a)/2,(y+b)/2]
      if(l>best){best=l;roof=mid}
      if(l<5||r.height<1)continue
      const d=sign*(r.id?.05:.45)/l
      const outside=[mid[0]+d*(b-y),mid[1]-d*(a-x)]
      rows.push([...uv(outside),(r.bottom||0)+Math.min((r.height-(r.bottom||0))*.65,4.4),label,...ref,{group,stages:r.stages,detailed:r.detailed,range:r.id?62:90,wall:true}])
    }
    rows.push([...uv(roof),r.height+.44,label,...ref,{group,stages:r.stages,detailed:r.detailed,roof:true}])
  }
  return rows
}

// An anchor is a feature-level reference. Collapse repeated facade anchors
// and nearby features when they would compete for the same pointer target.
export function annotations(container,world){
  const clear=visibility(world.batches)
  const anchors=citationRows(world).map(([u,v,z,name,type,page,note,options={}])=>{
    let [source,href]=reference(type,page,name)
    if(type==='roof'&&published){
      const [lon,lat]=fromPlan([u,v])
      source='OpenStreetMap · Dec 2026'
      href='https://www.openstreetmap.org/#map=19/'+lat.toFixed(6)+'/'+lon.toFixed(6)
    }
    const p=[...xy([u,v]),z]
    // Keep the name legible while marking the sign's upper edge.
    if(name==='Locomotive Shop lettering'){p[0]-=5;p[2]+=.45}
    const later=(v>255&&v<290&&u>=527&&u<732)
      ||(v>=514&&v<548&&u>=529&&u<=594)
      ||name==='Turntable shared street'||name==='Turntable Lane north bend'
      ||['Platform north end','Straight platform','Colorado Connector','Future CoCo stop'].includes(name)
      ||name==='Station forecourt'||name==='CoCo walking connection'||name==='7th Avenue east'||name==='Service road'
      ||(v>=800&&v<1030&&u>550&&u<648&&(z>=4||/Café|awning/.test(name)))
    const stages=later?6:7
    return {p,name,type,page,note,source,href,stages,...options}
  })
  // The entire card is a native link. Keep it mounted during focus changes
  // and camera updates so a touch can finish on the same element.
  const tip=document.createElement('a')
  tip.className='citeTip'
  tip.target='_blank'
  tip.rel='noopener'
  tip.tabIndex=-1 // the corresponding dot already provides a keyboard link
  tip.hidden=true
  const title=document.createElement('strong'),detail=document.createElement('small'),label=document.createElement('b')
  tip.append(title,detail,label)
  container.append(tip)
  const live=new Map()
  let current,leaving
  function hide(el){
    if(current===el){clearTimeout(leaving);current=null;tip.hidden=true}
  }
  function leave(el){
    clearTimeout(leaving)
    leaving=setTimeout(()=>{
      if(document.activeElement!==el&&document.activeElement!==tip)hide(el)
    },200)
  }
  tip.onpointerenter=()=>clearTimeout(leaving)
  tip.onpointerleave=e=>{if(e.pointerType!=='touch')leave(current)}
  tip.onkeydown=e=>{
    if(e.key==='Escape'){hide(current);document.querySelector('canvas').focus({preventScroll:true})}
  }
  function outside(e){
    if(current&&!tip.contains(e.target)&&!current.contains(e.target))hide(current)
  }
  document.addEventListener('pointerdown',outside,true)
  document.addEventListener('focusin',outside)
  function hint(el){
    clearTimeout(leaving)
    if(current!==el){
      const {name,source,note}=el.anchor
      current=el
      tip.href=el.href
      title.textContent=name
      detail.textContent=note
      label.textContent=source+' ↗'
      tip.hidden=false
    }
    const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
    const x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))
    const top=document.querySelector('header').getBoundingClientRect().bottom+4
    const hud=document.getElementById('hud').getBoundingClientRect()
    const bottom=x<hud.right?hud.top-4:innerHeight-60
    tip.style.left=x+'px'
    tip.style.top=Math.max(top,Math.min(bottom-h,r.top-h>=top?r.top-h:r.bottom))+'px'
  }
  function add(anchor){
    const el=document.createElement('a')
    el.anchor=anchor
    el.className='sourceDot'
    el.href=anchor.href
    el.target='_blank'
    el.rel='noopener'
    el.setAttribute('aria-label',[anchor.name,anchor.source,anchor.note,'Opens in new tab'].join('. '))
    el.onpointerenter=e=>{if(e.pointerType!=='touch')hint(el)}
    el.onpointerleave=e=>{if(e.pointerType!=='touch')leave(el)}
    el.onfocus=()=>hint(el)
    el.onkeydown=e=>{
      if(e.key==='Escape'){hide(el);document.querySelector('canvas').focus({preventScroll:true})}
    }
    el.onpointerdown=e=>{
      if(e.pointerType==='touch')el.preview=current!==el
    }
    el.onclick=e=>{
      if(el.preview){e.preventDefault();el.preview=false;el.focus();hint(el)}
    }
    container.append(el)
    live.set(anchor,el)
    return el
  }
  return (camera,feet,enabled)=>{
    container.hidden=!enabled
    if(!enabled){hide(current);return}
    const pose=camera.pose(),w=innerWidth,h=innerHeight
    const high=camera.mode!=='walk',ratio=feet/208
    const limit=Math.max(130,high?Math.abs(pose.eye[2])*4.5:0)
    const available=[]
    for(const a of anchors){
      if(a.stages&&!(world.stage&a.stages))continue
      if(a.detailed!==undefined&&a.detailed!==world.detailed)continue
      if(a.route!==undefined&&a.route!==world.december||a.event>world.lawnUse)continue
      const p=a.stadium?[a.p[0],a.p[1],a.p[2]*ratio]:a.p
      const dx=p[0]-pose.eye[0],dy=p[1]-pose.eye[1]
      if(dx*dx+dy*dy>Math.min(limit,a.range||Infinity)**2)continue
      const pos=project(p,pose,w,h)
      if(!pos)continue
      const [x,y,z]=pos
      if(x<17||x>w-17||y<86||y>h-(w<=1020?64:45)||x<350&&y>h-202)continue
      const score=z+Math.hypot(x-w*.5,y-h*.48)*.052+(a.type==='roof'?45:a.group?19:0)
      available.push({a,x,y,p,score})
    }
    const chosen=[],groups=new Set(),detailNames=new Set()
    const spacing=w<600?46:49
    for(const candidate of available.sort((a,b)=>a.score-b.score)){
      const {a,x,y,p}=candidate
      if(a.group&&groups.has(a.group)||a.detail&&detailNames.has(a.name))continue
      if(chosen.some(c=>(c.x-x)**2+(c.y-y)**2<spacing**2))continue
      if(!clear(pose.eye,p,ratio,world.detailed,world.stage))continue
      chosen.push(candidate)
      if(a.group)groups.add(a.group)
      if(a.detail)detailNames.add(a.name)
      if(chosen.length>=(w<600?10:high?34:21))break
    }
    const selected=new Set(chosen.map(c=>c.a))
    for(const [a,el] of live)if(!selected.has(a)){hide(el);el.remove();live.delete(a)}
    for(const {a,x,y} of chosen){
      const el=live.get(a)||add(a)
      el.style.transform='translate('+Math.round(x-14)+'px,'+Math.round(y-14)+'px)'
      if(el===current)hint(el)
    }
  }
}
