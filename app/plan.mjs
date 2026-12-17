// Local paper space, clockwise pixel coordinates on IMP p.50 at 6000 px
// page width, origin (1640,815). 800 ft between ticks x=181 and x=534.
// The p.65 right panel at (4580,946) has a shifted street background.
// Use p.50 for registration. These are readings of CONCEPTUAL DEVELOPMENT AREAS.
// Example infill below stays within them. No surveyed building IDs.
import {southSites} from './south-plan.mjs'
export const scale=800*.3048/353
export const xy=([u,v])=>[(u-657)*scale,(1039-v)*scale]
export const uv=([x,y])=>[x/scale+657,1039-y/scale]
export const imp='../research/burnham-yard-imp-second-submission-2026-08-17.pdf'
export const sap='../research/Broncos-SAP-Meeting-3-Presentation-FINAL-LOW-RES.pdf'
export const fact='../research/Use-this-Aug-Update-Fact-Sheet-Broncos-Stadium-Aug-2026.pdf'
export const lane='../research/261124_Burnham_Economic-Impact-Set_Turntable-Lane.jpg'
export const concept=[
  lane,'../research/261124_Burnham_Economic-Impact-Set_Baker-Park-Farmers-Market.jpg',
  '../research/261124_Burnham_Economic-Impact-Set_Baker-Park-Mile-High-Line.jpg',
  '../research/261124_Burnham_Economic-Impact-Set_Amphitheater-Movie-Night.jpg',
  '../research/Amphitheater_Game-Day_Update2.png'
]
export const boundary=[[43,616],[154,600],[276,548],[289,500],[287,288],[260,288],[260,155],[332,155],[332,31],[629,31],[655,597],[692,772],[815,772],[815,951],[741,951],[838,1325],[965,1820],[1250,2350],[1100,2250],[980,2190],[880,2200],[740,2320],[715,2320],[715,1880],[221,1880],[221,1750],[82,1730],[82,1255],[43,1255]]
export const stadium=[[135,913],[138,825],[155,743],[218,722],[300,711],[382,722],[446,743],[463,852],[464,962],[446,1081],[380,1103],[314,1111],[276,1111],[215,1101],[155,1081],[138,990]]
// Inferred number of storeys and finish families drawn from SAP pp. 7,
// 11, 17, 23, 25, 27, 30, 32, 34 and Tryba Turntable Lane.
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
export const sites=[
  ['Village Center',3,0,[[594,1052],[645,1052],[645,1168],[608,1168],[608,1154],[594,1154]]],
  ['Turntable Lane',5,1,[[669,1052],[713,1052],[738,1135],[738,1154],[669,1154]]],
  ['Village Center',3,2,rect(670,1209,702,1327)],
  ['Village Center',4,0,rect(717,1168,744,1246)],
  ['Village Center',3,2,[[718,1257],[768,1257],[774,1291],[718,1291]]],
  ['Village Center',4,1,[[741,1302],[774,1302],[788,1341],[741,1363]]],
  ['Village Center',3,0,rect(670,1342,698,1381)],
  ['Village Center',3,0,[[707,1339],[732,1339],[732,1368],[708,1380]]],
  ['Locomotive Shop proposal',1,3,[[568.8,1192.85],[642.92,1191.91],[645.35,1384.28],[571.23,1385.22]]],
  ['Village Center',4,1,[[547,1053],[580,1053],[580,1149],[521,1128]]],
  ['Osage Station Park',4,2,[[670,952],[687,944],[709,1025],[670,1025]]],
  ['Osage Station Park',4,0,[[605,1024],[638,964],[644,964],[644,1024]]],
  ['Osage Station Park',3,1,[[555,1024],[562,977],[607,965],[614,974],[585,1024]]],
  ['Osage Station Park',2,2,[[564,870],[601,878],[596,913],[602,950],[563,959],[566,915]]],
  ['Osage Station Park',4,1,[[553,801],[580,801],[612,858],[608,865],[562,853]]],
  ['Osage Station Park',4,0,[[613,801],[651,801],[671,881],[653,873]]],
  ['North End',5,1,[[535,687],[576,672],[576,776],[548,776],[536,728]]],
  ['North End',5,0,[[602,659],[618,650],[644,775],[602,775]]],
  ['North End',6,1,[[536,550],[576,550],[576,646],[550,652],[536,638]]],
  ['North End',6,2,[[393,556],[436,549],[436,612],[427,612]]],
  ['North End',7,0,rect(361,296,440,401)],['North End',6,1,rect(361,415,440,516)],
  ['North End',6,0,[[538,296],[594,296],[599,402],[538,402]]],
  ['North End',7,1,[[538,415],[600,415],[605,516],[538,516]]],
  ['North End',5,1,rect(289,294,337,519)],
  ['North End',8,2,rect(362,45,440,256)],['North End',7,0,rect(334,45,351,253)],
  ['North End',6,0,[[535,45],[575,45],[582,111],[592,258],[535,258]]],
  ['Turntable',3,2,[[515,1434],[562,1442],[596,1472],[587,1493],[515,1493]]],
  ['Turntable',5,0,[[518,1533],[585,1533],[604,1560],[631,1578],[631,1620],[518,1620]]],
  ['Turntable',5,1,[[670,1580],[703,1558],[722,1520],[722,1485],[703,1457],[671,1448],[695,1435],[725,1453],[740,1485],[741,1548],[756,1548],[768,1622],[669,1622]]],
  ['Turntable',4,0,[[751,1460],[788,1417],[795,1417],[848,1625],[794,1625]]],
  ['Turntable',4,1,rect(679,1662,850,1736)],['Turntable',4,2,rect(521,1664,628,1735)],
  ...southSites,
]
export const parkway=[
  [23,507],[60,507],[90,503],[125,494],[160,489],[190,487],
  [273,487],[530,487],[590,487],[630,489],[670,495],[700,502],
  [740,512],[786,527],[840,535],[884,540],[915,541],[960,539],
  [1000,533],[1039,524],[1080,513],[1120,499],[1160,484],
  [1200,473],[1230,472],[1270,476],[1320,482],[1360,486],[1385,486]
].map(([v,u])=>[u,v]).concat([[487,1660]])
export const turntable=[[589,546],[589,788],[632,870],[657,916],[657,1179],[657,1392]]
export const mile=[[588,49],[594,125],[603,273],[615,530],[620,593],[627,645],[639,710],[657,786],[691,915],[723,1039],[756,1165],[802,1340],[845,1506],[905,1740],[910,1760],[929,1800],[969,1880],[1082,2100],[1154,2240],[1199,2325],[1215,2350]]
export const views=[
  {title:'Turntable Lane',point:[654,1155],aim:[643,1055],page:43,ref:lane,
    note:'The shared street is 52 ft wide. Two 10 ft lanes sit between paired 8 ft landscape or parking strips and 8 ft sidewalks. The Tryba street view informs the example shopfronts, paving, windows and planting. Its camera is unknown.'},
  {title:'Village Center',point:[657,1346],aim:[651,1204],page:65,slide:25,
    note:'Walk the east side of the proposed Locomotive Shop reuse, toward the open plaza. The large bays, lights and outdoor tables interpret the presentation on pages 25 and 27.'},
  {title:'Turntable Green',point:[650,1565],aim:[647,1385],page:52,slide:30,
    note:'The circular green sits south of 8th Avenue. The illustration looks across a lawn toward the shop district. Ring paths, planting and example buildings follow that composition.'},
  {title:'Osage Station Park',point:[646,900],aim:[606,936],page:52,slide:23,
    note:'Slide 23 calls this view Osage Station Park. IMP p. 52 captions the same image Village Piazza. The station-side lawn follows the map. The café arches, balconies, roof terrace and play features are interpretations. Camera and exact façades unverified.'},
  {title:'Burnham Parkway',point:[487,501],aim:[487,287],page:39,slide:34,
    note:'Between 11th and 12th the 201 ft section includes a 90 ft median, a 10 ft path and paired 6 ft bike lanes. Asphalt finish, road tapers, parked vehicles and tents interpret the plan and slide 34.'},
  {title:'Mile High Line',point:[756,1165],aim:[718,1022],page:53,slide:32,
    note:'IMP pp. 50 and 53 show the eastern greenway west of RTD. The width and track offsets are inferred. A west link on p. 17 and further extension toward 3rd remain unresolved.'},
  {title:'Stadium Commons',point:[305,1302],aim:[301,1030],page:54,slide:7,
    note:'South Lawn spans 8th. August shows a 12 ft cycle track above the tunnel. The direct route interprets December p. 86. Compare August in Controls. Approximately 24 ft from pavement to turf is estimated from the drawing. The turf is level with the adjacent plaza. Actual excavation and grades unverified. Stadium height scenarios are in Controls.'},

  {title:'Amphitheater',point:[537,1331],aim:[550,1288],page:52,ref:concept[3],
    note:'West of the proposed shop reuse. The curved pergola, terraces and screen interpret two Tryba views. Exact siting, dimensions and sightlines inferred.'},
  {title:'10th & Osage · RTD',point:[707,915],aim:[721,892],page:19,slide:23,
    note:'RTD station beside the proposed park. Denver p. 110 proposes extending Osage toward 9th. Platform placement, train, shelters and bend inferred.'},
  {title:'CoCo · Future event stop',point:[56,1537],aim:[41,1496],page:19,city:97,
    note:'Future Colorado Connector on the Consolidated Main Line. Example 700 ft straight platform from the CDOT study p. 17. Shown with the later forecourt. Timing, access and design unresolved.'},
  {title:'13th Avenue · Rail bridge',point:[677,24],aim:[614,20],page:22,slide:19,city:106,
    note:'13th stays at ground level under elevated light rail. Preliminary 77 ft section including two 6 ft bike lanes. Bridge clearance and profile inferred.'},
  {title:'12th Avenue · Promenade',point:[679,273],aim:[625,273],page:26,slide:17,
    note:'Pedestrian passage beneath elevated light rail. Illustrative clearance and finishes based on the August presentation.'},
  {title:'North End',point:[348,431],aim:[348,301],page:65,slide:11,note:'Example mixed-use buildings within the northern development area.'},
  {title:'South End',point:[370,1582],aim:[370,1450],page:41,slide:34,note:'Illustrative mixed-use blocks and 20 ft parkway median south of 8th.'},
  {title:'Surrounding blocks',page:50,city:88,note:'Denver 2022 roofprints and attributed heights. Street centerlines from Protomaps, OSM sync 16 Dec 2026. Sidewalks and widths inferred. Current conditions unverified.'},
  {title:'8th Avenue',point:[693,1411],aim:[786,1372],page:32,city:84,note:'August street and cycle track concept. Final crossing designs remain unresolved.'},
  {title:'8th · Main Line bridge',point:[71,1264],aim:[34,1235],page:29,city:104,note:'8th passes above the Consolidated Main Line. Preliminary 40 ft section with three 10 ft lanes and a 10 ft path. The 10 ft shared path connects toward South Platte. Its south side, grade and exact transitions are inferred.'},
  {title:'10th · Light rail crossing',point:[655,790],aim:[694,786],page:19,city:84,note:'August proposal for an at-grade crossing. 9th and 10th close to vehicles on event days. Denver leaves crossing locations and design open.'},
  {title:'9th · Light rail crossing',point:[791,1043],aim:[754,1039],page:19,city:84,note:'August at-grade scenario. 9th and 10th close to vehicles on event days. Signals and gates are examples.'},
  {title:'8th · Light rail crossing',point:[876,1334],aim:[838,1340],page:19,city:84,note:'Eastern at-grade crossing in the August proposal, including on event days. The city draft leaves the design unresolved. Signals and gates are illustrative.'},
  {title:'8th · South Lawn tunnel',point:[183,1247],aim:[258,1272],page:30,slide:7,note:'Conceptual 39 ft tunnel with 18 ft clearance. The model puts the roadway about 24 ft below the level lawn. No existing-grade profile or excavation depth is supplied.'},
  {title:'8th & Burnham Parkway',point:[503,1429],aim:[480,1392],page:31,note:'8th transitions from three lanes west to two east. The 12 ft cycle track follows the inferred north side east of Burnham. The direct route interprets December p. 86 above the August tunnel. The bicycle connection beside the north crosswalk is illustrative. Curbs, markings, lighting and crossings are illustrative.'},
  {title:'CoCo · Roundhouse Way',point:[230,1506],aim:[90,1440],page:19,orbit:306,note:'The tapered end, three courts, podium gardens and curved street walls interpret the oblique drawing within the development areas on p. 50. Footprints, elevations, façades and landscaping inferred. Future phase.'},
  {title:'Mile High Line · 8th',point:[800,1331],aim:[818,1382],page:17,city:94,note:'The trail meets 8th west of RTD. December calls for safe pedestrian and bicycle access. These markings illustrate one layout. Denver leaves rail crossing locations, modes and grades open on p. 84.'},
  {title:'6th · Osage',point:[680,1843],aim:[650,1741],page:42,city:90,note:'August shows two westbound ramps at the Parkway and a southern link to Osage. Through heights approximate 2020 lidar. Ramp grades and widths inferred. Signal or roundabout unresolved. Quivas remains a city study.'},
  {title:'Stadium · West frontage',point:[84,917],aim:[86,740],page:37,orbit:299,note:'The 32 ft section includes two 12.5 ft travel lanes and an approximate 7 ft buffer. Paving and islands follow p. 50. Parking use and capacity unverified. The December tailgating label is farther south.'},
  {title:'South Platte · River gateway',point:[-719,1218],aim:[-604,1178],pitch:-.144,city:105,note:'December vision looking east. The protected path, plaza, shade and planting are examples. Denver reports a 2022 reconstruction and west trail ramp replacement. The 6.5 m deck-to-water estimate uses older 2020 lidar. Current height, path dimensions and transitions unverified.'},
  {title:'8th · I-25 underpass',point:[-516,1221],aim:[-428,1238],city:104,note:'Mapped freeway decks above 8th. Sparse 2020 lidar suggests about 6.3 m from street to deck surface. Clearance, structure and approaches inferred. The Wyandot transit hub is under consideration.'},
  {title:'South Lawn · Event area',point:[295,1378],aim:[276,1338],pitch:-.048,city:104,page:30,note:'December labels a tailgating lot, also shown in October. Switch uses in Controls. Asphalt pads and cars illustrate one possibility. Parking limits, stalls and access are unspecified. City policy discourages permanent surface lots at build-out.'},
  {title:'8th · West trail ramp',point:[-747.4,1180],aim:[-742,1231],pitch:-.075,page:17,city:104,note:'The August route connects to the South Platte River Trail. Local OSM shows the west ramps. The northern landing joins the proposed two-way path above the through trail. Grade and landing details inferred.'},
  {title:'8th · Wyandot connection',point:[-348,1226.5],aim:[-323,1240],pitch:-.16,page:17,city:94,note:'Example crossover only. The river rendering and railroad bridge section suggest opposite sides. Neither plan locates the transition. The city identifies a possible transit hub here.'},
  {title:'8th · Mariposa bikeway',point:[993,1295],aim:[1041,1288],pitch:-.09,page:17,city:86,note:'The August map joins the city bikeway on Mariposa. Green dashes follow the mapped street north to 9th. The merge and lane geometry are examples.'},
  {title:'South Lawn · Bike route',point:[343,1302],aim:[435,1349],orbit:193,city:86,page:17,note:'The December corridor bends directly toward 8th and Burnham. This example retains the August width and tunnel. The city supplies no replacement section. Compare the August curve in Controls.'},
  {title:'Locomotive Shop · North',point:[588,1157],aim:[588.47,1194],pitch:.23,city:60,page:65,slide:25,note:'Proposed reuse of the 1924 brick core. Walk straight into the tall west hall. The north sign and glazing follow the August images. Door positions and visitor access are inferred.'},
  {title:'Locomotive Shop · Crane halls',point:[582,1209],aim:[597,1253],pitch:.19,city:60,page:65,slide:27,note:'Illustrative interior. Historic Denver records two crane halls. The trusses, cranes and steel sash interpret historic photographs. Equipment retention and future uses are unknown.'},
  {title:'Locomotive Shop · Roofs',point:[614,1290],aim:[567,1240],orbit:151,bearing:-1.16,tilt:-.94,city:60,page:50,slide:30,note:'Roof profiles follow May–June 2020 lidar and Denver 2022 roofprints. The two long windowed roof structures are clerestory monitors. The narrower reuse concept omits later wings. Their fate is unresolved.'},
  {title:'10th & Osage · Bike hub',point:[728.65,756],aim:[726.85,767],city:111,note:'Denver identifies 10th and Osage as the main transfer hub. Racks, bikes, canopy and their exact positions illustrate the concept.'},
  {title:'Stadium · Parkway crossings',point:[512,912],aim:[626,912],orbit:183,bearing:1.39,tilt:-1.06,page:18,city:94,note:'Primary walking routes follow the August arrows through the gaps beside Station Park. Striping, landings and widths are illustrative. No signal plan is given.'},
  {title:'Baker Crescent Park',point:[866,2150],aim:[904,2060],orbit:321,bearing:-1.09,tilt:-.88,page:9,slide:11,city:79,ref:concept[1],note:'Park edges follow the concept. Lawns, paths and canopy are illustrative.'},
  {title:'Osage · Parking',point:[835,1998],aim:[699,2050],orbit:254,bearing:-1.18,tilt:-.86,page:19,slide:11,city:61,note:'Slide 11 shows a structure west of Osage and surface parking east. The eastern surface lot remains in slide 11. Denver discourages long-term lots at buildout. Decks, access and plantings are inferred.'},
  {title:'Baker · Mile High Line',point:[1112,2179],aim:[1092,2142],pitch:.04,page:53,slide:32,city:77,ref:concept[2],note:'Display car, picnic shade and planting interpret the Baker concept. Positions are estimates. The trail extension remains under study.'},
  {title:'Stadium · Promenade',point:[299,679],aim:[271,536],page:18,slide:9,orbit:179,tilt:-.91,bearing:.64,note:'The plaza links the north lawns, Station Park walks and South Lawn. Walk edges and planting approximate the diagrams. Entry gates and access hours are unresolved.'},
  {title:'6th · Bikeway',point:[553,1758],aim:[650,1779],page:17,city:86,orbit:112,tilt:-1.09,bearing:.22,note:'Burnham Parkway to Osage, beneath 6th. The map gives a corridor. The bend, side change, lane paint and crossing of Osage are illustrative.'},
  {title:'Wyandot–Vallejo · Parking',point:[-280,1212],aim:[-280,1110],page:65,slide:9,orbit:147,bearing:.17,tilt:-1.25,note:'Slide 9 shows interim surface parking. Slides 10–11 show a garage. The IMP shades this block for Phase 1 development. Decks, markings and capacity are unresolved.'},
]
export const city='../research/burnham_yard_small_area_plan_planning_board_dec2026.pdf'

