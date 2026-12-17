// August 17, 2026 IMP only. Match the PDF page and the feature or view title.
// Specific titles precede broader topics. Leave diagram-only references alone.
export const impQuotes = [
  [9, /Four proposed districts/i, "Locomotive Shop, retail, commercial, hospitality"],

  // Street network
  [13, /6th (?:Avenue|Ave)|6th · Osage|interchange/i, "signalization or a roundabout intersection being considered"],
  [13, /Bridge restriping|Main Line bridge|8th over the CML/i, "existing bridge structure without widening it"],
  [13, /West viaduct approach|South Platte|River gateway|West trail ramp|Wyandot|I-25 underpass/i, "connecting to the South Platte River"],
  [13, /South Lawn|Stadium Commons|land ?bridge|tunnel|West approach cut|Eastern bridge descent/i, "proposed landbridge that seamlessly connects the South Lawn"],
  [13, /East approach cut|8th & Burnham|west of Burnham/i, "8th Avenue widens to 3 lanes"],
  [13, /east of Burnham|8th.*(?:light rail|RTD)/i, "a safe at-grade crossing of the RTD Light Rail"],
  [13, /8th Avenue/i, "8th Avenue varies in character along its length"],
  [13, /Pedestrian priority|Turntable Lane|shared (?:street|roadway)/i, "envisioned as 2-lane, curbless shared streets"],
  [13, /Roundhouse Way|secondary connector/i, "Roundhouse Way and the secondary connector streets"],
  [13, /Burnham Parkway/i, "Burnham Parkway is planned as a 4-lane street"],

  // Pedestrian and bicycle connections and offsite improvements
  [14, /13th.*(?:rail|RTD|bridge|crossing)|elevated RTD/i, "Grade separation of 13th Avenue at the RTD tracks"],
  [14, /12th|promenade|pedestrian underpass/i, "A pedestrian underpass at 12th Avenue"],
  [14, /event day|event-day|closure|(?:9th|10th).*crossing/i, "at the 9th and 10th Avenue crossings is temporarily closed"],
  [14, /at-grade|rail crossing|8th.*RTD|crossings/i, "are provided at 8th, 9th, and 10th Avenues"],
  [14, /Mile High Line|multi-use trail/i, "a signature multi-use trail for walking and biking"],
  [14, /South Platte|West trail ramp/i, "link the site to the South Platte River Trail"],
  [14, /6th|expressway ramps/i, "Relocation of the 6th Avenue Expressway ramps"],
  [14, /Osage Station|10th & Osage/i, "anchors the site’s pedestrian network"],
  [14, /Burnham Parkway/i, "Burnham Parkway serves as the site’s primary north-south connector"],

  // Open space descriptions accompanying the plans
  [49, /East lawn edge|South recreation area|Stadium Commons/i, "flexible spaces for everyday activity and game-day gathering"],
  [49, /open space requirement/i, "meet the 10% public open space requirement"],
  [51, /South Parkway|southern median|Parkway median/i, "A 20-foot-wide tree-planted median"],
  [51, /tailgat/i, "and collegiate quad-like tailgating"],
  [51, /Burnham Parkway|North Parkway|parkway lawn/i, "A generous 90-foot-wide, tree-lined lawn"],
  [52, /Village Piazza|Village Center (?:plazas|passage)|Switchyard Alley|shared alleys/i, "piazzas, intimate shared-use alleys"],
  [52, /Children at play|play areas/i, "fountains, children’s play areas"],
  [52, /Shade trees|shaded groves/i, "spaces may include shaded groves"],
  [52, /caf[eé] patio/i, "children’s play areas, and café patios"],
  [53, /Eastern recreation trail|Colorado Trails|Southern trail|Mile High Line/i, "recreational trails will connect surrounding neighborhoods"],
  [53, /pollinator|water quality|detention/i, "integrated water quality and detention"],
  [54, /Event (?:area|tents|gathering)|Game-day gathering|tailgat/i, "a vibrant setting for tailgating"],
  [54, /Stadium Commons promenade|Lawn planting/i, "paths will ascend through distinctly Colorado plantings"],
  [54, /West stadium plaza|Southwest stadium edge/i, "between naturalistic and formal landscapes"],
  [54, /Everyday recreation lawn/i, "everyday play and recreation"],
  [54, /Stadium Commons|South Lawn|8th.*Burnham/i, "Extending south over 8th Avenue"],

  // The phasing diagrams locate individual parcels. The text describes timing and reuse.
  [65, /Shop forecourt|Locomotive Shop|Village Center|East of the parkway|turntable reuse/i, "Stadium, adaptive reuse of the historic Locomotive Shop and Turntable"],
  [65, /Proposed (?:Broncos )?stadium|stadium phasing/i, "the horizontal infrastructure necessary to support the stadium"],
  [65, /South End phasing|future phases|Roundhouse Way/i, "Future phases will build upon the foundation established"],
  [65, /development phases|phasing overview|Infrastructure Master Plan/i, "Burnham Yard is anticipated to develop incrementally over time"],
]
