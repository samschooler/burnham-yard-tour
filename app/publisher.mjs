// Original file URLs from download metadata. No project data is uploaded
// when a reader opens a citation. The publisher controls availability.
export const published=globalThis.document?.documentElement?.dataset.edition==='public'
export const ept='https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CO_DRCOG_2_2020/ept.json'
const originals={
  '2026-01-20-summary-of-burnham-yard-environmental-site-investigations-final-for-distro_2374.pdf':'https://www.codot.gov/projects/studies/burnham-yard-study/assets/2026-01-20-summary-of-burnham-yard-environmental-site-investigations-final-for-distro_2374.pdf',
  '261124_Burnham_Economic-Impact-Set_Amphitheater-Movie-Night.jpg':'https://newstadium.denverbroncos.com/wp-content/uploads/2026/12/261124_Burnham_Economic-Impact-Set_Amphitheater-Movie-Night.jpg',
  '261124_Burnham_Economic-Impact-Set_Baker-Park-Farmers-Market.jpg':'https://newstadium.denverbroncos.com/wp-content/uploads/2026/12/261124_Burnham_Economic-Impact-Set_Baker-Park-Farmers-Market.jpg',
  '261124_Burnham_Economic-Impact-Set_Baker-Park-Mile-High-Line.jpg':'https://newstadium.denverbroncos.com/wp-content/uploads/2026/12/261124_Burnham_Economic-Impact-Set_Baker-Park-Mile-High-Line.jpg',
  '261124_Burnham_Economic-Impact-Set_Turntable-Lane.jpg':'https://newstadium.denverbroncos.com/wp-content/uploads/2026/12/261124_Burnham_Economic-Impact-Set_Turntable-Lane.jpg',
  'Amphitheater_Game-Day_Update2.png':'https://newstadium.denverbroncos.com/wp-content/uploads/2026/12/Amphitheater_Game-Day_Update2.png',
  'Broncos-SAP-Meeting-3-Presentation-FINAL-LOW-RES.pdf':'https://newstadium.denverbroncos.com/wp-content/uploads/2026/08/Broncos-SAP-Meeting-3-Presentation-FINAL-LOW-RES.pdf',
  'Use-this-Aug-Update-Fact-Sheet-Broncos-Stadium-Aug-2026.pdf':'https://newstadium.denverbroncos.com/wp-content/uploads/2026/08/Use-this-Aug-Update-Fact-Sheet-Broncos-Stadium-Aug-2026.pdf',
  'burnham-yard-imp-second-submission-2026-08-17.pdf':'https://denvergov.org/files/assets/public/v/1/community-planning-and-development/documents/planning/projects/burnham-yard/drawings_imp-2_burnham-yard_2025.pdf',
  'burnham_yard_imp_1st_submission.pdf':'https://www.denvergov.org/files/assets/public/v/1/community-planning-and-development/documents/planning/projects/burnham-yard/burnham_yard_imp_1st_submission.pdf',
  'burnham_yard_small_area_plan_planning_board_dec2026.pdf':'https://www.denvergov.org/files/assets/public/v/1/community-planning-and-development/documents/planning/projects/burnham-yard/by_review_draft_planning_board_final.pdf',
  'burnham_yard_small_area_plan_public_review_draft.pdf':'https://denvergov.org//files/assets/public/v/2/community-planning-and-development/documents/planning/projects/burnham-yard/burnham_yard_small_area_plan_public_review_draft.pdf',
  'burnhamyard_ldr-pre-app.pdf':'https://denvergov.org/files/assets/public/v/1/community-planning-and-development/documents/planning/projects/burnham-yard/burnhamyard_ldr-pre-app.pdf',
  'cdot-ctio-burnham-yard-transportation-planning-study-final-2024.pdf':'https://www.codot.gov/projects/studies/burnham-yard-study/assets/burnham-yard-final-report.pdf',
  'historic-denver-burnham-yards-research-report-2017.pdf':'https://historicdenver.org/wp-content/uploads/sites/7422/2024/10/Burnham-Yards-Research-Report-Spring-2017.pdf',
  '10018860.tif.jpg':'https://digital.denverlibrary.org/nodes/view/1063422',
  '00135904.tif.jpg':'https://digital.denverlibrary.org/nodes/view/1037029',
  'den90023.jpg':'https://doi.org/10.60807/j57k6723k91t',
  'den90024.jpg':'https://doi.org/10.60807/5d0p2s39d6qw',
  'naip2005_burnham_area_1m_epsg26913.metadata.json':'https://gis.colorado.gov/imagery',
  'drapp2022_burnham_area_2ft_epsg6428.metadata.json':'https://gis.colorado.gov/imagery',
  'co-drcog-2-2020-ept-burnham-yard.metadata.json':ept,
  'surface.json':ept,
  'burnham-yard-building-outlines-2022.metadata.json':'https://opendata-geospatialdenver.hub.arcgis.com/datasets/04e5069b4cf843d2bfe15ad0d1c66e00/about'
}
export function publisher(href){
  if(!href||!/^\.\.\/(research|data)\//.test(href)&&href!=='./surface.json')return href
  const [file,fragment]=href.split('#')
  const original=originals[file.split('/').at(-1)]
  return original?original+(fragment?'#'+fragment:''):null
}
export const citationURL=href=>published?publisher(href):href
