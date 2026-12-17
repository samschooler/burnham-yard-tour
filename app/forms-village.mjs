// Village massing read from the August IMP pp. 9/19, presentation pp. 7,
// 11, 23, 25 and 30. Setbacks estimated within p. 50 parcel envelopes.
// Values are illustrative floor indices, not a zoning or elevation schedule.
import {sites} from './plan.mjs'
const tier=(from,to,ring,extra={})=>({from,to,ring,...extra})
const base=(i,to,green=false)=>tier(0,to,sites[i][3],{green})
const nose=Array.from({length:11},(_,i)=>{
  const a=i*Math.PI/10-.12
  return [657.8+6*Math.cos(a),859+9*Math.sin(a)]
})
export const villageForms={
  0:[base(0,1,true),tier(1,2,[[594,1052],[645,1052],[645,1154],[594,1154]],{green:true}),
    tier(2,3,[[594,1052],[645,1052],[645,1140],[594,1140]],{core:[620,1097,15,23]})],
  1:[base(1,2,true),tier(2,5,[[669,1052],[713,1052],[720,1083],[697,1083],
    [697,1115],[731,1115],[737,1136],[737,1154],[669,1154]])],
  // Separate pale gabled ranges east of the shop. No identification as
  // retained historic steel additions. The pitch is a visual estimate.
  2:[{...base(2,2),gable:'north'}],
  3:[{...base(3,3),gable:'north'}],
  4:[{...base(4,3),gable:'east'}],
  5:[base(5,2)],6:[base(6,1)],7:[base(7,1)],
  9:[{...base(9,4),core:[556,1098,14,20]}],
  10:[base(10,2,true),tier(2,4,[[670,952],[687,944],[709,1025],[689,1025],[689,1010],[670,1010]])],
  11:[{...base(11,4),core:[633,1002,11,17]}],
  12:[{...base(12,3),core:[581,994,14,15]}],
  // Site 13 already has the pergola, planted roof and setback in park.mjs.
  14:[{...base(14,4),core:[575,829,13,16]}],
  15:[base(15,2,true),tier(2,4,[[619,807],[646,807],...nose,[645,856]])]
}
