import {renderTimelinePanel} from "./timeline.mjs"

function arrangePanel(panel) {
  const controls = panel.querySelector('.timeline-controls')
  const status = panel.querySelector('.timeline-status')
  const filters = document.createElement('details')
  const heading = document.createElement('summary')
  heading.textContent = 'Filter records'
  filters.className = 'filters'
  filters.open = !matchMedia('(max-width: 48rem)').matches
  controls.replaceWith(filters)
  filters.append(heading, controls)
  document.getElementById('about').append(panel.querySelector('.timeline-intro'))

  // Keep the destination stable when a feature filter replaces the article
  // that contained keyboard focus.
  status.id = 'results'
  status.tabIndex = -1
  const results = document.createElement('a')
  results.href = '#results'
  results.textContent = 'View results ↓'
  filters.append(results)
  panel.addEventListener('click', event => {
    if (event.target.closest('[data-feature-id]')) status.focus()
  })
  // On tall screens the filter column stays in view during long searches.
  // Bring the new first record into view without moving keyboard focus.
  function revealResults() {
    if (status.getBoundingClientRect().top < 0) status.scrollIntoView()
  }
  controls.addEventListener('input', revealResults)
  controls.addEventListener('click', event => {
    if (event.target.closest('button')) revealResults()
  })
}

const panel = document.getElementById('history-panel')
panel.setAttribute('aria-busy', 'true')
panel.textContent = 'Loading records…'
try {
  const response = await fetch('./timeline.json')
  if (!response.ok) throw new Error('Timeline unavailable')
  const timeline = await response.json()
  if (!timeline.eras?.length || !timeline.entries?.length) throw new Error('Missing timeline records')
  renderTimelinePanel(panel, timeline)
  arrangePanel(panel)
} catch (error) {
  console.error(error)
  panel.replaceChildren()
  document.getElementById('unavailable').hidden = false
} finally {
  panel.setAttribute('aria-busy', 'false')
}