// Interpretive source zones, independent of the approach point or bearing.
export function zone([u,v],above=u>=605&&u<622&&v>=1260&&v<=1310){
  if(v>1659&&v<1794&&u>500&&u<681&&(v>1736||u<517))return 42
  if(v>=593&&v<1157&&u>105&&u<465&&(v<779||v<1120&&u>135&&u<445))return 41
  if(v>=2118&&v<2330&&u>1048&&u<1195)return 40
  if(v>=2118&&v<2300&&u>=731&&u<=1048)return 38
  if(v>1836&&v<2118&&u>725&&u<1067||v>1983&&v<2227&&u>=616&&u<=686)return 39
  if(v>812&&v<1010&&u>465&&u<556)return 37
  if(u>717&&u<735&&v>743&&v<774)return 36
  if(v>=1149&&v<1193&&u>=580&&u<594)return 33
  if(v>=1169&&v<1193&&u>=564&&u<647)return 33
  if(v>=1193&&v<1386&&u>570&&u<647)return above?35:34
  if(u>=-330&&u<=-231&&v>=1002&&v<=1213)return 43
  if(u>=-781&&u< -720&&v>=1130&&v<1350)return 29
  if(u>=-382&&u< -233&&v>=1200&&v<1270)return 30
  if(u>=958&&u<1060&&v>=1265&&v<1330)return 31
  if(u< -525&&v>940&&v<1520)return 26
  if(u>= -525&&u< -260&&v>945&&v<1535)return 27
  if(u>=320&&u<391&&v>1283&&v<1320)return 32
  if(u>=230&&u<366&&v>=1321&&v<1418)return 28
  if(v>780&&v<1041&&Math.abs(u-(v<870?739:739+(v-870)*.26))<11)return 8
  if(v>1659&&v<=1750&&u>457&&u<515||v>1736&&v<=1750&&u>=515&&u<690||v>1750&&v<1890&&u>-890&&u<1375||v>=1890&&v<2340&&Math.abs(u-708)<27)return 24
  if(u>39&&u<134&&v>615&&v<1210)return 25
  if(u>100&&u<460&&v>1526&&v<=1730)return 13
  if(u>=77&&u<365&&v>1266&&v<1748&&(u<209||v>1428))return 22
  if(Math.abs(u-486)<36&&Math.abs(v-1395)<41)return 21
  if(u>=145&&u<215&&Math.abs(v-1248)<22)return 20
  if(Math.abs(v-1234)<40&&u<167&&u>-235)return 16
  if(Math.abs(u-37)<40&&v>=1340&&v<=1680)return 9
  if(Math.abs(v-21)<38&&u>=326&&u<=747)return 10
  if(Math.abs(v-273)<29&&u>=516&&u<=732)return 11
  if(Math.abs(v-1359)<35&&u>=787&&u<822)return 23
  if(Math.abs(v-1340)<34&&u>=822&&u<888)return 19
  if(Math.abs(v-786)<22&&u>644&&u<815)return 17
  if(Math.abs(v-1039)<22&&u>712&&u<841)return 18
  if(v>795&&v<1014&&Math.abs(u-(723+(v-915)*.253))<24)return 8
  if(v>1179&&v<1391&&u>=510&&u<=570)return 7
  if((v>1390&&v<1440&&u>490&&u<727)||(u>=727&&u<=1010&&Math.abs(v-(1400-(u-727)*.405))<24))return 15
  const near=(line,t)=>line.slice(1).some(([x,y],i)=>{
    const [a,b]=line[i]
    return v>=b&&v<=y&&Math.abs(u-a-(x-a)*(v-b)/(y-b))<t
  })
  if(near(mile,20))return 5
  let inside=false
  for(let i=0;i<boundary.length;i++){
    const [a,b]=boundary[i],[c,d]=boundary[(i+1)%boundary.length]
    if((b>v)!==(d>v)&&u<a+(v-b)*(c-a)/(d-b))inside=!inside
  }
  if(!inside)return 14
  if(near(parkway,v<692?67:24))return 4
  if(v<779)return 12
  if(u<464&&v<1415)return 6
  if(v<1035)return 3
  if(v<1174&&u>594&&u<745)return 0
  if(v<1391)return 1
  if(u>501&&v<1645)return 2
  return 13
}
