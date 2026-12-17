// Verified verbatim phrases for Chrome #:~:text= links into Historic Denver
// & Square Moon Consultants, Burnham Yards Research Report (2017), pp. 3–17.
// Each entry matches [firstCitationPdfPage, titleRegex, exactPhrase] for
// data/historical-timeline.json entries whose first citation is HD 2017 (pp. 3–17).
// Every phrase is 4–11 words, single-line pure ASCII, verbatim on the exact page,
// and unique across the entire 37-page PDF under default pdftotext (normalized
// whitespace, case-insensitive).

export const historyQuotes = [
  [3, /Burnham Shops Founded/i, 'main railroad yard on military warrant lands'],
  [4, /Testing Laboratory.*8th Avenue Viaduct/i, 'across Burnham via the 8th Avenue Viaduct in 1937'],
  [4, /Turntable & Pit Installed/i, 'include the Transfer Table Pit, the Turntable Pit'],
  [6, /Hunt's Addition Platted/i, 'a residential subdivision, on February 19, 1874'],
  [8, /Burnham Shops Labor Strike/i, 'Early Employment and 1885 Strike at Burnham'],
  [9, /Standard-Gauge Mainline.*Roundhouse/i, 'including a 30-stall Roundhouse to service standard-gauge locomotives'],
  [10, /Coach Shop \/ Caboose Shop/i, 'building the Coach Shop in 1901'],
  [10, /Roundhouse Foreman's Office Built/i, 'Power House building in 1906 for the standard-gauge Roundhouse'],
  [10, /USRA Wartime Control/i, 'emerged from USRA control and bankruptcy in 1921'],
  [12, /Post-WWI Shop Rebuild/i, 'spend $973,000 for shop improvements at the Burnham facility'],
  [12, /Dotsero Cutoff Consolidation/i, 'in 1934 with a federal loan completed its Dotsero Cutoff'],
  [13, /First D&RGW Diesel Locomotives/i, 'The D&RGW acquired its first diesel locomotives in 1941'],
  [13, /WWII Women's Locker Room/i, 'in 1943 D&RGW constructed a small brick building'],
  [13, /Backshop Electrification/i, 'power system in the building was replaced with electricity'],
  [14, /Steam-Era Demolitions/i, 'gather at the Coal Chute/Tower, demolished 1963'],
  [17, /Diesel-Shop Additions to Backshop/i, 'with an investment of $2.5 million, the steel-clad building'],
  [17, /Southern Pacific \(1988\)/i, 'In 1988 D&RGW became part of the Southern Pacific'],
  [17, /Union Pacific Ceases Operations/i, 'Burnham ceased all operations in February 2016']
];
