export const catalog='https://opendata-geospatialdenver.hub.arcgis.com/datasets/04e5069b4cf843d2bfe15ad0d1c66e00/about'
export const sanborn='../research/sanborn-denver-1890-v1-sheet24/den90024.jpg'
export const street='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.7350899%2C-105.0064713'

// Append only reviewed, location-specific links keyed by Denver OBJECTID.
// No match to the historic inventory or proposed plan is assumed.
export const locationSources = new Map()
const survey='../research/historic-denver-burnham-yards-research-report-2017.pdf'
export const chapters={
  past:{
    label:'Past', title:'The rail shops',
    note:'The 1890 map shows a roundhouse. By the 2017 survey, the roundhouses were gone.',
    items:[
      ['1890 · Insurance map','Railroad shops & roundhouse','Sanborn-Perris · Denver, vol. 1, sheet 24 · CU Boulder Libraries. No verified modern alignment.',sanborn],
      ['2017 · Site survey','What was still standing?', 'Historic Denver & Square Moon Consultants · pp. 21–25, 33–34 and Exhibit A-2. Inventory numbers have no verified link to the roofprints.',survey+'#page=21'],
      ['2017 survey · pp. 22, 33','1901 Coach Shop','The survey describes a shallow cross-gable on p. 22 but lists a flat roof on p. 33. The roof shape is unresolved.',survey+'#page=22'],
      ['2017 survey · pp. 22–23','1906 Roundhouse Foreman’s Office','The survey describes a hipped roof with 10 ft eaves. The north side measured 38 ft and the east about 135 ft.',survey+'#page=22'],
      ['2017 survey · p. 23','1924 Backshop','The original rectangle measured 168 × 436 ft. The highest eave reached 48 ft. East and west additions followed in 1965. Eave and peak heights are different measurements.',survey+'#page=23'],
      ['1889 · Archival image','A view of the shops','Denver Public Library Special Collections, X-18860 · Camera position unknown. Copyright not evaluated.','https://digital.denverlibrary.org/nodes/view/1063422'],
      ['27 Nov 1933 · Photograph','After the coaling station fire','George L. Beam · Denver Public Library Special Collections, GB-5904 · Camera position unknown. Copyright not evaluated.','https://digital.denverlibrary.org/nodes/view/1037029'],
      ['2022 · Aerial survey','Building Outlines 2022','City and County of Denver · geospatialDENVER. Outlines follow roof eaves. A building can have several records.',catalog],
    ]
  },
  current:{
    label:'Recent',title:'What remains?',
    note:'The state reports demolishing 20 of 21 surveyed buildings. It does not identify the survivor.',
    items:[
      ['20 Jan 2026 · File date','Environmental investigations','Colorado DPA / CTIO, p. 1. Counts cover the acquired property only.','../research/2026-01-20-summary-of-burnham-yard-environmental-site-investigations-final-for-distro_2374.pdf#page=1'],
      ['5 Nov 2024 · Planning study','Consolidated Main Line','CDOT / CTIO, PDF p. 20. No alternative alignment showed enough benefit to advance.','../research/cdot-ctio-burnham-yard-transportation-planning-study-final-2024.pdf#page=20']
    ]
  },
  proposed:{
    label:'Proposed',title:'Proposal history',
    note:'Concepts and submissions only.',
    items:[
      ['Nov 2025 · Preliminary draft','Large Development Review','Walton-Penner Family Ownership Group · Pre-application concept plan.','../research/burnhamyard_ldr-pre-app.pdf'],
      ['27 Mar 2026 · First submission','Infrastructure Master Plan','Project team · PDF pp. 6, 8. Conceptual boundary and framework near 10th & Osage.','../research/burnham_yard_imp_1st_submission.pdf#page=6'],
      ['17 Aug 2026 · Second submission','Four proposed districts','Walton-Penner / Tryba Architects · PDF p. 9 and §9. The proposal describes adaptive reuse of the Locomotive Shop.','../research/burnham-yard-imp-second-submission-2026-08-17.pdf#page=9'],
      ['Dec 2026 · Planning Board draft','Burnham Yard Small Area Plan','Planning Board approval reported 2 Dec 2026. City Council vote scheduled for 4 Jan 2027. Vote dates supplied separately from the draft.','../research/burnham_yard_small_area_plan_planning_board_dec2026.pdf']
    ]
  }
}
