import {subjects, topics, questions} from './lessons.js';
import {facts} from './editorial/facts.js';
import {archiveTarget, showArchive} from './archive.js';
import {paperPanel, mountPaper, disposePaper, flushPaper, mountReviewPapers} from './math-paper.js';
import {enterMotion, fillMotion, setSegment} from './motion.js';

const icons = {
  generator:'<path d="M3 6h3c4.5 0 7.5 12 12 12h3M3 18h3c2 0 3-2 4.2-3.7m3.6-4.6C15 7.8 16 6 18 6h3M18 3l3 3-3 3m0 6 3 3-3 3"/>',
  refresh:'<path d="M20 6v5h-5M4 18v-5h5"/><path d="M19.5 10a8 8 0 0 0-14-3M4.5 14a8 8 0 0 0 14 3"/>',
  home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-6h6v6"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  clipboard:'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6m-6 4h6"/>',
  loop:'<path d="M20 11a8 8 0 1 0-2 6m2-11v5h-5"/>',
  chart:'<path d="M3 3v17a1 1 0 0 0 1 1h17M8 15v-3m5 3V8m5 7V5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calculator:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 12h1m6 0h1m-8 4h1m6 0h1"/>',
  book:'<path d="M3 5c4-2 7 0 9 2 2-2 5-4 9-2v14c-4-2-7 0-9 2-2-2-5-4-9-2zm9 2v14"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  arrowUpRight:'<path d="M7 17 17 7M7 7h10v10"/>',
  hint:'<path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2z"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const icon = (name, cls='') => `<svg class="${cls}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const key = 'odraz-studovna-v1';
const defaultRoute = 'home';
const nav = [
  ['home','home','Můj plán','Plán'],
  ['official','clipboard','Testy CERMAT','Testy'],['practice','target','Procvičovat','Trénink'],
  ['generator','generator','Generátor','Sady'],
  ['mistakes','loop','Chyby','Chyby'],
  ['progress','chart','Můj pokrok','Pokrok']
];
const lookup = new Map(questions.map(q=>[q.id,q]));
const legacyPracticeRoutes = new Map([['practice-math','math'],['practice-cz','cz']]);
const routes = new Set([...nav.map(([id])=>id),'exams','facts','session','results']);
const isArchiveRoute = value => value==='official'||value==='practice';
const initial = {settings:{minutes:10,date:'',name:''},history:[],stats:{},active:null,result:null};
let state;
try {
  const saved=JSON.parse(localStorage.getItem(key));
  state=saved ? {...initial,...saved,settings:{...initial.settings,...saved.settings}} : structuredClone(initial);
} catch { state=structuredClone(initial); }
let route = defaultRoute, showHint = false, timer, selected = null;
let overviewExpanded = matchMedia('(min-width: 900px)').matches;
const dailySeed=Number(dayKeySeed(new Date()));
let factSubject=dailySeed%2===0?'math':'czech', factPage=8, savedFact=null;
function dayKeySeed(date) {
  return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
}
const el = id=>document.getElementById(id);
const dialog=el('dialog');
const dayKey = (d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const dayOf = date=>new Date(date+'T12:00:00');
const longDate = d => new Intl.DateTimeFormat('cs-CZ',{weekday:'long',day:'numeric',month:'long'}).format(d);
const shortDate = d => new Intl.DateTimeFormat('cs-CZ',{day:'numeric',month:'short'}).format(d);
const formatTime = (s,initial=0)=>[Math.floor((s+initial)/60), (s+initial)%60].map(v=>String(v).padStart(2,'0')).join(':');
const plural = (n,one,few,many)=>n===1?one:n>=2&&n<=4?few:many;
const tasks = n=>`${n} ${plural(n,'úloha','úlohy','úloh')}`;
const choose = n=>String.fromCharCode(65+n);
const answeredCount = s=>Object.values(s.answers).filter(value=>value!=null).length;

function parseNumber(value) {
  const clean = String(value ?? '').trim().replace('−','-').replaceAll(',', '.').replace(/\s*\/\s*/, '/');
  const number = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
  const parts = clean.split('/');
  if(parts.length>2 || !parts.every(part=>number.test(part)))return NaN;
  return parts.length===1 ? Number(parts[0]) : Number(parts[0])/Number(parts[1]);
}
function correctAnswer(q,value) {
  if(q.options)return value===q.correct;
  return Math.abs(parseNumber(value)-q.correct)<1e-9;
}
function displayAnswer(q,value) {
  if(value==null)return '—';
  return esc(q.options ? q.options[value] : String(value).replace('.',','));
}

function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); }
  catch { el('announcer').textContent='Postup se nepodařilo uložit do prohlížeče.'; }
}
function track() {
  const history = state.history;
  const correct = history.reduce((n,r)=>n+r.correct,0);
  const answered = history.reduce((n,r)=>n+r.answered,0);
  const minutes = history.reduce((n,r)=>n+r.seconds,0)/60;
  return {correct,answered,minutes,sessions:history.length};
}
function missed() {
  return questions.filter(q=>state.stats[q.id]?.needsReview);
}
function studyToday(date=dayKey()) {
  const sessions = state.history.filter(r=>r.day===date);
  return {seconds:sessions.reduce((n,r)=>n+r.seconds,0),sessions};
}
function week() {
  const today=new Date(), monday=new Date(today);
  monday.setDate(today.getDate()-(today.getDay()+6)%7);
  return Array.from({length:7},(_,i)=>{
    const day=new Date(monday);
    day.setDate(day.getDate()+i);
    return {key:dayKey(day), label:['Po','Út','St','Čt','Pá','So','Ne'][i],day};
  });
}
function streak() {
  const practiced=new Set(state.history.map(r=>r.day));
  let day=new Date();
  if(!practiced.has(dayKey(day))) day.setDate(day.getDate()-1);
  let n=0;
  while(practiced.has(dayKey(day))) {n++; day.setDate(day.getDate()-1);}
  return n;
}
function examDays() {
  if(!state.settings.date) return null;
  return Math.round((dayOf(state.settings.date)-dayOf(dayKey()))/86400000);
}
function navLinks(mobile=false) {
  return nav.filter(([id])=>mobile || id!=='mistakes').map(([id,ico,label,short])=>`<button type="button" data-go="${id}">${mobile?icon(ico):''}<span>${mobile?short:label}</span></button>`).join('');
}
function paintChrome() {
  if (!el('top').children.length) {
    el('mobile').innerHTML=navLinks(true);
    el('top').innerHTML=`<div class="top-inner">
      <button class="brand" type="button" data-go="home" aria-label="Odraz, můj plán"><img src="./icons/odraz-96.png" width="40" height="40" alt=""><span><strong>Odraz</strong><small>Přijímačky · 9. třída</small></span></button>
      <nav class="top-nav" aria-label="Hlavní navigace">${navLinks()}</nav>
    </div>`;
  }
  const active=['exams','session','results'].includes(route)?'practice':route;
  for (const button of document.querySelectorAll('.top-nav [data-go],#mobile [data-go]')) {
    if (button.dataset.go===active) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
}
function setRoute(next, options={}) {
  const practiceBookmark = legacyPracticeRoutes.get(next);
  if (practiceBookmark) next='practice';
  if (!routes.has(next)) next=defaultRoute;
  if(next==='session'&&!state.active)next='home';
  if(next==='results'&&!state.result)next='home';
  const s=state.active;
  if(s&&!s.exam) {
    if(route==='session'&&next!=='session') stopClock(s);
    if(next==='session'&&!s.begin){s.begin=Date.now();save();}
  }
  const changed=route!==next || !el('top').children.length;
  route=next;
  if (next==='official') archiveTarget(options.archiveView||'home',options.archiveSubject);
  if (next==='practice') archiveTarget('topics',practiceBookmark||options.archiveSubject);
  showHint=false;
  selected=next==='session'&&!s?.exam?s?.draft?.[s.ids[s.index]]??null:null;
  if (options.fromHash && practiceBookmark) history.replaceState({route},'','#practice');
  else if(!options.fromHash && changed) history.pushState({route},'',next===defaultRoute?location.pathname+location.search:'#'+next);
  render();
  window.scrollTo(0,0);
  if(changed) enterMotion(isArchiveRoute(next)?el('archive').querySelector('.archive-header'):el('main'),{distance:next==='session'?0:6});
  if(options.focus!==false) (isArchiveRoute(next)?el('archive').querySelector('h1'):el('main')).focus({preventScroll:true});
}
function navBack() {
  const next=location.hash.slice(1)||defaultRoute;
  setRoute(next,{fromHash:true,focus:false});
}
function buttons(text, action, value='', cls='button primary') {
  return `<button class="${cls}" data-action="${action}" data-value="${esc(value)}">${text}</button>`;
}
function heading(label,title,description) {
  return `<header class="page-intro"><p class="eyebrow">${label}</p><h1>${title}</h1><p>${description}</p></header>`;
}
const portraits = {
  math:{file:'komensky.webp',name:'Jan Amos Komenský',credit:'George Glover, 1642 · volné dílo',url:'https://commons.wikimedia.org/wiki/File:Comenius_by_George_Glover.jpg'},
  czech:{file:'jungmann.webp',name:'Josef Jungmann',credit:'Antonín Machek, 1833 · snímek Ablakok, CC BY-SA 4.0',url:'https://commons.wikimedia.org/wiki/File:Anton%C3%ADn_Machek_-_Portrait_of_Josef_Jungmann.jpg'}
};
function factPool() {
  return facts.filter(fact=>fact.subject===factSubject);
}
function dailyFact() {
  const pool=factPool();
  return pool.find(fact=>fact.id===savedFact) ?? pool[dailySeed%pool.length];
}
function segments(items,active,action,label,style='') {
  const index=items.findIndex(([id])=>id===active);
  return `<div class="segmented ${style}" style="--segments:${items.length};--segment:${Math.max(0,index)}" role="group" aria-label="${label}">${items.map(([id,name])=>
    `<button type="button" data-action="${action}" data-value="${id}" aria-pressed="${active===id}">${name}</button>`
  ).join('')}</div>`;
}
const subjectItems=Object.entries(subjects).map(([id,subject])=>[id,subject.name]);
function factTabs() {
  return segments(subjectItems,factSubject,'fact-subject','Obor zajímavostí','facts-tabs');
}
function sourceLink(fact) {
  if(!/^https?:\/\//i.test(fact.url))return '';
  return `<a href="${esc(fact.url)}" target="_blank" rel="noopener noreferrer" title="${esc(fact.credit)}">Ověřit ve zdroji</a>`;
}
function portraitCard() {
  const item=portraits[factSubject];
  return `<figure class="fact-portrait"><img src="./studovna/editorial/${item.file}" alt="${item.name}" width="104" height="126"><figcaption><strong>${item.name}</strong><a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.credit}</a></figcaption></figure>`;
}
function factFeature() {
  const fact=dailyFact();
  return `<aside class="home-fact" aria-label="Zajímavost dne">
    <button class="home-fact-link" type="button" data-go="facts">
      <span class="eyebrow">Věděl jsi, že…?</span>
      <strong>${esc(fact.title)}</strong>
      <span class="home-fact-text">${esc(fact.text)}</span>
    </button>
  </aside>`;
}
function factContent() {
  const fact=dailyFact();
  return `<h2>${esc(fact.title)}</h2><p class="fact-text">${esc(fact.text)}</p>
    <div class="fact-links">${sourceLink(fact)}${buttons('Další zajímavost','next-fact','','text-button')}</div>`;
}
function factList() {
  const pool=factPool();
  return `<div class="facts-grid">${pool.slice(0,factPage).map(fact=>
    `<article class="card fact-entry"><h2>${esc(fact.title)}</h2><p>${esc(fact.text)}</p>${sourceLink(fact)}</article>`
  ).join('')}</div>${pool.length>factPage?buttons('Zobrazit další zajímavosti','more-facts','','button outline facts-more'):''}`;
}
function factsView() {
  return heading('Zajímavosti','Věděl jsi, že…?','Původní zajímavosti z CERMATu o matematice, češtině a dějinách vzdělávání. U každé najdeš zdroj.')+
    `<div class="facts-layout"><div>${factTabs()}
      <article class="card daily-fact"><p class="eyebrow">Zajímavost dne</p><div id="daily-fact-content">${factContent()}</div></article>
      <div id="fact-list">${factList()}</div></div>
    <aside class="card facts-author" id="facts-author">${portraitCard()}</aside></div>`;
}
function home() {
  const today=studyToday(), goal=state.settings.minutes, mins=Math.floor(today.seconds/60);
  const fraction=Math.min(today.seconds/(goal*60),1);
  const review=missed().length, run=streak(), date=dayKey();
  const exerciseCount=goal<=5?4:goal<=10?6:9;
  const fullDate=longDate(new Date());
  const dateLabel=fullDate[0].toUpperCase()+fullDate.slice(1);
  const days=examDays();
  const countdown=days===null?'':days>0?`Do zkoušky ${days} ${plural(days,'den','dny','dní')}`:days===0?'Zkouška dnes':'Termín zkoušky minul';
  const unfinished=state.active;
  const trainingButton=(label,action,value='')=>buttons(label+icon('arrowUpRight'),action,value,'button primary home-train');
  const topicBadges={math:'÷',czech:'Aa'};

  return `<header class="home-heading">
    <div><time class="home-date" datetime="${date}">${dateLabel}</time>
      <h1>${state.settings.name?`Ahoj, <em>${esc(state.settings.name)}.</em>`:'Dnešní plán'}</h1></div>
    ${countdown?`<p class="home-countdown">${icon('calendar')} ${countdown}</p>`:''}
  </header>
  <div class="home-grid">
    <section class="home-next" aria-labelledby="home-next-title">
      <p class="eyebrow">${unfinished?'Rozpracováno':'Matematika a čeština'}</p>
      <h2 id="home-next-title">${unfinished?esc(unfinished.title):'Denní trénink'}</h2>
      <p class="home-next-meta">${unfinished?`Úloha ${unfinished.index+1} z ${unfinished.ids.length}`:
        `${tasks(exerciseCount)} <span aria-hidden="true">·</span> přibližně ${goal} ${plural(goal,'minuta','minuty','minut')}`}</p>
      <div class="home-next-actions">${unfinished?
        trainingButton('Pokračovat','resume')+buttons('Nový denní trénink','start','daily','text-button'):
        trainingButton('Spustit trénink','start','daily')}</div>
    </section>
    <div class="home-shortcuts">
      <div class="gen-shortcuts">
      <button type="button" class="home-choice home-archive" data-go="official">
        <span class="home-topic-icon">${icon('clipboard')}</span>
        <span><strong>Oficiální testy CERMAT</strong><small>Původní zadání, časový limit a pracovní papír.</small></span>
        <span class="home-choice-plus" aria-hidden="true">→</span>
      </button>
      <button type="button" class="home-choice" data-go="generator">
        <span class="home-topic-icon">${icon('generator')}</span>
        <span><strong>Generátor úloh</strong><small>Vlastní sada z matematiky nebo češtiny.</small></span>
        <span class="home-choice-plus" aria-hidden="true">+</span>
      </button>
      </div>
      <section class="home-topic-section" aria-labelledby="home-topics-title">
        <h2 id="home-topics-title">Procvičování podle témat</h2>
        <div class="home-choices">
          ${Object.entries(subjects).map(([id,subject])=>`<button type="button" class="home-choice" data-action="subject" data-value="${id}">
            <span class="home-topic-icon" aria-hidden="true">${topicBadges[id]}</span>
            <span><strong>${subject.name}</strong><small>${subject.desc}</small></span><span class="home-choice-plus" aria-hidden="true">+</span>
          </button>`).join('')}
        </div>
      </section>
    </div>
    <section class="weekly home-week" aria-labelledby="home-week-title">
      <h2 id="home-week-title">Tento týden</h2>
      <div class="days">${week().map(({key,label,day})=>{const did=studyToday(key);return `<div class="day ${key===date?'today':''} ${did.sessions.length?'did':''}" aria-label="${esc(longDate(day))}${did.sessions.length?', procvičeno':''}"><span>${label}</span><strong>${did.sessions.length?icon('check'):day.getDate()}</strong></div>`;}).join('')}</div>
      <div class="goal"><div><button type="button" class="home-goal-setting" data-action="settings" aria-label="Upravit denní cíl a nastavení plánu">Denní cíl</button><strong>${fraction>=1?'Splněno':mins+' / '+goal+' min'}</strong></div>
        <div class="track" role="progressbar" aria-label="Denní cíl" aria-valuenow="${Math.round(fraction*100)}"><span style="--value:${fraction}"></span></div>
      </div>
      ${run?`<div class="weekly-foot"><span>Série</span><strong>${run} ${plural(run,'den','dny','dní')}</strong></div>`:''}
    </section>
    ${factFeature()}
    ${review?`<section class="review-card home-review"><h2>Vrať se k chybám</h2><p>${tasks(review)} ${plural(review,'čeká','čekají','čeká')} na druhý pokus.</p><button type="button" class="text-button" data-go="mistakes">Deník chyb</button></section>`:''}
  </div>`;
}
function examView() {
  return heading('Test nanečisto','Změř si síly.','Krátká zkouška z vlastních úloh Odrazu pro trénink tempa. Výsledek a řešení uvidíš po odevzdání.')+
  `<div class="archive-modes"><button type="button" data-go="practice">Zpět na procvičování</button><span class="active-mode" aria-current="page">Krátké testy Odraz</span></div>`+
  `<div class="exam-grid">${Object.entries(subjects).map(([id,s])=>`<article class="card exam-card"><span class="subject-icon ${s.color}">${icon(s.icon)}</span><h2>${s.name}</h2><p>${s.desc}</p><div class="exam-meta"><span>${icon('clipboard')} 12 úloh</span><span>${icon('clock')} 15 minut</span></div>${buttons('Spustit test','start','exam-'+id)}</article>`).join('')}</div>
  <section class="card exam-info"><h2>Jak test funguje</h2><ul><li>Mezi úlohami se můžeš vracet a měnit odpovědi.</li><li>Čas běží i při zavření stránky. Rozpracovaný test otevřeš z plánu.</li><li>Po vypršení času se test vyhodnotí. Vynechané úlohy si můžeš projít v řešení.</li></ul></section>`;
}
function mistakeView() {
  const pending=missed(), grouped=Object.entries(topics).map(([id,t])=>({t,items:pending.filter(q=>q.topic===id)})).filter(group=>group.items.length);
  return heading('Opakování','Deník chyb.','Sem se ukládají chyby z krátkých tréninků Odrazu. Chyby z archivu najdeš v rozboru jednotlivých pokusů.')+
    `<div class="row">${buttons('Historie matematiky CERMAT','archive-history','math','text-button')}${buttons('Historie češtiny CERMAT','archive-history','cz','text-button')}</div>`+
    (pending.length?`<section class="card review-list"><div class="section-head"><h2>${tasks(pending.length)} k zopakování</h2>${buttons('Spustit opakování','start','review')}</div>
    ${grouped.map(({t,items})=>`<details><summary><strong>${t.name}</strong><span>${tasks(items.length)}</span></summary><ul>${items.map(q=>`<li>${esc(q.prompt)} · Vlastní úloha Odrazu</li>`).join('')}</ul></details>`).join('')}</section>`:
    `<section class="card empty"><span class="subject-icon lavender">${icon('loop')}</span><h2>V deníku zatím nic není.</h2><p>Po tréninku se sem můžeš vrátit a zkusit těžší úlohy znovu.</p><button class="button primary" data-go="practice">Vybrat téma</button></section>`);
}
function progressView() {
  const t=track(), accuracy=t.answered ? Math.round(t.correct/t.answered*100)+' %':'—';
  const days=week(), max=Math.max(state.settings.minutes*60,...days.map(({key})=>studyToday(key).seconds));
  return heading('Výsledky','Můj pokrok.','Přehled dokončených tréninků, úspěšnosti a času věnovaného přípravě.')+
  `<section class="mini-test archive-feature progress-archive"><span class="subject-icon">${icon('clipboard')}</span><div><h2>Výsledky CERMAT</h2><p>Rozepsané pokusy a výsledky oficiálních termínů najdeš v archivu podle předmětu.</p></div>${buttons('Otevřít historii','archive-history','','button outline')}</section>
  <div class="metrics"><div class="card"><span>Dokončené tréninky</span><strong>${t.sessions}</strong></div><div class="card"><span>Úspěšnost odpovědí</span><strong>${accuracy}</strong></div><div class="card"><span>Čas v dokončených trénincích</span><strong>${Math.floor(t.minutes)} <small>min</small></strong></div></div>
  <div class="progress-split"><section class="card chart"><div class="section-head"><h2>Studium tento týden</h2></div>
  <div class="bars">${days.map(({key,label,day})=>{const seconds=studyToday(key).seconds;return `<div><div class="bar-area" aria-label="${esc(shortDate(day))} · ${Math.floor(seconds/60)} minut"><span style="--bar:${Math.max(2,seconds/max*100)}%"></span></div><span>${label}</span></div>`;}).join('')}</div></section>
  <section class="card history"><h2>Poslední tréninky</h2>${state.history.length?state.history.slice(0,6).map(r=>`<div class="history-line"><div><strong>${esc(r.title)}</strong><small>${shortDate(dayOf(r.day))} · ${tasks(r.ids.length)}</small></div><span>${r.correct}/${r.ids.length}</span>${buttons('Rozbor','report',r.id,'text-button')}</div>`).join(''):'<p>Zde se zobrazí výsledky, jakmile dokončíš první trénink.</p>'}</section></div>`;
}
function shuffled(pool) {
  const a=[...pool];
  for(let i=a.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function priority(q) {
  const stat=state.stats[q.id];
  return stat?.needsReview?0:!stat?1:2+Math.min(stat.attempts,60);
}
function start(mode,replace=false) {
  if (state.active&&!replace) {
    openDialog('Rozpracovaný trénink',`<p>Rozpracoval/a jsi „${esc(state.active.title)}“. Můžeš pokračovat, nebo rozpracovaný pokus nahradit novým.</p><div class="dialog-actions">${buttons('Nahradit pokus','replace',mode,'button outline')}${buttons('Pokračovat','resume')}</div>`);
    return;
  }
  let chosen,title;
  const exam=mode.startsWith('exam-');
  if(exam) {
    const subject=mode.slice(5);
    const ids=Object.keys(topics).filter(id=>topics[id].subject===subject);
    chosen=shuffled(ids.flatMap(id=>shuffled(questions.filter(q=>q.topic===id && q.level==='exam')).slice(0,4)));
    title='Test nanečisto · '+subjects[subject].name;
  } else if(mode==='daily') {
    const n=state.settings.minutes<=5?4:state.settings.minutes<=10?6:9;
    const pick=(subject,count)=>shuffled(questions.filter(q=>q.subject===subject)).sort((a,b)=>priority(a)-priority(b)).slice(0,count);
    chosen=shuffled([...pick('math',Math.ceil(n/2)),...pick('czech',Math.floor(n/2))]);
    title='Denní trénink';
  } else if(mode==='review') {
    chosen=shuffled(missed()).slice(0,12);
    title='Opakování chyb';
  } else {
    const warmup=mode.startsWith('warmup-'), topic=warmup?mode.slice(7):mode;
    chosen=shuffled(questions.filter(q=>q.topic===topic && (q.level==='warmup')===warmup)).sort((a,b)=>priority(a)-priority(b));
    title=topics[topic].name+(warmup?' · rozcvička':'');
  }
  if(!chosen.length)return;
  state.active={id:Date.now().toString(36),mode,exam,title,ids:chosen.map(q=>q.id),answers:{},index:0,elapsed:0,
    deadline:exam?Date.now()+900000:null,begin:Date.now(), hints:[]};
  save(); closeDialog();setRoute('session');
}
function questionOverview(s) {
  const done=answeredCount(s);
  const fraction=done/s.ids.length;
  const positions=s.ids.map((id,i)=>{
    const filled=s.answers[id]!=null;
    const current=i===s.index;
    const label=`Úloha ${i+1}${filled?', zodpovězená':''}`;
    const currentAttr=current?'aria-current="step"':'';
    return s.exam
      ? `<button type="button" class="${filled?'filled':''}" ${currentAttr} data-action="jump" data-value="${i}" aria-label="${label}">${i+1}</button>`
      : `<span class="${filled?'filled':''}" ${currentAttr} aria-label="${label}">${i+1}</span>`;
  }).join('');
  return `<aside class="study-sidebar"><details class="study-overview" ${overviewExpanded?'open':''}>
    <summary><strong>Přehled úloh</strong><span data-study-count>${done} z ${s.ids.length} zodpovězeno</span></summary>
    <div class="study-overview-body">
      <div class="track study-track" role="progressbar" aria-label="Průběh tréninku" aria-valuenow="${Math.round(fraction*100)}"><span style="--value:${fraction}"></span></div>
      <div class="jump" aria-label="Úlohy v tréninku">${positions}</div>
    </div>
  </details></aside>`;
}
function questionContext(question){
  const passage=question.passage?`<div class="passage"><h3>Výchozí text</h3><p>${esc(question.passage)}</p></div>`:'';
  if(!question.table)return passage;
  const [header,...rows]=question.table;
  return passage+`<div class="passage"><table><caption>Výchozí tabulka</caption><thead><tr>${header.map(cell=>`<th scope="col">${esc(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,...cells])=>`<tr><th scope="row">${esc(label)}</th>${cells.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function questionView() {
  const s=state.active, q=lookup.get(s.ids[s.index]), topic=topics[q.topic];
  const submitted=Object.hasOwn(s.answers,q.id);
  const answered=s.answers[q.id];
  const canChange=s.exam||!submitted;
  const pick=s.exam?answered:canChange?selected:answered;
  const isCorrect=submitted&&correctAnswer(q,answered);
  const hasHint=showHint||s.hints.includes(q.id);
  const showsFeedback=submitted&&!s.exam;
  const total=s.ids.length;
  return `<div class="study" data-attempt="${esc(s.id)}">
    <header class="study-head"><div><p class="eyebrow">${subjects[q.subject].name} · ${topic.name} · ${q.level==='warmup'?'Rozcvička Odrazu':'Vlastní úloha Odrazu'}</p><h1>${esc(s.title)}</h1></div>
      <div class="study-actions"><span class="study-time">${icon('clock')} <span id="timer" aria-label="${s.exam?'Zbývající čas':'Čas v tréninku'}">${formatTime(timerValue())}</span></span>${buttons('Uložit a odejít','pause','','button outline')}</div>
    </header>
    <div class="study-layout">
    ${questionOverview(s)}
    <article class="card question"><header class="question-heading"><p class="study-status">Úloha ${s.index+1} z ${total}</p><h2 tabindex="-1">${esc(q.prompt)}</h2></header>${questionContext(q)}
    ${q.subject==='math' ? paperPanel() : ''}
    <section class="answer-sheet final-answers" aria-labelledby="answer-title"><h3 id="answer-title">${icon('clipboard')} Odpovědní list</h3>
    ${q.options?`<div class="options" role="group" aria-label="Možnosti odpovědi">
      ${q.options.map((option,i)=>`<button class="option ${pick===i?'selected':''} ${showsFeedback&&i===q.correct?'correct':''} ${showsFeedback&&i===answered&&i!==q.correct?'wrong':''}" data-action="answer" data-value="${i}" aria-pressed="${pick===i}" ${canChange?'':'disabled'}>
        <span class="letter">${choose(i)}</span><span>${esc(option)}</span>${showsFeedback&&i===q.correct?icon('check'):''}</button>`).join('')}
    </div>`:`<form id="numeric-form" class="numeric-answer"><label for="numeric">Tvoje odpověď</label><input id="numeric" type="text" autocomplete="off" spellcheck="false" maxlength="24" placeholder="Např. 2,5 nebo 5/2" value="${esc(pick)}" ${canChange?'':'disabled'} aria-describedby="numeric-help"><p id="numeric-help">Zadej číslo nebo zlomek bez jednotky.</p></form>`}
    ${!s.exam&&hasHint&&!submitted?`<div class="hint-note">${icon('hint')}<span>${esc(q.hint)}</span></div>`:''}
    ${showsFeedback?`<div class="feedback ${isCorrect?'positive':''}" role="status"><strong>${isCorrect?'Správně.':answered===null?'Přeskočeno.':'Tady je správný postup.'}</strong><p>Tvoje odpověď <strong>${displayAnswer(q,answered)}</strong> · správná odpověď <strong>${displayAnswer(q,q.correct)}</strong></p><p>${esc(q.explanation)}</p></div>`:''}
    <div class="question-actions">
    ${s.exam?`<div>${s.index>0?buttons('Předchozí','prev','','button outline'):''}</div><div>${submitted?buttons('Smazat odpověď','clear','','text-button'):''}${s.index+1===total?buttons('Odevzdat test','finish'):buttons('Další úloha','next')}</div>`:
      showsFeedback?buttons(s.index+1===total?'Zobrazit výsledek':'Další úloha','next'):
      `<div>${buttons(icon('hint')+' Nápověda','hint','','text-button')}${buttons('Přeskočit','skip','','text-button')}</div><button class="button primary" data-action="check" ${selected===null?'disabled':''}>Ověřit odpověď</button>`}
    </div>
    ${s.exam&&s.index+1!==total?`<div class="finish-mini">${buttons('Odevzdat test','finish','','text-button')}</div>`:''}
    </section></article></div></div>`;
}
function results() {
  const r=state.result;
  const percent=Math.round(r.correct/r.ids.length*100);
  return `<div class="results">${heading('Výsledek',r.correct===r.ids.length?'Plný počet.':'Trénink dokončen.',esc(r.title))}<section class="result-hero"><div><p>Správně vyřešeno</p><strong>${r.correct} <small>z ${r.ids.length}</small></strong></div><div><span>${percent} %</span><span>${formatTime(r.seconds)} · čas</span></div></section>
    <div class="result-actions"><button class="button primary" data-go="home">Zpět na plán</button><button class="button outline" data-go="mistakes">Deník chyb</button></div>
    <section class="solutions"><h2>Rozbor úloh</h2>${r.ids.map((id,i)=>{
      const q=lookup.get(id),value=r.answers[id],correct=correctAnswer(q,value);
      const paper = q.subject==='math' ? `<details class="odraz-paper-review" data-paper-review="${esc(id)}" hidden></details>` : '';
      return `<details class="card solution"><summary><span class="solution-index">${i+1}</span><strong>${esc(q.prompt)}</strong><span class="solution-status ${correct?'correct':''}">${correct?'Správně':value==null?'Vynecháno':'Chyba'}</span></summary><div><p>Vlastní úloha Odrazu${q.level==='warmup'?' · rozcvička':''}</p>${questionContext(q)}<p>Tvoje odpověď <strong>${displayAnswer(q,value)}</strong></p><p>Správná odpověď <strong>${displayAnswer(q,q.correct)}</strong></p><p>${esc(q.explanation)}</p>${paper}</div></details>`;
    }).join('')}</section></div>`;
}
function timerValue(s=state.active) {
  if(!s)return 0;
  return s.exam?Math.max(0,Math.ceil((s.deadline-Date.now())/1000)):
    Math.max(0,(s.begin ? Math.floor((Date.now()-s.begin)/1000) : 0)+s.elapsed);
}
function stopClock(s) {
  if(!s.begin)return;
  s.elapsed=timerValue(s);
  s.begin=null;
  save();
}
function pause() {
  setRoute('home');
}
function finish(automatic=false) {
  const s=state.active;
  if(!s)return;
  if(s.exam&&!automatic) {
    const blanks=s.ids.length-Object.keys(s.answers).length;
    openDialog('Odevzdat test?',`<p>${blanks?`Zbývá ${tasks(blanks)} bez odpovědi.`:'Máš vyplněné všechny odpovědi.'} Po odevzdání uvidíš kompletní rozbor.</p><div class="dialog-actions">${buttons('Vrátit se','close','','button outline')}${buttons('Odevzdat a vyhodnotit','submit')}</div>`);
    return;
  }
  let correct=0, answered=0;
  for(const id of s.ids) {
    const value=s.answers[id], q=lookup.get(id);
    if(value==null) continue;
    const right=correctAnswer(q,value);
    if(right)correct++;
    answered++;
    state.stats[id]={lastCorrect:right,needsReview:!right,attempts:(state.stats[id]?.attempts??0)+1};
  }
  const seconds=s.exam?Math.min(900, Math.round((Date.now()-s.begin)/1000)):timerValue(s);
  const result={id:s.id,title:s.title,ids:s.ids,answers:s.answers,correct,answered,seconds,day:dayKey()};
  state.history.unshift(result);
  state.result=result;
  state.active=null;
  save();closeDialog();setRoute('results');
}
function step(value) {
  const s=state.active;
  if (value>=s.ids.length){finish();return;}
  s.index=Math.max(0,value);showHint=false;selected=s.draft?.[s.ids[s.index]]??null;save();render();
  window.scrollTo(0,0);
  const question=el('main').querySelector('.question-heading');
  enterMotion(question,{duration:210,distance:0});
  question.querySelector('h2').focus({preventScroll:true});
}
function respond(chosen) {
  const s=state.active,q=lookup.get(s.ids[s.index]);
  s.answers[q.id]=chosen;
  if(s.draft)delete s.draft[q.id];
  selected=null;
  save();render();
  const feedback=el('main').querySelector('.feedback');
  feedback?.scrollIntoView({block:'nearest'});
  enterMotion(feedback,{duration:200,distance:0});
  el('main').querySelector('.question-actions [data-action=next]')?.focus({preventScroll:true});
}
function openDialog(title,content) {
  dialog.innerHTML=`<div class="dialog-head"><h2>${title}</h2><button class="icon-btn" data-action="close" aria-label="Zavřít">${icon('close')}</button></div>${content}`;
  if(!dialog.open)dialog.showModal();
}
function closeDialog() { if(dialog.open)dialog.close(); }
function configure() {
  openDialog('Tvůj studijní plán',`<form id="settings-form"><label>Jak ti máme říkat?<input name="name" maxlength="24" placeholder="Nepovinné" value="${esc(state.settings.name)}"></label><label>Denní cíl<select name="minutes">${[5,10,15].map(m=>`<option value="${m}" ${state.settings.minutes===m?'selected':''}>${m} minut</option>`).join('')}</select></label><label>Datum přijímaček<input name="date" type="date" min="2020-01-01" max="2099-12-31" value="${esc(state.settings.date)}"></label><p class="form-note">Plán, výsledky i rozpracovaný trénink se ukládají v tomto prohlížeči.</p><button class="button primary" type="submit">Uložit plán</button></form>`);
}
let generatorCleanup, generatorIntent, renderCycle=0;
function render() {
  const viewId=++renderCycle;
  generatorCleanup?.();generatorCleanup=null;
  clearInterval(timer);
  const main=el('main');
  const previousAttempt=main.querySelector('[data-attempt]')?.dataset.attempt;
  const previousTrack=main.querySelector('.study-track span');
  const overview=main.querySelector('.study-overview');
  if (overview) overviewExpanded=overview.open;
  disposePaper();
  paintChrome();
  const view={home,exams:examView,mistakes:mistakeView,progress:progressView,session:questionView,results,facts:factsView};
  main.hidden=isArchiveRoute(route);
  main.innerHTML=view[route]?.()??'';
  document.querySelector('.body').dataset.route=isArchiveRoute(route)?'official':route;
  showArchive(isArchiveRoute(route)?route:null);
  const shortcut=el('open-generator');
  if(shortcut)shortcut.hidden=route!=='practice';
  if(route==='generator'){
    const intent=generatorIntent||{};
    generatorIntent=null;
    main.innerHTML='<p role="status">Načítám generátor…</p>';
    import('./generator/training.js').then(({openGenerator})=>{
      if(viewId!==renderCycle)return;
      generatorCleanup=openGenerator(main,{
        ...intent,esc,icon,formatTime,openDialog,closeDialog,dayKey,
        catalog:subject=>setRoute('practice',{archiveSubject:subject}),
        complete:record=>{
          if(!state.history.some(row=>row.id===record.id))state.history.unshift(record);
          save();
        }
      });
    }).catch(error=>{
      if(viewId!==renderCycle)return;
      console.error(error);
      main.innerHTML='<p role="alert">Generátor se nepodařilo načíst. Zkontroluj připojení.</p><button class="button outline" data-go="generator">Zkusit znovu</button>';
    });
  }
  if(route==='results') mountReviewPapers(main,state.result.id);
  if(route==='session') {
    const newTrack=main.querySelector('.study-track span');
    if(previousTrack && previousAttempt===state.active.id) {
      fillMotion(newTrack,Number(previousTrack.style.getPropertyValue('--value')),Number(newTrack.style.getPropertyValue('--value')));
    }
    const panel=main.querySelector('.odraz-paper');
    if(panel) mountPaper(panel,state.active.id,state.active.ids[state.active.index]);
    timer=setInterval(()=>{
      const s=state.active;
      if(!s)return;
      const seconds=timerValue();
      el('timer').textContent=formatTime(seconds);
      if(s.exam&&seconds===0) finish(true);
    },500);
  }
}
document.addEventListener('click',event=>{
  const control=event.target.closest('button');
  if(!control||control.disabled)return;
  const {go,action,value}=control.dataset;
  if(go) {setRoute(go);return;}
  const s=state.active;
  switch(action){
    case 'archive-history': setRoute('official',{archiveView:'history',archiveSubject:value});break;
    case 'fact-subject': {
      if(factSubject===value)break;
      factSubject=value;savedFact=null;factPage=8;
      setSegment(control.closest('.segmented'),control);
      el('daily-fact-content').innerHTML=factContent();
      el('fact-list').innerHTML=factList();
      el('facts-author').innerHTML=portraitCard();
      enterMotion(el('fact-list'),{duration:240,distance:0});
      break;
    }
    case 'next-fact': {
      const entries=factPool().filter(fact=>fact.id!==dailyFact().id);
      savedFact=entries[Math.floor(Math.random()*entries.length)].id;
      const content=el('daily-fact-content');
      content.innerHTML=factContent();
      enterMotion(content,{duration:220,distance:0});
      content.querySelector('[data-action="next-fact"]').focus({preventScroll:true});
      break;
    }
    case 'more-facts': {
      const oldCount=factPage;
      factPage+=8;
      const list=el('fact-list');
      list.innerHTML=factList();
      const firstNew=list.querySelectorAll('.fact-entry')[oldCount];
      if(firstNew) {
        firstNew.tabIndex=-1;
        firstNew.focus({preventScroll:true});
        firstNew.scrollIntoView({block:'nearest'});
        enterMotion(firstNew,{duration:230,distance:4});
      }
      break;
    }
    case 'settings': configure();break;
    case 'close': closeDialog();break;
    case 'subject': setRoute('practice',{archiveSubject:value==='czech'?'cz':value});break;
    case 'start': start(value);break;
    case 'replace': start(value,true);break;
    case 'resume':
      if(!s)break;
      closeDialog();
      if(!s.exam&&!s.begin)s.begin=Date.now();
      if(s.exam&&timerValue()===0){finish(true);break;}
      save();setRoute('session');break;
    case 'pause': pause();break;
    case 'answer': {
      if(!s)break;
      const chosen=Number(value);
      if(s.exam)respond(chosen);
      else {
        selected=chosen;
        (s.draft??={})[s.ids[s.index]]=chosen;
        save();
        for(const option of el('main').querySelectorAll('.option')) {
          const picked=option===control;
          option.classList.toggle('selected',picked);
          option.setAttribute('aria-pressed',String(picked));
        }
        el('main').querySelector('[data-action=check]').disabled=false;
      }
      break;
    }
    case 'clear': if(s){delete s.answers[s.ids[s.index]];save();render();} break;
    case 'hint': if(s){s.hints=[...new Set([...s.hints,s.ids[s.index]])];showHint=true;save();render();el('main').querySelector('[data-action="hint"]')?.focus();}break;
    case 'check': if(s&&selected!==null)respond(selected);break;
    case 'skip': if(s)respond(null);break;
    case 'next': if(s)step(s.index+1);break;
    case 'prev': if(s)step(s.index-1);break;
    case 'jump': if(s)step(Number(value));break;
    case 'finish': if(s)finish();break;
    case 'submit': finish(true);break;
    case 'open-generator': {
      generatorIntent={subject:el('archive').querySelector('[data-archive-subject][aria-pressed=true]')?.dataset.archiveSubject};
      setRoute('generator');break;
    }
    case 'report': {
      const row=state.history.find(r=>r.id===value);
      if(!row)break;
      if(row.generator){generatorIntent={report:row};setRoute('generator');break}
      state.result=row;save();setRoute('results');break;
    }
  }
});
document.addEventListener('input',e=>{
  if(e.target.id!=='numeric'||!state.active||route!=='session')return;
  const {value}=e.target, s=state.active, id=s.ids[s.index];
  const valid=Number.isFinite(parseNumber(value));
  if(s.exam){
    if(!valid)delete s.answers[id];
    else s.answers[id]=value.trim();
    const jump=el('main').querySelector('[aria-current="step"]');
    jump?.classList.toggle('filled',valid);
    jump?.setAttribute('aria-label',`Úloha ${s.index+1}${valid?', zodpovězená':''}`);
    const done=answeredCount(s);
    const track=el('main').querySelector('.study-track');
    track.firstElementChild.style.setProperty('--value',done/s.ids.length);
    track.setAttribute('aria-valuenow',String(Math.round(done/s.ids.length*100)));
    el('main').querySelector('[data-study-count]').textContent=`${done} z ${s.ids.length} zodpovězeno`;
    save();
  } else {
    selected=valid?value:null;
    (s.draft??={})[s.ids[s.index]]=selected;
    save();
    el('main').querySelector('[data-action="check"]').disabled=!valid;
  }
});
document.addEventListener('submit',e=>{
  if(e.target.id==='numeric-form'){
    e.preventDefault();
    const s=state.active, input=el('numeric');
    if(s&&!s.exam&&!input.disabled&&Number.isFinite(parseNumber(input.value))) respond(input.value.trim());
    return;
  }
  if(e.target.id!=='settings-form')return;
  e.preventDefault();
  const f = new FormData(e.target);
  state.settings={name:String(f.get('name')).trim(),minutes:Number(f.get('minutes')),date:String(f.get('date'))};
  save();closeDialog();render();el('top').querySelector('button[data-action="settings"]')?.focus();
});
document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  const target=isArchiveRoute(route) ? el('archive').querySelector(document.body.classList.contains('archive-paper')?'iframe:not([hidden])':'h1') : el('main');
  target?.focus();
});
addEventListener('popstate',navBack);
addEventListener('pagehide',()=>{
  flushPaper();
  if(route==='session'&&state.active&&!state.active.exam)stopClock(state.active);
});
addEventListener('pageshow',()=>{
  if(route==='session'&&state.active&&!state.active.exam&&!state.active.begin){state.active.begin=Date.now();save();}
});
navBack();
