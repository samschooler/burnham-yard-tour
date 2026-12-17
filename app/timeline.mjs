// Source-linked historical timeline data helpers and CSP-safe DOM panel
// for Burnham Yard Past & Future Tour.
//
// Constraints:
// - Pure ES module, zero dependencies, zero external network requests.
// - CSP 'self'-only safe: no innerHTML, no inline scripts, no inline styles.
// - Preserves strict epistemic boundaries (historical record != 2026 current
//   condition; no invented coordinates; unresolved source discrepancies kept).

export const DEFAULT_BASE_PREFIX = '../';

export const EPISTEMIC_LABELS = Object.freeze({
  primary_historical_media: 'Primary historical media',
  historical_survey_retrospective: '2016/2017 historical survey',
  remote_sensing_observation: 'Dated remote-sensing observation',
  official_study: 'Official public study',
  environmental_investigation_summary: 'State environmental summary',
  conceptual_developer_proposal: 'Conceptual proposal (unapproved)',
  draft_public_plan: 'Draft public plan (not adopted)'
});

export const FEATURE_LABELS = Object.freeze({
  'hd2017-01-coach-shop': '#1 Coach Shop (1901)',
  'hd2017-02-mainline-track': '#2 Mainline Track (1871 / c. 1900)',
  'hd2017-03-roundhouse-foremans-office': '#3 Roundhouse Foreman\'s Office (1906)',
  'hd2017-04-backshop-locomotive-shop': '#4 Backshop / Locomotive Shop (1924)',
  'hd2017-05-steel-car-shop': '#5 Steel Car Shop (1924)',
  'hd2017-06-transfer-table-pit': '#6 Transfer Table Pit (1924)',
  'hd2017-07-testing-laboratory': '#7 Testing Laboratory (1937 / 1927*)',
  'hd2017-08-turntable-pit': '#8 Turntable Pit (1940 / 1950*)',
  'hd2017-09-womens-locker-room-hospital': '#9 Women\'s Locker Room & Hospital (1943)',
  'hd2017-10-13-non-contributing-group': '#10–#13 Non-contributing group (2017)',
  'hist-camp-weld-site': 'Camp Weld site (1861–1865)',
  'hist-nonextant-roundhouses': 'Roundhouses (demolished 1963)',
  'hist-nonextant-coaling-station': 'Coaling Station / Tower (demolished 1963)',
  'hist-nonextant-early-shop-complex': 'Early 1871–1890s Shop Complex',
  'hist-viaducts-8th-and-6th-ave': 'W. 8th Ave & W. 6th Ave Viaducts',
  'prop-overhead-gantry-crane-1924': '1924 Overhead Gantry Crane (LDR/SAP)'
});

const DISCREPANCY_PATTERN = /\b(discrepanc\w*|contradict\w*)\b/i;

function isSafeRelativePath(pathStr) {
  if (typeof pathStr !== 'string' || pathStr.length === 0) return false;
  if (pathStr.startsWith('/') || pathStr.startsWith('\\')) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(pathStr)) return false;
  const parts = pathStr.split('/');
  return parts.every(part => part.length > 0 && part !== '.' && part !== '..');
}

function isHttpUrl(urlStr) {
  return typeof urlStr === 'string' && /^https?:\/\/[^\s]+$/i.test(urlStr);
}

function compressPageList(pages) {
  if (!Array.isArray(pages) || pages.length === 0) return '';
  if (!pages.every(p => Number.isInteger(p) && p > 0)) {
    return pages.map(String).join(', ');
  }
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const ranges = [];
  let start = sorted[0];
  let end = sorted[0];
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      ranges.push(start === end ? String(start) : `${start}–${end}`);
      start = sorted[i];
      end = sorted[i];
    }
  }
  ranges.push(start === end ? String(start) : `${start}–${end}`);
  return ranges.join(', ');
}

export function hasDiscrepancy(entry) {
  if (!entry || typeof entry !== 'object') return false;
  if (Array.isArray(entry.discrepancies) && entry.discrepancies.length > 0) {
    return true;
  }
  if (Array.isArray(entry.uncertainties)) {
    return entry.uncertainties.some(note => typeof note === 'string' && DISCREPANCY_PATTERN.test(note));
  }
  return false;
}

export function formatFeatureLabel(featureId) {
  return FEATURE_LABELS[featureId] || featureId;
}

