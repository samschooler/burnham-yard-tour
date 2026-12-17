// Page-local, reviewed targets. Chromium can search the whole PDF, so
// each selection must be distinct in that edition, not just on the page.
import {citationURL} from './publisher.mjs'
import {city,imp} from './plan.mjs'

import {cityQuotes} from './quotes-city.mjs'
import {mobilityQuotes} from './quotes-mobility.mjs'
import {impQuotes} from './quotes-imp.mjs'
import {historyQuotes} from './quotes-history.mjs'
const camp=[
  [/Camp Weld Civil War/i,'barracks and training grounds were'],
  [/Camp Weld Peace/i,'gathered at Camp Weld to']
]
export const passages=new Map([
  [city,[
    ...cityQuotes,...mobilityQuotes,
    ...camp.map(row=>[20,...row]),
    [20,/Camp Weld Abandoned/i,'Milleson purchased the land under the']
  ]],
  [imp,impQuotes],
  ['../research/historic-denver-burnham-yards-research-report-2017.pdf',[
    ...historyQuotes,
    [21,/Steel sash/i,'steel industrial-sash windows on the 1924 Backshop'],
    [21,/still standing|Square Moon/i,'six surviving historic buildings and three structures'],
    [22,/Coach Shop/i,'The roof is a shallow-pitched cross-gable'],
    [22,/Foreman/i,'The hipped roof is a moderate'],
    [23,/entrance|shop doors/i,'locomotive doorways on the north and south elevations'],
    [23,/pilasters/i,'It is constructed of load-bearing brick walls'],
    [23,/parapet/i,'48-foot high (at highest eave)'],
    [23,/East elevation/i,'added two large pre-engineered steel additions on the east'],
    [23,/bridge crane/i,'two huge bays each served by an overhead crane'],
    [23,/trolley|hook/i,'to lift an entire steam locomotive'],
    [23,/truss/i,'open span interior and generous'],
    [23,/backshop|dimensions/i,'originally 168 feet by 436 feet in footprint'],
    [33,/clerestory|shallow roof|inventory/i,'Shallow Roofs with Clerestory Monitor']
  ]],
  ['../research/cdot-ctio-burnham-yard-transportation-planning-study-final-2024.pdf',[
    [4,/acquires/i,'CTIO acquired the Burnham Yard property'],
    [4,/planning study/i,'study explored options for rail corridor'],
    [17,/straight platform/i,'avoid designing a proposed/future platform on a curve'],
    [17,/platform|CoCo|CDOT/i,'length for a FRPR platform is 700 feet'],
    [20,/Consolidated Main Line/i,'enough additional benefit to consider a new CML alignment']
  ]],
  ['../research/2026-01-20-summary-of-burnham-yard-environmental-site-investigations-final-for-distro_2374.pdf',[
    [1,/environmental|demolish/i,'Twenty of these buildings and associated sheds and structures were demolished'],
    [1,/due diligence|state pre/i,'State of Colorado did its own due diligence in 2020']
  ]],
  ['../research/burnham_yard_small_area_plan_public_review_draft.pdf',[
    ...camp.map(row=>[11,...row]),
    [11,/Camp Weld Abandoned/i,'homestead claim and turned the ruins'],
    [11,/Hunt.s Addition/i,'Alexander Cameron Hunt homesteaded'],
    [11,/Lake Archer/i,'Platte that widened into Lake Archer'],
    [11,/Camp Weld Marker/i,'marker today at 8th & Vallejo'],
    [11,/Viaduct/i,'8th Avenue Viaduct constructed'],
    [11,/Last Camp Weld/i,'The final structure from the camp'],
    [11,/Diesel-Shop Additions/i,'The flood of June 16, 1965']
  ]]
])

export function highlight(href,subject=''){
  return citationURL(passage(href,subject))
}
function passage(href,subject){
  const [file,fragment]=href.split('#')
  if(!/^page=\d+$/.test(fragment))return href
  const page=Number(fragment.slice(5))
  const row=passages.get(file)?.find(([p,match])=>p===page&&match.test(subject))
  if(!row)return href
  // Encode the text directive's own delimiters as well as URL delimiters.
  return href+':~:text='+encodeURIComponent(row[2]).replaceAll('-','%2D')
}
export function linkPassages(root){
  for(const a of root.querySelectorAll('a[href*=".pdf#page="]')){
    const subject=[a.textContent,a.closest('article')?.querySelector('h4,h2,h3')?.textContent].join(' ')
    const href=a.getAttribute('href')
    const next=highlight(href,subject)
    if(href!==next)a.setAttribute('href',next)
  }
}
