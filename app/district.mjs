import {linkPassages} from './passages.mjs'
linkPassages(document)
const links = [...document.querySelectorAll('svg a')]
const notes = [...document.querySelectorAll('#notes article')]
const list = document.getElementById('list')
const activeNote = hash => notes.find(note => '#'+note.id === hash) || document.getElementById('stadium')

function select(hash) {
  const current = activeNote(hash)
  list.value = current.id
  for (const note of notes) note.hidden = note !== current
  for (const link of links) {
    const active = link.getAttribute('href') === '#'+current.id
    link.classList.toggle('active',active)
    if (active) link.setAttribute('aria-current','true')
    else link.removeAttribute('aria-current')
  }
}

function visit(hash) {
  if (hash !== location.hash) history.pushState(null,'',hash)
  select(hash)
}

for (const link of links) link.addEventListener('click',event=>{
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  visit(link.getAttribute('href'))
  if (event.detail === 0) list.focus({preventScroll:true})
  list.scrollIntoView({block:'nearest'})
  activeNote(location.hash).querySelector('p').scrollIntoView({block:'nearest'})
})

function step(delta) {
  const index = (list.selectedIndex+delta+notes.length)%notes.length
  visit('#'+notes[index].id)
}
document.getElementById('prev').onclick = () => step(-1)
document.getElementById('next').onclick = () => step(1)
list.onchange = () => visit('#'+list.value)
document.querySelector('.stepper').hidden = false
window.addEventListener('hashchange',()=>{
  if (location.hash !== '#map') select(location.hash)
})
select(location.hash)