export function formatCategoryLabel(category) {
  return EPISTEMIC_LABELS[category] || category || 'Unspecified evidence';
}

export function formatCitationPages(citation) {
  if (!citation || typeof citation !== 'object') return '';
  const pdfPages = Array.isArray(citation.pdf_pages) ? citation.pdf_pages : [];
  const printedPages = Array.isArray(citation.printed_pages) ? citation.printed_pages : [];
  const pdfText = compressPageList(pdfPages);
  const printedText = compressPageList(printedPages);

  if (pdfText && printedText && pdfText !== printedText) {
    const pdfPrefix = pdfPages.length === 1 ? 'PDF p.' : 'PDF pp.';
    const printedPrefix = printedPages.length === 1 ? 'printed p.' : 'printed pp.';
    return `${pdfPrefix} ${pdfText} (${printedPrefix} ${printedText})`;
  }
  if (pdfText) {
    const prefix = pdfPages.length === 1 ? 'PDF p.' : 'PDF pp.';
    return `${prefix} ${pdfText}`;
  }
  if (printedText) {
    const isNumeric = printedPages.every(p => Number.isInteger(p) && p > 0);
    if (!isNumeric) return printedText;
    const prefix = printedPages.length === 1 ? 'p.' : 'pp.';
    return `${prefix} ${printedText}`;
  }
  return '';
}

export function formatCitationHref(citation, basePrefix = DEFAULT_BASE_PREFIX) {
  if (!citation || typeof citation !== 'object') return null;
  if (typeof citation.local_path === 'string' && citation.local_path.length > 0) {
    if (!isSafeRelativePath(citation.local_path)) return null;
    const prefix = typeof basePrefix === 'string' ? basePrefix : DEFAULT_BASE_PREFIX;
    const normalizedPrefix = prefix.length === 0 || prefix.endsWith('/') ? prefix : `${prefix}/`;
    const base = `${normalizedPrefix}${citation.local_path}`;
    const isPdf = citation.local_path.toLowerCase().endsWith('.pdf');
    const firstPage = Array.isArray(citation.pdf_pages) ? citation.pdf_pages[0] : null;
    if (isPdf && Number.isInteger(firstPage) && firstPage > 0) {
      return `${base}#page=${firstPage}`;
    }
    return base;
  }
  if (isHttpUrl(citation.external_url)) {
    return citation.external_url;
  }
  return null;
}

export function collectRequiredPaths(timeline, datasetPath = 'data/historical-timeline.json') {
  const paths = new Set();
  if (isSafeRelativePath(datasetPath)) {
    paths.add(datasetPath);
  }
  const entries = Array.isArray(timeline?.entries) ? timeline.entries : [];
  for (const entry of entries) {
    const citations = Array.isArray(entry?.citations) ? entry.citations : [];
    for (const citation of citations) {
      if (typeof citation?.local_path === 'string' && isSafeRelativePath(citation.local_path)) {
        paths.add(citation.local_path);
      }
    }
  }
  return [...paths].sort();
}

