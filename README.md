# Burnham Yard in 3D

[Explore the district](https://burnham.sam.ink/) · [Compare the drafts](CHANGELOG.md) · [Browse the timeline](https://burnham.sam.ink/app/index.html) · [Sources and credits](ATTRIBUTION.md)

[![An aerial view of the proposed Burnham Yard district in Denver](app/burnham-yard.jpg)](https://burnham.sam.ink/)

What would it feel like to walk from 10th & Osage Station to the proposed Broncos stadium? How would you ride a bike across the South Lawn? This project puts the drawings, street sections and concept illustrations into one continuous 3D scene so you can try those trips and check the evidence along the way.

**This is an independent, best-effort interpretation of proposals available on December 17, 2026.** The plans are still evolving. The model shows possibilities, and it cannot establish final approvals, construction details or what stands on site today.

## Take a first tour

1. **Start above RTD.** The tour opens in Phase 1 facing the stadium. Drag to orbit and scroll or pinch to zoom. Tap the place name at bottom left to move on the map.
2. **Follow a source dot.** Hover or tap to read the note. Open the card to jump to the publisher’s document, often to a specific PDF page. Text highlighting depends on your browser and PDF viewer.
3. **Compare the same block over time.** Switch from Phase 1 to Phases 2–3 to Full buildout. Watch the parking areas on either side of the stadium. These are illustrative stages, separate from the [revision history](CHANGELOG.md).
4. **Try a different interpretation.** Under Controls, compare the two bike routes, stadium height scenarios, simple and detailed building forms, or everyday and game-day activity. Use the info button for map credits.

On a phone, use two fingers to pan. In Walk or Fly, move with your left thumb and look with your right. On a keyboard, use **O** for orbit, **G** for walk, **F** for flight, **WASD** to move and **Home** to reset. Double-tap Space to switch flight mode.

## How to read the model

The [August Infrastructure Master Plan](<https://denvergov.org/files/assets/public/v/1/community-planning-and-development/documents/planning/projects/burnham-yard/drawings_imp-2_burnham-yard_2025.pdf#page=50>) supplies the main layout. A scale bar and surrounding street alignments tie that drawing to map data. Eight independent street checks had an RMS difference of about 1.7 m. That measures the alignment of surrounding streets only. Individual proposed buildings and camera positions remain approximate.

The [August community presentation](<https://newstadium.denverbroncos.com/wp-content/uploads/2026/08/Broncos-SAP-Meeting-3-Presentation-FINAL-LOW-RES.pdf#page=9>) illustrates three stages. The [later August phasing sheet](<https://denvergov.org/files/assets/public/v/1/community-planning-and-development/documents/planning/projects/burnham-yard/drawings_imp-2_burnham-yard_2025.pdf#page=65>) distinguishes early and future infrastructure. The model follows the slides for buildings and the phasing sheet for streets and planting, placing future streets in the middle snapshot where no finer timing is given.

Denver’s [December Small Area Plan draft](<https://www.denvergov.org/files/assets/public/v/1/community-planning-and-development/documents/planning/projects/burnham-yard/by_review_draft_planning_board_final.pdf#page=13>) describes city policy and uses an October Broncos concept as a map background. Where the documents disagree, the walkthrough preserves the distinction. For example, the August submission depicts rail crossings at 8th, 9th and 10th. [Denver leaves those choices open](<https://www.denvergov.org/files/assets/public/v/1/community-planning-and-development/documents/planning/projects/burnham-yard/by_review_draft_planning_board_final.pdf#page=84>).

Street widths sometimes come directly from sections. Roofs, façades, landscaping, stall layouts, grades and traffic controls often require interpretation. The stadium stays a plain volume because the available drawings do not settle its architecture or height. Surrounding buildings combine map observations with older lidar where supported. See [data credits and limitations](ATTRIBUTION.md).

## Run the public edition

From the root of a local copy, start a static server with Python 3.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [the walkthrough](http://127.0.0.1:8080/app/proposal.html) in a WebGL 2 browser. The [timeline](http://127.0.0.1:8080/app/index.html) and [district guide](http://127.0.0.1:8080/app/district.html) work independently. No package installation or API key is needed. Opening publisher links requires internet access.

The repository contains the public browser source and prepared data. Start with [plan coordinates](app/plan.mjs), [scene assembly](app/world.mjs), [phase visibility](app/phases.mjs) and [source pins](app/citations.mjs). The original research collection and private preparation tools are excluded.

If you spot a mismatch, please include the location, phase, document edition and PDF page in an issue. A screenshot from the same angle helps.
