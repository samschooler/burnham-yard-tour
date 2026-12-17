// Approximate registration of Exhibit 5.01, IMP second submission, PDF p. 50.
// pdftoppm -singlefile -scale-to 6000, then subtract [1640,815]. Coordinates
// outside the 940x1660 crop are intentional. This is a conceptual illustration,
// with no surveyed control, parcel precision or assurance of proposed siting.
import {localFrame} from './geometry.mjs'

// Existing road centerline crossings outside the plan boundary. Each row:
// Protomaps road name, West avenue, [longitude,latitude], [crop x,crop y].
// Map pixels are visual midlines of gray road bands on the full PDF page.
// See registration-test.mjs for independent road and held-out checks.
export const controls=[
  ['Umatilla Street','13th',[-105.012361,39.73691037],[-143,21]],
  ['Tejon Street','9th',[-105.01123075,39.731051],[2,959]],
  ['North Mariposa Street','12th',[-105.00283122,39.735294],[1038,276]],
  ['North Lipan Street','7th',[-105.00160712,39.72731725],[1195,1553]],
  ['North Kalamath Street','4th',[-105.000184,39.72252388],[1375,2320]],
  ['North Osage Street','3rd',[-105.005592,39.720936],[704,2580]]
]

// Least-squares translation, rotation and one uniform scale. Convert local
// north to image down first. No warping or adjustment to proposed objects.
const frame=localFrame([-105.006,39.73])
function xy(ll) {
  const [east,north]=frame.project(ll)
  return [east,-north]
}
const rows=controls.map(([,,ll,p])=>[...xy(ll),...p])
const [x0,y0,u0,v0]=rows[0].map((_,i)=>rows.reduce((s,r)=>s+r[i],0)/rows.length)
let dot=0,cross=0,norm=0
for(const [x,y,u,v] of rows) {
  dot+=(x-x0)*(u-u0)+(y-y0)*(v-v0)
  cross+=(x-x0)*(v-v0)-(y-y0)*(u-u0)
  norm+=(x-x0)**2+(y-y0)**2
}
const a=dot/norm,b=cross/norm
export const pixelsPerMetre=Math.hypot(a,b)
export function toPlan(lonLat) {
  const [x,y]=xy(lonLat)
  return [u0+a*(x-x0)-b*(y-y0),v0+b*(x-x0)+a*(y-y0)]
}

// The 2020 relief grid shares the 2022 subset's local tangent frame.
const reliefFrame=localFrame([-105.0062911544385,39.73274692927595])
export function fromPlan([u,v]){
  const east=x0+((u-u0)*a+(v-v0)*b)/(a*a+b*b)
  const south=y0+((v-v0)*a-(u-u0)*b)/(a*a+b*b)
  return frame.unproject([east,-south])
}
export function planToRelief(point){
  return reliefFrame.project(fromPlan(point))
}
