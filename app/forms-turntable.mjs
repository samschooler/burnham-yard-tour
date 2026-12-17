// August 2026 IMP pp. 9 and 19 (same oblique concept), checked against
// the street edges and roof divisions on p. 50. UV in plan.mjs crop space.
// In the oblique views north runs up-right and east down-right. The green
// exposures inform roof treatment, not planting design. Heights, setbacks,
// hidden edges and curve interpolation are inferred within sites[28..33].
// No additional height for the small, indistinct rooftop rectangles.
function curve(a,b,c,d,n){
  return Array.from({length:n+1},(_,i)=>{
    const t=i/n,s=1-t
    return a.map((x,j)=>s*s*s*x+3*s*s*t*b[j]+3*s*t*t*c[j]+t*t*t*d[j])
  })
}

// The east frontage of Turntable Green is a crescent with a lower apron
// on 7th. Follow the two p.50 arcs, narrowing them where the site's inner
// chords or outer edge are tighter. The short green north end stops low.
const inside=[
  ...curve([670,1581],[706,1569],[726,1538],[726,1505],10),
  ...curve([726,1505],[726,1483],[717,1464],[700,1450],6).slice(1)
]
const outside=[
  ...curve([695,1436],[721,1448],[739,1476],[739,1505],8),
  ...curve([739,1505],[739,1549],[711,1586],[670,1598],11).slice(1)
]
const inner=inside.slice(0,-2),outer=outside.slice(3)

// Southwest corner beyond 7th, where p.50 rounds the block along the
// planted edge. The inside of the high west wing opens to the south.
const bend=curve([541,1734],[526,1717],[522,1702],[522,1683],7)
const returnBend=curve([549,1686],[549,1704],[553,1714],[562,1725],5)

export const turntableForms={
  // Northwest of the green. The narrow terrace faces the cross street.
  28:[
    {from:0,to:1,green:true,ring:[[516,1435.5],[561,1443],[594.5,1472.5],[586,1492],[516,1492]]},
    {from:1,to:3,ring:[[516,1435.5],[561,1443],[594.5,1472.5],[580,1485],[516,1485]]}
  ],
  // Southwest of the green. Recess the upper arc behind the planted rim.
  29:[
    {from:0,to:2,green:true,ring:[[519,1534],
      ...curve([584,1534],[592,1557],[607,1571],[630,1579],8),
      [630,1612],[623,1619],[519,1619]]},
    {from:2,to:5,ring:[[519,1544],
      ...curve([576,1544],[583,1566],[598,1580],[620,1587],8),
      [620,1613],[614,1619],[519,1619]]}
  ],
  30:[
    {from:0,to:1,green:true,ring:[...inside.slice(-3),[673,1448],[695,1436],...outside.slice(1,4)]},
    {from:0,to:1,ring:[...inner,...outer.slice(0,9),[739,1549],[755,1549],[766.5,1621],[670,1621]]},
    {from:1,to:5,ring:[...inner,...outer]}
  ],
  // Along the Mile High Line. The northern wedge in the perspective
  // extends beyond this envelope. Retain only its in-site tip, separated
  // from the long oblique bar by the pictured green roof.
  31:[
    {from:0,to:1,green:true,ring:[[752,1460.5],[788.5,1418],[794,1418],[846.5,1624],[795,1624]]},
    {from:1,to:3,ring:[[752,1460.5],[788.5,1418],[794,1418],[796,1427],[755,1470]]},
    {from:1,to:4,ring:[[756,1475],[808,1475],[846.5,1624],[795,1624]]}
  ],
  // The southern pair read as a perimeter block with planted court and
  // a separate, skewed bar along the trail. Preserve their visible gap.
  32:[
    {from:0,to:1,green:true,ring:[[680,1663],[783,1663],[783,1735],[680,1735]]},
    {from:1,to:3,ring:[[684,1663],[783,1663],[783,1735],[680,1735],[680,1712],[684,1712]],
      holes:[[[710,1683],[710,1712],[757,1712],[757,1683]]]},
    {from:3,to:4,ring:[[680,1712],[762,1712],[762,1735],[680,1735]]},
    {from:0,to:1,green:true,ring:[[791,1663],[831,1663],[849,1720],[849,1735],[800,1735]]},
    {from:1,to:4,ring:[[791,1663],[831,1663],[845,1716],[849,1721],[849,1735],[811,1735]]}
  ],
  // West of the north-south street, a U open toward 6th. The west
  // return rises above the two lower wings in both oblique views.
  33:[
    {from:0,to:1,green:true,ring:[[522,1665],[627,1665],[627,1734],...bend]},
    {from:1,to:3,ring:[[522,1665],[627,1665],[627,1734],[599,1734],[599,1686],...returnBend,...bend]},
    {from:3,to:4,ring:[[522,1665],[549,1665],...returnBend,...bend]}
  ]
}
