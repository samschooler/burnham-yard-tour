// 6th Avenue, increasing IMP p. 50 u toward the east.
// USGS 3DEP CO_DRCOG_2_2020, May–June 2020. Local EPT nodes include
// returns beyond the southern edge of surface.bin. Register with toPlan.
// Columns: u, flat-scene EB and WB heights (m), then observed EB, WB,
// north ground and south ground medians (m minus 1590, EPT datum unspecified).
// Windows |du| < 10 and |dv| < 3.5 about each mapped through carriageway.
// Class 17 for u 0–40 and 660–1260, class 2 pavement elsewhere. Class 2
// reference strips v [1774,1786) and [1845,1864) include slopes and ramps.
// Coverage varies, especially south of the deck. Values are rounded.
//
// Scene heights approximate deck-to-local-ground differences at CML,
// Osage and RTD. Smooth the intervening terrain reference, preserving
// the low roadway near u340 above the flat ground layer. These are top
// surfaces, not clearances. The western hold and eastern tie-ins are
// illustrative extrapolations, with no claim of a surveyed ramp profile.
const rows=[
  // u     scene EB/WB      observed EB/WB   ground N/S
  [-891,    .012,  .012],
  [-610,   8.562, 8.562],
  [-100,   8.562, 8.562],
  [   0,   9.10,  9.03,      7.85,  7.78,     .37,   .65],
  [  40,   9.35,  9.30,      7.62,  7.57,   -1.74, -1.72],
  [ 100,   7.89,  7.93,      6.59,  6.63,    4.33,  4.08],
  [ 160,   5.62,  5.58,      4.82,  4.78,    4.46,  3.01],
  [ 220,   2.88,  2.74,      2.48,  2.34,    1.01, -2.01],
  [ 280,    .71,   .46,       .51,   .26,     .07, -2.10],
  [ 310,    .09,   .09,       .05,  -.09,    -.24, -1.38],
  [ 330,    .09,   .09,      -.14,  -.32,    -.48,  -.84],
  [ 340,    .09,   .09,      -.17,  -.34,    -.53,  -.85],
  [ 350,    .09,   .09,      -.14,  -.31,    -.50,  -.85],
  [ 360,    .09,   .09,      -.08,  -.24,    -.44,  -.85],
  [ 400,    .39,   .35,       .39,   .35,     .20,  1.28],
  [ 460,   1.76,  1.79,      2.06,  2.09,    1.90,  1.34],
  [ 520,   3.62,  3.68,      4.12,  4.18,    3.72,  4.21],
  [ 580,   5.54,  5.53,      6.24,  6.23,    3.44,   .39],
  [ 625,   6.81,  6.72,      7.81,  7.72,    4.23,  3.82],
  [ 660,   7.92,  7.68,      9.18,  8.94,     .97,  1.69],
  [ 720,   8.35,  8.50,     10.89, 11.04,    3.11,  2.72],
  [ 780,   8.78,  8.90,     12.08, 12.20,    3.09,  3.18],
  [ 800,   8.84,  8.96,     12.15, 12.27,    3.38,  3.15],
  [ 840,   8.72,  8.84,     12.02, 12.14,    3.47,  3.08],
  [ 900,   8.59,  8.79,     11.74, 11.94,    3.03,  3.01],
  [ 960,   8.31,  8.50,     11.51, 11.70,    3.50,  3.01],
  [1020,   7.75,  7.96,     11.20, 11.41,    3.45,  3.54],
  [1080,   6.99,  7.16,     10.84, 11.01,    3.77,  4.43],
  [1140,   6.48,  6.65,     10.48, 10.65,    4.02,  4.18],
  [1200,   6.05,  6.22,     10.12, 10.29,    3.91,  4.04],
  [1260,   4.59,  4.71,      9.77,  9.89,    5.19,  5.17],
  [1300,   3.012, 2.812,     9.54,  9.59,    8.07,  7.60],
  [1370,    .212,  .012],
  [1375,    .012,  .012]
]

export const knots=rows.map(([u])=>u)

// Index 0 eastbound, 1 westbound, in sixth.mjs freeway order.
export function profile(u,index){
  const col=index+1
  if(u<=knots[0])return rows[0][col]
  const i=knots.findIndex(x=>x>u)
  if(i<0)return rows.at(-1)[col]
  const a=rows[i-1],b=rows[i]
  return a[col]+(b[col]-a[col])*(u-a[0])/(b[0]-a[0])
}
