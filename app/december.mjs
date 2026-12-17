import {highlight} from './passages.mjs'
import {city} from './plan.mjs'

// Page numbers match the local PDF. Map symbols and rendering details carry
// different levels of certainty from the policy text on neighboring pages.
const topics = [
  ['Original maps', [
    [26, 'Existing walkshed and missing sidewalks'],
    [49, 'Manufacturing and production areas'],
    [53, 'Innovation and flex districts'],
    [58, 'Cultural storytelling and historic markers'],
    [76, 'Community and ecological corridors'],
    [86, 'Bike facilities and pedestrian priorities'],
    [88, 'Future street types'],
    [90, 'Mile High Line and Burnham Parkway'],
    [94, 'Intersection safety and crossings'],
    [97, 'Transit routes, stops and station options'],
    [104, '8th Avenue and South Platte River'],
    [106, '13th Avenue and RTD'],
    [108, '13th Avenue and Zuni'],
    [110, 'Osage and 10th Avenue'],
    [112, '3rd Avenue and South Osage']
  ]],
  ['Plan status and neighborhood changes', [
    [1,'December Planning Board draft'],
    [13,'Sequence and October concept','Separate IMP and rezoning reviews follow plan adoption. DURA and community benefits work extends into 2027.'],
    [4,'Mestizaje at 10th & Osage','Photograph of Emanuel Martinez at the station. See p. 111 for the preservation concept.'],
    [64,'Camp Weld at 8th and Vallejo','The 1934 marker is documented here. Future commemoration depends on Tribal consultation.'],
    [66,'Energy infrastructure and performance'],
    [16,'Tribal history and voices'],
    [20,'Camp Weld and early rail history'],
    [21,'La Alma mural and purchase timeline'],
    [30,'Community engagement'],
    [36,'Policy and implementation','Some zoning recommendations contemplate legislative changes.'],
    [43,'800 block of Navajo and Mariposa','General Urban replaces District on the context map.'],
    [45,'Future places','Navajo shifts to High-Medium and Mariposa to Low-Medium residential. Xcel reuse depends on utility needs and approvals. Quivas remains Innovation/Flex with Community Center under consideration.'],
    [52,'Employment and industrial areas'],
    [60,'Historic anchors','The city recommends reuse of the Locomotive Shop, Turntable Pit and Gantry Crane. August phasing names only the shop and turntable.'],
    [61,'Heights, event lighting and tailgating','The view-plane change is under consideration. The city favors active frontages and permanent event infrastructure and opposes long-term surface parking at build-out.'],
    [102,'How to read the focus areas','Illustrations show possibilities. The Rio Grande and Ellsworth spread in the contents is absent from the December body.'],
    [116,'Implementation','The stadium and enabling infrastructure target 2031. Later vertical development has no fixed completion date.']
  ]],
  ['Landscape, lighting and access', [
    [70,'Trail connections','This diagram and p. 79 indicate a possible continuation toward 1st. Page 76 shows 3rd. Page 77 calls for further study.'],
    [72,'Green infrastructure and drainage'],
    [78,'Canopy and spacing','The plan aspires to 30% canopy, with trees about 25–35 ft apart. The river illustration references the citywide 20% goal.'],
    [79,'Parks and trails'],
    [81,'Seating and lighting','The plan describes 12–16 ft pedestrian lights and seating about every 300–500 ft. Locations are illustrative.'],
    [82,'Noise and quiet zones'],
    [98,'First and last mile','Station hubs would support bike and scooter transfers.'],
    [99,'Industrial access']
  ]],
  ['Crossings, signals and stop signs', [
    [84, 'RTD · 8th through 11th',
      'The number, locations, modes and designs remain open. Studies cover both at-grade and separated crossings. Changes require a formal Public Utility Commission process.'],
    [94, 'Read the safety map',
      'Orange circles flag safety improvements. Blue arrows mark walking and biking crossings. Orange arrows indicate grade separation. These pages assign no traffic lights or stop signs to individual junctions.'],
    [94, 'Intersection improvement areas',
      'Look for markers along Colfax, 13th, Mulberry, 8th, 7th, 6th, 5th, 3rd, 1st, Ellsworth, Bayaud and Alameda. The map gives no individual treatment schedule.'],
    [89, 'Residential street example',
      'The street type description includes traffic calming and signalized crosswalks with high-visibility markings.'],
    [93, 'M3.A–B · Turns and crossings',
      'Evaluate dedicated left-turn signals and enhanced crossings at major junctions, especially on the High Injury Network and at rail. Improve midblock crossings. Buffer and light industrial sidewalks, mark crossings clearly and reroute trucks where needed.'],
    [93, 'M3.D–F · Speeds and rail safety',
      'Calm traffic and deter shortcuts near schools, parks and homes. Options include speed tables, raised crosswalks, chicanes, speed cameras, radar speed signs and school zones. Update rail crossings as needs change. Respect historic streetscapes.']
  ]],
  ['Walking, cycling and the Mile High Line', [
    [85, 'Everyday access',
      'Close sidewalk and bike network gaps across the highway, river and rail barriers. Connect neighborhoods, schools, shops and transit on ordinary days and during events.'],
    [76, 'Trail network',
      'The map distinguishes primary and secondary links. Follow 13th, 12th, 8th, 3rd and Bayaud to see how routes meet the river, parkway and rail corridor.'],
    [77, 'Q3.A–B · Trail connections',
      'Prioritize 13th, 8th, 3rd and Bayaud. Link the 5280 Trail from Mariposa west to the Mile High Line via 10th–13th. Study alignment, feasibility and phasing south to 3rd and beyond with property owners.'],
    [90, 'Mile High Line concept',
      'A tree-lined walking and cycling trail follows former freight tracks west of RTD. The view shows parallel paths and planting beside rail. The city is interested in longer links to Santa Fe Yards and Ball Arena.'],
    [77, 'Q3.C–F · Parks and shade',
      'Site parks near walking routes and crossings using five-minute residential and ten-minute nonresidential walksheds. Include play spaces, dog relief areas and a public off-leash park. Line parkways and promenades with double tree rows, low-water planting and stormwater features.'],
    [86, 'Bike and pedestrian routes',
      'Solid and dotted blue lines distinguish bike facilities and walking priorities. Check the map for 7th, the Santa Fe and Kalamath corridors, north–south links and routes beyond the site.'],
    [87, 'M1 · Accessible streets',
      'Redesign key routes, fill sidewalk gaps to ADA and PROWAG standards and widen busy sidewalks. Continue 3rd, 8th and 13th across district boundaries. Connect directly to the South Platte River and Cherry Creek trails.']
  ]],
  ['Street types and Burnham Parkway', [
    [88, 'Proposed classifications',
      'Burnham Parkway becomes a mixed-use arterial. Zuni, 8th, Osage south of 8th and 3rd are mixed-use collectors. East of Kalamath, 3rd becomes local. Osage from Colfax to 10th becomes a residential collector.'],
    [88, 'Turntable Lane · 7th to 10th',
      'The city proposes a low-speed shared street with pedestrian priority. The map also shows a shared connection west toward CoCo.'],
    [89, 'Street design examples',
      'Main streets favor wide sidewalks and fewer driveways. Mixed-use streets limit driveway conflicts. Planting buffers people from vehicles and industrial freight. Festival streets can close for markets or events.'],
    [90, 'Parkway connections',
      'The diagram links Rio Court to Auraria via 5th or 7th and downtown via Curtis. It shows a 6th Avenue interchange and a possible northbound I-25 exit to Quivas.'],
    [91, 'Broncos concept · 13th to 6th',
      'The 90-foot landscaped median from 13th to 10th doubles as event tailgating space. A narrower tree-lined median continues south toward 6th.'],
    [91, 'City vision · Rio Court and Quivas',
      'Extend north toward Auraria and south via Quivas toward I-25. Explore a Valverde link across mainline rail, I-25 and the river. Include shaded sidewalks, efficient lighting, varied paving, stormwater planting, bicycle and transit links.']
  ]],
  ['8th Avenue, 6th Avenue and the river', [
    [86, '8th · East and west crossings',
      'Provide safe walking and cycling access at RTD. The elevated multimodal overpass farther west crosses the Consolidated Main Line (CML).'],
    [94, '8th · Rail and transfers',
      'The map labels the existing CML overpass and marks a potential transit and rideshare site at Wyandot. The RTD crossing symbol leaves its grade open.'],
    [92, 'M2 · Corridor changes',
      'Add walking, cycling and bus facilities on 8th across I-25. Improve crossings and edges on 6th while accommodating freight. Study 6th at Kalamath and Santa Fe, and two-way operation on 6th and 8th between Lincoln and Kalamath.'],
    [104, 'River gateway map',
      'Widen sidewalks and protect cycling space. Improve trail access and shade across the river gateway. The map distinguishes the river bridge, I-25 underpass, CML overpass and north–south pedestrian links beside the tailgating area.'],
    [105, 'River bridge concept',
      'The eastward view shows a protected two-way bike path, raised planters, pedestrian space, a high-visibility crossing, signs and an east-bank trail. Link Frog Hollow and Phil Milstein parks with Burnham Yard.']
  ]],
  ['Colfax, 13th Avenue, 12th and Zuni', [
    [87, 'M1.E–G · Colfax and 13th',
      'Improve streetscapes, lighting, signs and crossings at the 5th Street underpass and at-grade Osage crossing. Explore narrower lanes under Colfax and two-way travel on 13th from Mariposa to Speer.'],
    [86, '5th Street to Rio Court',
      'The map highlights crossing and streetscape improvements on this approach to Auraria. It also marks the proposed 12th Avenue pedestrian underpass.'],
    [94, 'Rail crossings map',
      'The map proposes elevated RTD tracks over 13th and a pedestrian underpass at 12th. It also marks a separate grade-separated crossing at 13th and the CML.'],
    [106, '13th · Existing and proposed',
      'Keep 13th at ground level with RTD overhead. This map labels the existing CML crossing at grade. Connect to Auraria via Rio Court and Shoshone and to the 5280 Trail at Mariposa.'],
    [107, '13th · RTD concept',
      'Link the river, Cherry Creek and 5280 trails. The rendering shows a raised crosswalk, elevated bike path, drainage planters and lit underpass with murals. Prioritize protected movements and continuous sidewalks.'],
    [108, '13th · Zuni map',
      'Make Zuni a north–south cycling priority. Connect to the river trail and improve crossings along 13th through the I-25 underpass. The map also marks a walking link on Umatilla.'],
    [109, '13th · Zuni concept',
      'Widen and green the corridor. The view shows a high-visibility crossing, elevated bike path, shaded pedestrian space and trail signs. Adapt curb use for parking, loading, transit, walking and cycling.']
  ]],
  ['10th and Osage station', [
    [110, 'Station connections map',
      'Extend 10th west into the district and Osage south to Crane’s Landing at 9th. The map shows crossing ideas at the station and to its south. The rail study on p. 84 still applies.'],
    [111, 'Station plaza concept',
      'Protect turns and crossings and continue sidewalks. Connect bus and rail with bike and scooter parking and signs. The view shows a shared street, rideshare drop-off, curb parking, trees and a market plaza.']
  ]],
  ['3rd Avenue, Baker and Bayaud', [
    [93, 'M3.E1–E2 · Proposed separations',
      'Advance rail grade separations at Santa Fe and Kalamath near Bayaud. Pursue walking and cycling bridges over I-25 and the South Platte at 3rd and Bayaud.'],
    [112, '3rd · Osage and Valverde map',
      'Connect Baker to 2nd in Valverde via a bridge south of the wastewater building with river trail access. The map shows north–south links at Quivas, Osage, Mariposa and Lipan, a trail extension and an RTD underpass.'],
    [113, '3rd · Street and bridge concept',
      'Improve the rail, Kalamath and Santa Fe crossings while keeping freight access. The view shows an accessible bridge over highway, freight rail and river, protected two-way cycling, striping, angled parking, planters, signs and walking space.'],
    [95, 'M4.F · Baker traffic',
      'Discourage through traffic on 3rd. Explore eastbound access limits at Santa Fe and westbound limits at Broadway. Steer event traffic toward 6th and Alameda.']
  ]],
  ['Transit, curbs and event access', [
    [97, 'Transit access map',
      'See bus routes and stops, East Colfax rapid transit, Auraria West, Colfax at Auraria, 10th & Osage, Alameda, potential W Line station areas and the future CoCo event stop.'],
    [96, 'M5.A–D · RTD service',
      'Review routes and frequency, protect rail capacity and prioritize buses. Add accessible pads, lighting, crossings and shelters. Explore a W Line connection through shared tracks, a new station or Auraria West shuttles.'],
    [96, 'M5.E–G · Event transit',
      'Coordinate a Colorado Connector station for at least major events and support development nearby. Stage buses away from homes, expand event service and explore transit benefits with tickets and employment.'],
    [93, 'M3.C · Crowd management',
      'Plan car-free zones, walking and cycling routes and wayfinding at underpasses and rail crossings. Separate travel flows and limit event shortcuts through residential areas.'],
    [95, 'M4 · Parking and construction',
      'Coordinate neighborhood permits, loading, parking, transit and active travel on ordinary and event days. Phase improvements with development. Explore district pricing, shared parking, supply limits and shuttles. Require secure bike parking, plan EV charging and manage construction routes and staging.']
  ]]
]

export function inventory(container) {
  const doc = container.ownerDocument
  const nav = doc.createElement('nav')
  nav.setAttribute('aria-label', 'December 2026 Burnham Yard mobility sources')
  const intro = doc.createElement('p')
  intro.textContent = 'Denver’s December 2026 Planning Board draft uses the October Broncos concept. Designs can change. Rail crossings from 8th to 11th remain under study. Links open the PDF in a new tab.'
  nav.append(intro)
  for (const [title, entries] of topics) {
    const group = doc.createElement('details')
    const summary = doc.createElement('summary')
    summary.textContent = title
    group.append(summary)
    for (const [page, label, note] of entries) {
      const link = doc.createElement('a')
      link.href = highlight(city + '#page=' + page,label)
      link.target = '_blank'
      link.rel = 'noopener'
      link.textContent = label + ' · p. ' + page + ' ↗'
      if (note) {
        const entry = doc.createElement('p')
        entry.append(link, note)
        group.append(entry)
      } else group.append(link)
    }
    nav.append(group)
  }
  container.append(nav)
}
