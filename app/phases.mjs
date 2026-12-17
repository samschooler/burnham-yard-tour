import {paintStalls} from './stalls.mjs'
// August 12 community presentation, slides 9/10/11. These are cumulative
// snapshots, not a construction sequence. A bit represents visibility in a
// particular illustration. IDs refer to plan.mjs, not city building records.
export const snapshots={'1':1,'2-3':2,full:4}
export const initial=[0,1,2,3,4,5,6,7,8,19,24,28,30,31,38,41,43]
export const middle=[9,10,11,12,13,14,15,16,17,18,29,32,33,42]
export const siteStages=id=>initial.includes(id)?7:middle.includes(id)?6:4
export function visibleAt(item,stage=4){
  return !!((item.stages??7)&stage)
}
export function collisionSet(records,stage,detailed){
  return records.filter(r=>!r.bottom&&visibleAt(r,stage)&&(r.detailed===undefined||r.detailed===detailed))
}

// Paved parcels on slides 9–10. Keep within the developable envelopes.
// No inference of driveway positions, numbers of spaces or fees.
export const lots=[9,16,17,18,20,21,22,23,25,26,27,29,32,33,36,39,42]
export const temporaryFields=[
  [[110,1572],[136,1527],[454,1527],[454,1624],[431,1684],[389,1725],[135,1725],[110,1710]],
  [[536,550],[607,550],[620,628],[627,644],[536,676]],
  [[536,688],[626,658],[650,775],[550,775]]
]
// Combine future building pads within the large gray fields on slide 9.
// The two eastern halves flank the diagonal pedestrian connection.
export const northFields=[
  [[262,161],[334,161],[334,45],[440,45],[440,255],[262,255]],
  [[535,45],[575,45],[582,111],[592,258],[535,258]],
  [[361,296],[440,296],[440,516],[361,516]],
  [[538,296],[594,296],[605,516],[538,516]]
]
export function interimLots({sites,xy,cap,quad,setStage}){
  function lot(ring,stages,paint=true){
    setStage(stages)
    cap(ring.map(xy),.041,[.475,.484,.48])
    if(paint)paintStalls(quad,ring,.041)
  }
  for(const ring of temporaryFields)lot(ring,1)
  for(const ring of northFields)lot(ring,3)
  // South End gets smaller parking parcels once the dividers arrive.
  for(const id of [36,39])lot(sites[id][4].pad,2)
  for(const id of [29,32,33])lot(sites[id][3],1)
  // Unlabeled forecourt beside Village Center stays unmarked.
  lot(sites[9][3],1,false)
  setStage(7)
}
