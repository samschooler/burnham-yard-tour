// August 17 IMP pp. 9 and 19 show the same North End oblique. The latter
// reveals the courtyards behind the district label. In p. 50 UV, north
// points up-right in that view and east points down-right. Retain the gaps
// in plan.mjs even where the perspective suggests a continuous frontage.
// Setbacks, floor breaks and the treatment of green areas as planted decks
// are estimates. No clear upper cuts on 16, 17 or 19. The wide western
// return by 12th cannot be resolved within the narrow strip at 26.
import {sites} from './plan.mjs'

const tier=(from,to,ring,green=false)=>({ring,from,to,green})
const deck=(id,to)=>tier(0,to,sites[id][3],true)
const rect=(w,n,e,s)=>[[w,n],[e,n],[e,s],[w,s]]
const round=(v,r)=>Array.from({length:32},(_,i)=>{
  const a=i*Math.PI/16
  return [313+r*Math.cos(a),v+r*Math.sin(a)]
})

export const northForms={
  // South of 11th. A long bar above the east terrace, with the short
  // southern end of that terrace raised a second time.
  18:[
    deck(18,2),
    tier(2,4,[[536,550],[562,550],[562,620],[576,620],[576,646],
      [550,652],[536,638]],true),
    tier(4,6,[[536,550],[562,550],[562,644],[549,649],[536,636]])
  ],

  // West of Burnham Parkway. Both courts open toward the cylinders.
  // The southern arm of the northern court steps down at its end.
  20:[
    deck(20,1),
    tier(1,6,[[361,296],[440,296],[440,397],[361,397],
      [361,369],[412,369],[412,324],[361,324]]),
    tier(6,7,[[361,296],[440,296],[440,387],[412,387],[412,324],[361,324]])
  ],
  21:[
    deck(21,1),
    tier(1,6,[[361,421],[440,421],[440,516],[413,516],[413,513],
      [361,513],[361,487],[412,487],[412,448],[361,448]])
  ],

  // East of the parkway the fingers point toward the Mile High Line.
  // Keep the eastern ends just inside the taper of the two sites.
  22:[
    deck(22,1),
    tier(1,6,[[538,296],[593,296],[594,321],[562,321],
      [562,366],[597,366],[598,392],[538,392]])
  ],
  23:[
    deck(23,1),
    tier(1,6,[[541,415],[600,415],[601,442],[564,442],[564,488],
      [603,488],[604,516],[562,516],[562,514],[538,514],[538,428],[541,428]]),
    tier(6,7,[[538,428],[564,428],[564,488],[603,488],[604,516],
      [562,516],[562,514],[538,514]])
  ],

  // The paired drums sit north of the low broad roof in the western strip.
  // Their bases are schematic. Neither their supports nor the parallel
  // markings on the low roof are legible enough to model individually.
  24:[
    tier(0,1,rect(289,294,337,401),true),
    tier(1,5,round(324,19.5)),
    tier(1,5,round(377,21.5)),
    tier(0,3,[[295,405],[337,405],[337,519],[289,519],[289,443],[295,443]]),
    tier(3,4,rect(289,443,337,519))
  ],

  // The 13th Avenue return and taller parkway wing frame a planted
  // west-facing recess. Only the part inside the east parcel is modeled.
  25:[
    deck(25,3),
    tier(3,6,[[362,45],[440,45],[440,89],[434,89],[434,103],
      [408,103],[408,117],[440,117],[440,256],[397,256],[397,201],
      [391,201],[391,96],[362,96]],true),
    tier(6,7,[[366,55],[431,55],[431,96],[411,96],[411,86],[366,86]]),
    tier(6,8,[[392,122],[424,122],[424,168],[440,168],
      [440,254],[401,254],[401,199],[392,199]])
  ],

  // Opposite 25, two offset bars behind a lower series of planted steps.
  27:[
    deck(27,2),
    tier(2,3,[[539,45],[565,45],[565,112],[581,112],[583,140],
      [579,140],[580,164],[584,164],[586,193],[561,193],[561,258],
      [535,258],[535,173],[543,173],[543,156],[539,156]],true),
    tier(3,4,[[539,45],[565,45],[565,112],[581,112],[583,140],
      [565,140],[565,156],[539,156]],true),
    tier(3,4,[[543,164],[584,164],[586,193],[561,193],[561,258],
      [535,258],[535,173],[543,173]],true),
    tier(4,5,rect(539,45,565,156)),
    tier(4,6,rect(535,173,561,258))
  ]
}
