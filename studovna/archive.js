import {enterMotion, setSegment} from './motion.js';

const section = document.getElementById('archive');
const host = document.getElementById('archive-frames');
const loading = document.getElementById('archive-loading');
const loadingText = document.getElementById('archive-loading-text');
const retry = loading.querySelector('[data-archive-retry]');
const subjectSwitch = section.querySelector('.archive-subjects');
const subjectButtons = [...subjectSwitch.querySelectorAll('[data-archive-subject]')];
const optionsMenu = section.querySelector('.archive-options');
const returnToYears = section.querySelector('[data-archive-return]');
const subjects = {
  math:{label:'Matematika',url:host.dataset.mathSrc},
  cz:{label:'Čeština',url:host.dataset.czSrc}
};
const archiveStyles = [
  new URL('../subjects/palette.css?v=2b8869741bf6', import.meta.url),
  new URL('../subjects/odraz-colors.css?v=3df64e80536d', import.meta.url)
];
const preference = 'cermat-selected-subject-v1';
const frames = new Map();
let selected = 'math';
let presented;
let pendingTarget = '';

export function archiveSubject() {
  return selected;
}

function remember(subject) {
  selected = subject;
  try { localStorage.setItem(preference,subject); } catch {}
}

try {
  const saved = localStorage.getItem(preference);
  if (Object.hasOwn(subjects,saved)) selected = saved;
} catch {}

// The original subject documents and old bookmarks link here with ?subject=.
const page = new URL(location.href);
const requested = page.searchParams.get('subject');
if (Object.hasOwn(subjects,requested)) {
  remember(requested);
  page.searchParams.delete('subject');
  if (!page.hash) page.hash = 'official';
  history.replaceState(history.state,'',page);
}

function notify(record, data) {
  record.element.contentWindow?.postMessage(data,location.origin);
}

function paint(signal=true) {
  const active = frames.get(selected);
  const visible = !section.hidden;
  if (!visible) presented = undefined;
  else if (active?.ready) presented = active;
  setSegment(subjectSwitch,subjectButtons.find(button=>button.dataset.archiveSubject===selected));

  for (const record of frames.values()) {
    const current = record===active && visible && record.ready;
    const reveal = record===presented;
    if (reveal && record.element.hidden && record.layout!=='paper') {
      enterMotion(record.element,{duration:210,distance:0});
    }
    record.element.hidden = !reveal;
    record.element.inert = !current;
    record.element.setAttribute('aria-hidden',String(!current));
    if (signal && record.ready) {
      notify(record,{type:'CERMAT_SUBJECT_VISIBILITY',active:current && !document.hidden,choice:selected});
    }
  }

  loading.hidden = !visible || !!active?.ready;
  const delayed = !!active?.delayed;
  const message = delayed ? 'Archiv se načítá pomaleji. Zkus načíst zadání znovu.' : 'Načítám archiv testů…';
  if (loadingText.textContent!==message) loadingText.textContent = message;
  retry.hidden = !delayed;
  const paper = visible && active?.layout==='paper';
  document.body.classList.toggle('archive-paper',paper);
  section.classList.toggle('is-paper',paper);
  returnToYears.hidden = active?.layout!=='content';

  if (visible && active?.ready && pendingTarget) {
    const target = pendingTarget;
    pendingTarget = '';
    notify(active,{type:'ODRAZ_ARCHIVE_NAV',target});
  }
}

function applyPalette(frame) {
  const doc = frame.contentDocument;
  if (!doc?.documentElement.dataset.subject) return;
  const loaded = new Set([...doc.querySelectorAll('link[rel="stylesheet"]')].map(link => new URL(link.href).pathname));
  // Older HTML may still come from the offline cache.
  for (const style of archiveStyles) {
    if (loaded.has(style.pathname)) continue;
    const link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.href = style.href;
    doc.head.append(link);
  }
}

function load(subject) {
  if (frames.has(subject)) return;
  const element = document.createElement('iframe');
  element.title = 'Archiv CERMAT – '+subjects[subject].label;
  element.dataset.subject = subject;
  element.hidden = true;
  const record = {element,ready:false,layout:'library'};
  frames.set(subject,record);
  host.append(element);
  loadFrame(subject,record);
}

function loadFrame(subject,record) {
  record.delayed = false;
  clearTimeout(record.timeout);
  record.timeout = setTimeout(()=>{
    record.delayed = true;
    paint(false);
  },15000);
  record.element.src = subjects[subject].url;
}

export function showArchive(visible) {
  if (section.hidden===!visible) return;
  section.hidden = !visible;
  if (visible) load(selected);
  paint();
}

export function archiveTarget(target, subject) {
  optionsMenu.open = false;
  pendingTarget = target;
  if (subject && Object.hasOwn(subjects,subject)) select(subject);
  paint(false);
}

function select(subject) {
  if (!Object.hasOwn(subjects,subject) || selected===subject) return;
  remember(subject);
  load(selected);
  paint();
}

section.addEventListener('click',event=>{
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.archiveSubject) archiveTarget('home',button.dataset.archiveSubject);
  if (button.dataset.archiveTarget) {
    if (optionsMenu.contains(button) || button===returnToYears) optionsMenu.querySelector('summary').focus();
    archiveTarget(button.dataset.archiveTarget);
  }
  if (button===retry) {
    const frame = frames.get(selected);
    if (frame && !frame.ready) {
      loadFrame(selected,frame);
      paint(false);
    }
  }
});
subjectSwitch.addEventListener('keydown',event=>{
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  event.preventDefault();
  const next = event.key==='Home' ? 'math' : event.key==='End' ? 'cz' : selected==='math' ? 'cz' : 'math';
  archiveTarget('home',next);
  subjectButtons.find(button=>button.dataset.archiveSubject===next).focus();
});
addEventListener('message',event=>{
  if (event.origin!==location.origin) return;
  const record = [...frames.values()].find(frame=>frame.element.contentWindow===event.source);
  if (!record) return;
  if (event.data?.type==='CERMAT_SUBJECT_READY') {
    applyPalette(record.element);
    clearTimeout(record.timeout);
    record.ready = true;
    paint();
  }
  if (event.data?.type==='ODRAZ_ARCHIVE_LAYOUT' && ['paper','library','content'].includes(event.data.layout)) {
    record.layout = event.data.layout;
    paint(false);
  }
});
document.addEventListener('visibilitychange',()=>paint());
addEventListener('pagehide',()=>{
  for (const record of frames.values()) if (record.ready) notify(record,{type:'CERMAT_SUBJECT_VISIBILITY',active:false,choice:selected});
});
addEventListener('pageshow',()=>paint());