export function validateTimelineDataset(timeline, options = {}) {
  const errors = [];
  const warnings = [];
  const { existingPathCheck = null, validFeatureIds = null } = options;

  if (!timeline || typeof timeline !== 'object') {
    return { ok: false, errors: ['Timeline dataset must be a non-null object.'], warnings, stats: null };
  }
  if (typeof timeline.schema_version !== 'string' || !timeline.schema_version.trim()) {
    errors.push('Missing or empty schema_version.');
  }
  if (typeof timeline.dataset_id !== 'string' || !timeline.dataset_id.trim()) {
    errors.push('Missing or empty dataset_id.');
  }
  if (typeof timeline.epistemic_notice !== 'string' || !timeline.epistemic_notice.trim()) {
    errors.push('Missing or empty epistemic_notice.');
  }
  if (!Array.isArray(timeline.eras) || timeline.eras.length === 0) {
    errors.push('eras must be a non-empty array.');
  }
  if (!Array.isArray(timeline.entries) || timeline.entries.length === 0) {
    errors.push('entries must be a non-empty array.');
  }

  const eraIds = new Set();
  for (const era of Array.isArray(timeline.eras) ? timeline.eras : []) {
    if (!era || typeof era.id !== 'string' || !era.id.trim()) {
      errors.push('Era entry missing string id.');
      continue;
    }
    if (eraIds.has(era.id)) {
      errors.push(`Duplicate era id: ${era.id}`);
    }
    eraIds.add(era.id);
    if (typeof era.label !== 'string' || !era.label.trim()) {
      errors.push(`Era ${era.id} missing label.`);
    }
  }

  const featureSet = validFeatureIds
    ? (validFeatureIds instanceof Set ? validFeatureIds : new Set(validFeatureIds))
    : null;

  const entryIds = new Set();
  let previousSortYear = -Infinity;

  for (const [index, entry] of (Array.isArray(timeline.entries) ? timeline.entries : []).entries()) {
    const label = entry?.id || `entries[${index}]`;
    if (!entry || typeof entry !== 'object') {
      errors.push(`entries[${index}] is not an object.`);
      continue;
    }
    if (typeof entry.id !== 'string' || !entry.id.trim()) {
      errors.push(`entries[${index}] missing id.`);
    } else if (entryIds.has(entry.id)) {
      errors.push(`Duplicate entry id: ${entry.id}`);
    } else {
      entryIds.add(entry.id);
    }

    if (!eraIds.has(entry.era)) {
      errors.push(`${label}: unknown era "${entry.era}".`);
    }
    if (typeof entry.sort_year !== 'number' || !Number.isFinite(entry.sort_year)) {
      errors.push(`${label}: sort_year must be a finite number.`);
    } else {
      if (entry.sort_year < previousSortYear) {
        errors.push(`${label}: sort_year ${entry.sort_year} breaks chronological order after ${previousSortYear}.`);
      }
      previousSortYear = entry.sort_year;
    }

    if (typeof entry.date_label !== 'string' || !entry.date_label.trim()) {
      errors.push(`${label}: missing date_label.`);
    }
    if (typeof entry.title !== 'string' || !entry.title.trim()) {
      errors.push(`${label}: missing title.`);
    }
    if (typeof entry.summary !== 'string' || !entry.summary.trim()) {
      errors.push(`${label}: missing summary.`);
    }
    if (!Object.prototype.hasOwnProperty.call(EPISTEMIC_LABELS, entry.epistemic_category)) {
      errors.push(`${label}: unrecognized epistemic_category "${entry.epistemic_category}".`);
    }
    if (entry.is_current_condition !== false) {
      errors.push(`${label}: is_current_condition must be false (historical/dated record, not current-condition assertion).`);
    }
    if (entry.coordinates !== null) {
      errors.push(`${label}: coordinates must be null (never invent unverified coordinates).`);
    }
    if (!Array.isArray(entry.uncertainties) || entry.uncertainties.length === 0) {
      errors.push(`${label}: uncertainties must be a non-empty array.`);
    }
    if (!Array.isArray(entry.citations) || entry.citations.length === 0) {
      errors.push(`${label}: citations must be a non-empty array.`);
    } else {
      for (const [cIdx, citation] of entry.citations.entries()) {
        if (!citation || typeof citation !== 'object') {
          errors.push(`${label}.citations[${cIdx}]: invalid citation object.`);
          continue;
        }
        if (typeof citation.source_id !== 'string' || !citation.source_id.trim()) {
          errors.push(`${label}.citations[${cIdx}]: missing source_id.`);
        }
        if (typeof citation.label !== 'string' || !citation.label.trim()) {
          errors.push(`${label}.citations[${cIdx}]: missing label.`);
        }
        const hasLocal = typeof citation.local_path === 'string' && citation.local_path.length > 0;
        const hasExternal = isHttpUrl(citation.external_url);
        if (!hasLocal && !hasExternal) {
          errors.push(`${label}.citations[${cIdx}]: must specify a local_path or valid http(s) external_url.`);
        }
        if (hasLocal) {
          if (!isSafeRelativePath(citation.local_path)) {
            errors.push(`${label}.citations[${cIdx}]: unsafe local_path "${citation.local_path}".`);
          } else if (typeof existingPathCheck === 'function' && !existingPathCheck(citation.local_path)) {
            errors.push(`${label}.citations[${cIdx}]: local_path not found on disk: "${citation.local_path}".`);
          }
          if (citation.local_path.toLowerCase().endsWith('.pdf')) {
            if (!Array.isArray(citation.pdf_pages) || citation.pdf_pages.length === 0) {
              warnings.push(`${label}.citations[${cIdx}]: PDF citation has no pdf_pages specified.`);
            }
          }
        }
      }
    }

    if (featureSet && Array.isArray(entry.feature_ids)) {
      for (const fid of entry.feature_ids) {
        if (!featureSet.has(fid)) {
          errors.push(`${label}: feature_id "${fid}" not found in validFeatureIds.`);
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: errors.length === 0 ? getTimelineStats(timeline) : null
  };
}

export function filterTimeline(entries, filters = {}) {
  if (!Array.isArray(entries)) return [];
  const {
    era = 'all',
    category = 'all',
    featureId = 'all',
    query = '',
    onlyDiscrepancies = false
  } = filters || {};

  const normalizedQuery = typeof query === 'string' ? query.trim().toLowerCase() : '';
  const hasEraFilter = Boolean(era && era !== 'all');
  const hasCategoryFilter = Boolean(category && category !== 'all');
  const hasFeatureFilter = Boolean(featureId && featureId !== 'all');

  return entries.filter(entry => {
    if (!entry || typeof entry !== 'object') return false;
    if (hasEraFilter && entry.era !== era) return false;
    if (hasCategoryFilter && entry.epistemic_category !== category) return false;
    if (hasFeatureFilter) {
      const fids = Array.isArray(entry.feature_ids) ? entry.feature_ids : [];
      if (!fids.includes(featureId)) return false;
    }
    if (onlyDiscrepancies && !hasDiscrepancy(entry)) return false;
    if (normalizedQuery) {
      const haystack = [
        entry.id,
        entry.date_label,
        entry.title,
        entry.summary,
        entry.status_badge,
        formatCategoryLabel(entry.epistemic_category),
        ...(Array.isArray(entry.feature_ids) ? entry.feature_ids.map(f => `${f} ${formatFeatureLabel(f)}`) : []),
        ...(Array.isArray(entry.discrepancies) ? entry.discrepancies : []),
        ...(Array.isArray(entry.uncertainties) ? entry.uncertainties : []),
        ...(Array.isArray(entry.citations)
          ? entry.citations.flatMap(c => [c.label, c.local_path, c.source_id, c.rights_note, formatCitationPages(c)])
          : [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
  });
}

export function groupByEra(entries, eras = []) {
  const list = Array.isArray(entries) ? entries : [];
  const orderedEras = Array.isArray(eras) ? eras : [];
  const byEraId = new Map();
  for (const entry of list) {
    const key = entry?.era || 'unknown';
    if (!byEraId.has(key)) byEraId.set(key, []);
    byEraId.get(key).push(entry);
  }
  const groups = [];
  const seen = new Set();
  for (const era of orderedEras) {
    const eraEntries = byEraId.get(era.id);
    if (eraEntries && eraEntries.length > 0) {
      groups.push({ era, entries: eraEntries });
    }
    seen.add(era.id);
  }
  for (const [key, eraEntries] of byEraId.entries()) {
    if (!seen.has(key)) {
      groups.push({ era: { id: key, label: key, span: '', caution: '' }, entries: eraEntries });
    }
  }
  return groups;
}

export function getFeatureTimeline(entries, featureId) {
  if (!featureId) return [];
  return filterTimeline(entries, { featureId });
}

export function getTimelineStats(timeline) {
  const entries = Array.isArray(timeline?.entries) ? timeline.entries : [];
  const eras = Array.isArray(timeline?.eras) ? timeline.eras : [];
  const byEra = {};
  const byCategory = {};
  let discrepancyCount = 0;
  let minYear = Infinity;
  let maxYear = -Infinity;

  for (const era of eras) byEra[era.id] = 0;

  for (const entry of entries) {
    byEra[entry.era] = (byEra[entry.era] || 0) + 1;
    byCategory[entry.epistemic_category] = (byCategory[entry.epistemic_category] || 0) + 1;
    if (hasDiscrepancy(entry)) discrepancyCount += 1;
    if (typeof entry.sort_year === 'number' && Number.isFinite(entry.sort_year)) {
      if (entry.sort_year < minYear) minYear = entry.sort_year;
      if (entry.sort_year > maxYear) maxYear = entry.sort_year;
    }
  }

  return {
    totalEntries: entries.length,
    totalEras: eras.length,
    discrepancyCount,
    localFileCount: collectRequiredPaths(timeline).length,
    byEra,
    byCategory,
    yearSpan: entries.length > 0 ? [minYear, maxYear] : null
  };
}

export function toChapterItems(entries, basePrefix = DEFAULT_BASE_PREFIX) {
  if (!Array.isArray(entries)) return [];
  return entries.map(entry => {
    const primaryCitation = Array.isArray(entry.citations) ? entry.citations[0] : null;
    const url = primaryCitation ? formatCitationHref(primaryCitation, basePrefix) : null;
    const pages = primaryCitation ? formatCitationPages(primaryCitation) : '';
    const eyebrow = `${entry.date_label} · ${formatCategoryLabel(entry.epistemic_category)}`;
    const note = pages ? `${entry.summary} (${pages})` : entry.summary;
    return [eyebrow, entry.title, note, url];
  });
}

function el(doc, tag, attrs, text) {
  const node = doc.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined || value === false) continue;
      if (value === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }
  if (text !== undefined && text !== null) {
    node.textContent = String(text);
  }
  return node;
}

function clearElement(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

export function renderTimelinePanel(container, timeline, options = {}) {
  if (!container) {
    throw new TypeError('renderTimelinePanel requires a target DOM container.');
  }
  const doc = options.document || container.ownerDocument || globalThis.document;
  if (!doc || typeof doc.createElement !== 'function') {
    throw new TypeError('renderTimelinePanel requires a valid DOM document.');
  }

  const basePrefix = typeof options.basePrefix === 'string' ? options.basePrefix : DEFAULT_BASE_PREFIX;
  const onSelectEntry = typeof options.onSelectEntry === 'function' ? options.onSelectEntry : null;
  const openDiscrepanciesByDefault = Boolean(options.openDiscrepanciesByDefault);

  clearElement(container);

  const validation = validateTimelineDataset(timeline);
  if (!timeline || !Array.isArray(timeline.entries) || !Array.isArray(timeline.eras)) {
    const alert = el(
      doc,
      'p',
      { role: 'alert', class: 'timeline-error' },
      `Historical timeline dataset is unavailable or malformed.${validation.errors.length ? ` (${validation.errors[0]})` : ''}`
    );
    container.appendChild(alert);
    return {
      getState: () => null,
      setState: () => {},
      destroy: () => clearElement(container)
    };
  }

  const entries = timeline.entries;
  const eras = timeline.eras;
  const stats = getTimelineStats(timeline);
  const availableFeatureIds = [...new Set(entries.flatMap(e => (Array.isArray(e.feature_ids) ? e.feature_ids : [])))].sort();
  const availableCategories = Object.keys(EPISTEMIC_LABELS).filter(cat => (stats.byCategory[cat] || 0) > 0);

  const state = {
    era: options.initialEra || 'all',
    category: options.initialCategory || 'all',
    featureId: options.initialFeatureId || 'all',
    query: options.initialQuery || '',
    onlyDiscrepancies: Boolean(options.initialOnlyDiscrepancies)
  };

  const listeners = [];
  function listen(target, type, handler) {
    target.addEventListener(type, handler);
    listeners.push([target, type, handler]);
  }

  const root = el(doc, 'section', {
    class: 'timeline-panel',
    'aria-label': 'Source-linked Burnham Yard historical timeline'
  });

  // Header & epistemic notice
  const intro = el(doc, 'div', { class: 'timeline-intro' });
  intro.appendChild(
    el(doc, 'p', { class: 'eyebrow' }, `Source-linked historical record · ${stats.totalEntries} dated entries`)
  );
  intro.appendChild(el(doc, 'p', null, timeline.epistemic_notice));
  root.appendChild(intro);

  // Filter controls
  const controls = el(doc, 'div', { class: 'timeline-controls' });

  // Era buttons
  const eraGroup = el(doc, 'div', {
    class: 'row timeline-eras',
    role: 'group',
    'aria-label': 'Filter timeline by era'
  });
  const eraButtons = new Map();

  function addEraButton(id, label) {
    const btn = el(
      doc,
      'button',
      {
        type: 'button',
        'data-era': id,
        'aria-pressed': state.era === id ? 'true' : 'false'
      },
      label
    );
    listen(btn, 'click', () => {
      state.era = id;
      syncControls();
      renderList();
    });
    eraButtons.set(id, btn);
    eraGroup.appendChild(btn);
  }

  addEraButton('all', `All eras (${stats.totalEntries})`);
  for (const era of eras) {
    const count = stats.byEra[era.id] || 0;
    addEraButton(era.id, `${era.span || era.label} (${count})`);
  }
  controls.appendChild(eraGroup);

  // Category select
  const categoryLabel = el(doc, 'label', { for: 'timeline-category-filter' }, 'Evidence type');
  const categorySelect = el(doc, 'select', { id: 'timeline-category-filter' });
  categorySelect.appendChild(el(doc, 'option', { value: 'all' }, `All evidence types (${stats.totalEntries})`));
  for (const cat of availableCategories) {
    categorySelect.appendChild(
      el(doc, 'option', { value: cat }, `${formatCategoryLabel(cat)} (${stats.byCategory[cat]})`)
    );
  }
  categorySelect.value = state.category;
  listen(categorySelect, 'change', () => {
    state.category = categorySelect.value;
    syncControls();
    renderList();
  });
  controls.appendChild(categoryLabel);
  controls.appendChild(categorySelect);

  // Feature select
  const featureLabel = el(doc, 'label', { for: 'timeline-feature-filter' }, 'Documented feature');
  const featureSelect = el(doc, 'select', { id: 'timeline-feature-filter' });
  featureSelect.appendChild(el(doc, 'option', { value: 'all' }, 'All documented features'));
  for (const fid of availableFeatureIds) {
    featureSelect.appendChild(el(doc, 'option', { value: fid }, formatFeatureLabel(fid)));
  }
  featureSelect.value = state.featureId;
  listen(featureSelect, 'change', () => {
    state.featureId = featureSelect.value;
    syncControls();
    renderList();
  });
  controls.appendChild(featureLabel);
  controls.appendChild(featureSelect);

  // Search input
  const searchLabel = el(doc, 'label', { for: 'timeline-search-input' }, 'Search timeline & sources');
  const searchInput = el(doc, 'input', {
    id: 'timeline-search-input',
    type: 'search',
    placeholder: 'e.g. turntable, 1940, Camp Weld, IMP, Sanborn…',
    value: state.query
  });
  searchInput.value = state.query;
  const onSearchChange = () => {
    state.query = searchInput.value;
    syncControls();
    renderList();
  };
  listen(searchInput, 'input', onSearchChange);
  listen(searchInput, 'search', onSearchChange);
  controls.appendChild(searchLabel);
  controls.appendChild(searchInput);

  // Discrepancy toggle & reset row
  const actionRow = el(doc, 'div', { class: 'row timeline-actions' });
  const discrepancyBtn = el(
    doc,
    'button',
    {
      type: 'button',
      'data-filter': 'discrepancies',
      'aria-pressed': state.onlyDiscrepancies ? 'true' : 'false'
    },
    `Source discrepancies (${stats.discrepancyCount})`
  );
  listen(discrepancyBtn, 'click', () => {
    state.onlyDiscrepancies = !state.onlyDiscrepancies;
    syncControls();
    renderList();
  });

  const resetBtn = el(doc, 'button', { type: 'button', 'data-action': 'reset' }, 'Reset filters');
  listen(resetBtn, 'click', () => {
    state.era = 'all';
    state.category = 'all';
    state.featureId = 'all';
    state.query = '';
    state.onlyDiscrepancies = false;
    syncControls();
    renderList();
  });

  actionRow.appendChild(discrepancyBtn);
  actionRow.appendChild(resetBtn);
  controls.appendChild(actionRow);
  root.appendChild(controls);

  // Live status announcement
  const statusEl = el(doc, 'p', {
    class: 'timeline-status',
    role: 'status',
    'aria-live': 'polite'
  });
  root.appendChild(statusEl);

  // Entries container
  const listHost = el(doc, 'div', { class: 'timeline-list' });
  root.appendChild(listHost);

  const dynamicListeners = [];
  function clearDynamicListeners() {
    while (dynamicListeners.length) {
      const [target, type, handler] = dynamicListeners.pop();
      target.removeEventListener(type, handler);
    }
  }

  function syncControls() {
    for (const [id, btn] of eraButtons.entries()) {
      btn.setAttribute('aria-pressed', state.era === id ? 'true' : 'false');
    }
    if (categorySelect.value !== state.category) categorySelect.value = state.category;
    if (featureSelect.value !== state.featureId) featureSelect.value = state.featureId;
    if (searchInput.value !== state.query) searchInput.value = state.query;
    discrepancyBtn.setAttribute('aria-pressed', state.onlyDiscrepancies ? 'true' : 'false');
    const isFiltered =
      state.era !== 'all' ||
      state.category !== 'all' ||
      state.featureId !== 'all' ||
      Boolean(state.query.trim()) ||
      state.onlyDiscrepancies;
    resetBtn.disabled = !isFiltered;
  }

  function renderEntryCard(entry) {
    const article = el(doc, 'article', {
      class: 'timeline-entry',
      'data-entry-id': entry.id,
      'data-epistemic': entry.epistemic_category
    });

    const eyebrowText = `${entry.date_label} · ${formatCategoryLabel(entry.epistemic_category)}`;
    article.appendChild(el(doc, 'p', { class: 'eyebrow' }, eyebrowText));
    article.appendChild(el(doc, 'h4', null, entry.title));
    article.appendChild(el(doc, 'p', null, entry.summary));

    const statusLine = el(doc, 'p', { class: 'timeline-badge' });
    const badgeParts = [entry.status_badge];
    if (hasDiscrepancy(entry)) {
      badgeParts.push('Unresolved source discrepancy preserved');
    }
    statusLine.appendChild(el(doc, 'small', null, badgeParts.filter(Boolean).join(' · ')));
    article.appendChild(statusLine);

    const citationCount = Array.isArray(entry.citations) ? entry.citations.length : 0;
    const details = el(doc, 'details', {
      open: openDiscrepanciesByDefault && hasDiscrepancy(entry) ? true : false
    });
    const summaryLabel = hasDiscrepancy(entry)
      ? `Sources, pages, discrepancies & uncertainties (${citationCount})`
      : `Sources, pages & uncertainties (${citationCount})`;
    details.appendChild(el(doc, 'summary', null, summaryLabel));

    // Compact epistemic metadata table
    const dl = el(doc, 'dl');
    dl.appendChild(el(doc, 'dt', null, 'Evidence class'));
    dl.appendChild(el(doc, 'dd', null, formatCategoryLabel(entry.epistemic_category)));
    dl.appendChild(el(doc, 'dt', null, 'Current 2026 status'));
    dl.appendChild(
      el(
        doc,
        'dd',
        null,
        `Not a current-condition survey (${entry.current_condition_status || 'unverified'})`
      )
    );
    dl.appendChild(el(doc, 'dt', null, 'Coordinates'));
    dl.appendChild(el(doc, 'dd', null, 'Unverified / not invented'));
    details.appendChild(dl);

    // Explicit source discrepancies
    if (Array.isArray(entry.discrepancies) && entry.discrepancies.length > 0) {
      details.appendChild(el(doc, 'p', { class: 'eyebrow' }, 'Documented source discrepancies'));
      const discList = el(doc, 'ul', { class: 'timeline-discrepancies' });
      for (const item of entry.discrepancies) {
        discList.appendChild(el(doc, 'li', null, item));
      }
      details.appendChild(discList);
    }

    // Uncertainties & caveats
    if (Array.isArray(entry.uncertainties) && entry.uncertainties.length > 0) {
      details.appendChild(el(doc, 'p', { class: 'eyebrow' }, 'Uncertainties & evidence limits'));
      const uncList = el(doc, 'ul', { class: 'timeline-uncertainties' });
      for (const note of entry.uncertainties) {
        uncList.appendChild(el(doc, 'li', null, note));
      }
      details.appendChild(uncList);
    }

    // Source citations
    details.appendChild(el(doc, 'p', { class: 'eyebrow' }, 'Citations & page references'));
    const citeList = el(doc, 'ul', { class: 'timeline-citations' });
    for (const citation of Array.isArray(entry.citations) ? entry.citations : []) {
      const li = el(doc, 'li');
      const href = formatCitationHref(citation, basePrefix);
      const pages = formatCitationPages(citation);
      const isLocal = Boolean(citation.local_path);
      const linkText = pages ? `${citation.label} — ${pages}` : citation.label;

      if (href) {
        li.appendChild(
          el(
            doc,
            'a',
            {
              href,
              target: '_blank',
              rel: 'noopener noreferrer',
              'data-source-id': citation.source_id
            },
            isLocal ? linkText : `${linkText} (external reference)`
          )
        );
      } else {
        li.appendChild(el(doc, 'span', null, linkText));
      }

      if (isLocal && isHttpUrl(citation.external_url)) {
        li.appendChild(doc.createTextNode(' · '));
        li.appendChild(
          el(
            doc,
            'a',
            {
              href: citation.external_url,
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            'Source record'
          )
        );
      }

      if (citation.rights_note) {
        li.appendChild(el(doc, 'p', null, citation.rights_note));
      }
      citeList.appendChild(li);
    }
    details.appendChild(citeList);

    // Feature cross-filter buttons
    if (Array.isArray(entry.feature_ids) && entry.feature_ids.length > 0) {
      details.appendChild(el(doc, 'p', { class: 'eyebrow' }, 'Trace linked feature'));
      const featureRow = el(doc, 'div', { class: 'row timeline-features' });
      for (const fid of entry.feature_ids) {
        const fBtn = el(
          doc,
          'button',
          {
            type: 'button',
            'data-feature-id': fid,
            'aria-pressed': state.featureId === fid ? 'true' : 'false'
          },
          formatFeatureLabel(fid)
        );
        const handler = () => {
          state.featureId = state.featureId === fid ? 'all' : fid;
          syncControls();
          renderList();
        };
        fBtn.addEventListener('click', handler);
        dynamicListeners.push([fBtn, 'click', handler]);
        featureRow.appendChild(fBtn);
      }
      details.appendChild(featureRow);
    }

    if (onSelectEntry) {
      const selectBtn = el(doc, 'button', { type: 'button', 'data-action': 'select-entry' }, 'Inspect entry');
      const selectHandler = () => onSelectEntry(entry);
      selectBtn.addEventListener('click', selectHandler);
      dynamicListeners.push([selectBtn, 'click', selectHandler]);
      details.appendChild(selectBtn);
    }

    article.appendChild(details);
    return article;
  }

  function renderList() {
    clearDynamicListeners();
    clearElement(listHost);

    const filtered = filterTimeline(entries, state);
    const groups = groupByEra(filtered, eras);

    const activeNotes = [];
    if (state.era !== 'all') {
      const eraObj = eras.find(e => e.id === state.era);
      activeNotes.push(`era: ${eraObj ? eraObj.span || eraObj.label : state.era}`);
    }
    if (state.category !== 'all') activeNotes.push(`evidence: ${formatCategoryLabel(state.category)}`);
    if (state.featureId !== 'all') activeNotes.push(`feature: ${formatFeatureLabel(state.featureId)}`);
    if (state.onlyDiscrepancies) activeNotes.push('source discrepancies only');
    if (state.query.trim()) activeNotes.push(`query: "${state.query.trim()}"`);

    statusEl.textContent =
      activeNotes.length > 0
        ? `Showing ${filtered.length} of ${entries.length} dated records (${activeNotes.join('; ')}).`
        : `Showing all ${entries.length} dated records across ${eras.length} eras.`;

    if (filtered.length === 0) {
      listHost.appendChild(
        el(
          doc,
          'p',
          { class: 'timeline-empty' },
          'No dated timeline records match the active filters. Use Reset filters to view all entries.'
        )
      );
      return;
    }

    for (const group of groups) {
      const section = el(doc, 'section', {
        class: 'timeline-era-group',
        'data-era-group': group.era.id
      });
      section.appendChild(el(doc, 'h3', null, group.era.label));
      if (group.era.caution) {
        const cautionP = el(doc, 'p');
        cautionP.appendChild(el(doc, 'small', null, group.era.caution));
        section.appendChild(cautionP);
      }
      for (const entry of group.entries) {
        section.appendChild(renderEntryCard(entry));
      }
      listHost.appendChild(section);
    }
  }

  syncControls();
  renderList();
  container.appendChild(root);

  return {
    getState() {
      return { ...state };
    },
    setState(patch = {}) {
      if (patch && typeof patch === 'object') {
        if ('era' in patch) state.era = patch.era || 'all';
        if ('category' in patch) state.category = patch.category || 'all';
        if ('featureId' in patch) state.featureId = patch.featureId || 'all';
        if ('query' in patch) state.query = typeof patch.query === 'string' ? patch.query : '';
        if ('onlyDiscrepancies' in patch) state.onlyDiscrepancies = Boolean(patch.onlyDiscrepancies);
      }
      syncControls();
      renderList();
    },
    destroy() {
      clearDynamicListeners();
      while (listeners.length) {
        const [target, type, handler] = listeners.pop();
        target.removeEventListener(type, handler);
      }
      clearElement(container);
    }
  };
}
