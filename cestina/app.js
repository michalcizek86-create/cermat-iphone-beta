import '../subjects/ui.js';
import { topics, guidePages } from './data/topics.js';
import { SCHEMA, loadAttempts, newAttempt, putAttempt, recover, journal, pref, setPref, validateBackup } from './shared/storage.js?v=b923139b433c';
import { isAnswered, hasAnyAnswer, scoreQuestion, scoreAttempt, shuffleUnique } from './shared/scoring.js';
import { PaperRenderer } from './shared/paper.js?v=0bc2e5bc8d44';
import { html, formatDate, countTasks, plural, fold, clock, button, pdfLink, answerForm } from './shared/ui.js?v=a6630b33d090';
import { setupOffline, offlinePanel, cacheArchive } from './shared/offline.js';

const UI=window.CermatUI;
const app = document.getElementById('app');
const dialog = document.getElementById('app-dialog');
const portraitUrl = 'https://commons.wikimedia.org/wiki/File:Anton%C3%ADn_Machek_-_Portrait_of_Josef_Jungmann.jpg';
const archiveNote = 'V archivu CERMAT nejsou u ročníků 2015–2020 zveřejněny náhradní termíny. V roce 2020 je zveřejněn jeden řádný termín. Pilotní testy z let 2015 a 2016 se liší od současného formátu.';
const toolLabels = {
  move:'Posouvání', underline:'Podtržení', highlight:'Zvýraznění', circle:'Kroužek',
  strike:'Přeškrtnutí', pen:'Pero', arrow:'Šipka', text:'Poznámka', grammar:'Označení větného členu', eraser:'Guma'
};

let data, facts, practiceIndex, examMap, questionMap, standalonePractice, attempts = new Map();
let view = 'home', attempt, currentFact, paper, selectedPage;
let zoom = 100, tool = { tool:'move', color:'#2663a5', markerColor:'#e5b839', width:2.3 };
let startedAt = null, saveTimer, saveChain = Promise.resolve();
let query = '', searchOpen = false, selectedCategory = '', practiceMode = 'topics', reviewFilter = 'all';
let practiceCount = 10, practiceTags = new Set(), readOnlyPaper = false, resultScroll = 0;
let openedYears = new Set(),topicOverview=false,yearsInitialized=false;

const reviewedTopics = {
  'cz-2024-r2:q1': ['text',['porozumeni','vyroky']],
  'cz-2025-n1:q17': ['text',['porozumeni','vyroky']],
  'cz-2026-r1:q6': ['tvaroslovi',['kategorie']],
  'cz-2026-r1:q7': ['tvaroslovi',['spisovne']],
  'cz-2026-r1:q9': ['slovnik',['stavba','tvoreni']],
};

const reviewedExplanations = {
  'cz-2024-r2:q1': 'Podívej se na začátek druhé části básně. Král se chce vrátit, ale nohou nemůže pohnout. Teprve potom se otevře skála. Tím se potvrzuje možnost A.',
  'cz-2026-r1:q1': 'Před kým? Před vandaly. Sedmý pád množného čísla slova vandal se tvoří podle vzoru pán, stejně jako před pány.',
  'cz-2026-r1:q2': 'Ve druhé části mluvčí uvažuje, že by Romeo a Julie znovu ožili a vzali se. Jejich pozdější společný život popisuje jako představu, kterou v původním ději neprožili.',
  'cz-2026-r1:q24': 'Podstatné jméno dynastie se píše s y. Chybný tvar je ve skupině D.',
  'cz-2026-n1:q15:15.1': 'Ptej se, co ovlivňuje přesnost práce. Podmět je prostředí, přísudek je ovlivňuje.',
  'cz-2026-n1:q15:15.2': 'Ptej se, kdo bude problém popisovat. Podmět je několikanásobný, zahrnuje noviny i deník. Přísudek je budou popisovat.',
};
function guideLink(question,exam) {
  const page=guidePages[exam.id]?.[Number(String(question.no).split('.')[0])-1];
  return exam.files.guide?.path?pdfLink(exam.files.guide.path,'Zdůvodnění řešení CERMAT',page||undefined):'';
}
async function json(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Načtení dat se nezdařilo.');
  return response.json();
}
async function boot() {
  [data, facts, practiceIndex] = await Promise.all([json('./data/subject-cz.json'), json('./data/facts.json'), json('./data/practice-regions.json')]);
  examMap = new Map(data.exams.map(exam => [exam.id, exam]));
  data.questions=data.questions.map(q=>{
    const reviewed=reviewedTopics[q.id];
    return reviewed?{...q,category:reviewed[0],topics:reviewed[1]}:q;
  });
  const separated = data.questions.flatMap(reviewedParts);
  questionMap = new Map([...data.questions,...separated].map(question => [question.id, question]));
  standalonePractice = findStandalonePractice(data.questions, separated, practiceIndex.regions);
  try {
    await recover();
    attempts = new Map((await loadAttempts()).filter(record => record.questionIds.every(id=>questionMap.has(id))).map(record => [record.id, record]));
  } catch {
    notice('Nepodařilo se načíst místní historii. Zálohu můžeš obnovit v Nastavení.');
  }
  nextFact();
  render();
  setupOffline(data);
}

function listAttempts(status) {
  return [...attempts.values()].filter(record => record.status===status).sort((a,b) => b.updatedAt-a.updatedAt);
}
function answered(record) {
  return record.questionIds.filter(id => isAnswered(questionMap.get(id), record.answers[id])).length;
}
function bestFor(examId) {
  const scores = listAttempts('submitted').filter(a=>a.examId===examId && a.result?.final).map(a=>a.result.points);
  return scores.length ? Math.max(...scores) : null;
}
function assessedRow(row, record) {
  return row.hasAnswer ?? hasAnyAnswer(record.answers?.[row.id]);
}
function mistake(row,record) {
  return !row.pending && !row.correct && assessedRow(row,record);
}
function topicStats(category) {
  const rows=listAttempts('submitted').flatMap(record => (record.result?.rows || [])
    .filter(row=>!row.pending && assessedRow(row,record) && (!category||questionMap.get(row.id)?.category===category)));
  const total=rows.reduce((n,row)=>n+row.max,0);
  return {rows,pct:total?Math.round(100*rows.reduce((n,row)=>n+row.points,0)/total):null};
}
function nextFact() {
  const previous = pref('fact',-1);
  const next = previous<0 ? Math.floor(Math.random()*facts.length) : (previous+1+Math.floor(Math.random()*(facts.length-1)))%facts.length;
  currentFact = facts[next];
  setPref('fact',next);
}
function factMarkup() {
  return UI.fact({id:'daily-fact',title:currentFact.title,text:currentFact.text,source:currentFact.source,credit:currentFact.credit,next:button('Další zajímavost →','fact','','text-button')});
}
function nav() {
  return UI.navigation({subject:'cz',brandAction:'data-action="home"',menuAction:'data-action="menu"',
    items:button('Testy','scroll','sect-tests','on')+button('Témata','practice','topics')+button('Můj pokrok','scroll','ov')+button('Rozepsané a historie','history')+button('Nastavení','settings')+button('Hledat','search','','si','aria-label="Hledat test"'),
    search:`<div class="sbar" ${searchOpen?'':'hidden'}><input id="test-search" type="search" aria-label="Hledat test" placeholder="Hledat rok, termín nebo test…" value="${html(query)}"></div>`});
}
function unfinishedMarkup(showAll=false) {
  const drafts = listAttempts('active');
  if (!drafts.length && !showAll) return '';
  return `<section class="unfinished"><div class="sech"><div><span class="editorial-label">ROZEPSANÉ TESTY</span><h2>Pokračuj, kde jsi skončil</h2></div>${!showAll&&drafts.length>3?button('Zobrazit vše','history','','text-button'):''}</div>
    ${drafts.length ? `<div class="unfinished-list">${drafts.slice(0,showAll?drafts.length:3).map(a=>`<div class="unfinished-row"><div><strong>${html(a.title)}</strong><span>${answered(a)}/${a.questionIds.length} hotovo · ${formatDate(a.updatedAt)}</span></div>${button('Pokračovat','resume',a.id)}</div>`).join('')}</div>` : '<p class="mut">Žádný rozepsaný test.</p>'}</section>`;
}
function overview() {
  const completed=listAttempts('submitted'),finals=completed.filter(a=>a.result?.final);
  const average=finals.length?Math.round(finals.reduce((n,a)=>n+a.result.pct,0)/finals.length):null;
  const officialIds=new Set(finals.filter(a=>a.examId).map(a=>a.examId)),available=data.exams.filter(e=>e.complete).length;
  return UI.progress({metrics:[{value:completed.length,label:'Odevzdané pokusy'},{value:average===null?'—':average+' %',label:'Průměrná úspěšnost'}],label:'Dokončená zadání · '+officialIds.size+' / '+available,max:available,value:officialIds.size,
    description:completed.length?'Výsledky a poznámky najdeš v historii.':'Po prvním testu tu uvidíš svůj pokrok.',
    topics:completed.length?topics.map(c=>{const s=topicStats(c.id);return `<div class="tp"><span>${html(c.name)}</span><div class="bar"><i style="width:${s.pct??0}%"></i></div><b>${s.pct===null?'—':s.pct+' %'}</b></div>`;}).join(''):''});
}
function topicCards() {
  return topics.map(category=>{
    const pool=practicePool(category.id,new Set()),s=topicStats(category.id);
    const unfinished=listAttempts('active').filter(a=>a.kind==='practice' && a.practice?.category===category.id);
    return UI.topic({id:category.id,title:category.name,description:category.description,
      count:`${countTasks(pool.length)} <span>·</span> ${category.topics.length} podtémat`,
      stats:s.rows.length?`<span><b>${s.rows.length}</b> ${plural(s.rows.length,'vyhodnocená úloha','vyhodnocené úlohy','vyhodnocených úloh')}</span>`:'',accuracy:s.pct,
      actions:button('Procvičovat','practice',category.id,'topic-practice-action',`aria-label="Procvičovat ${html(category.name)}"`),
      sessions:unfinished.map(a=>({label:`${answered(a)}/${a.questionIds.length} odpovědí`,updated:formatDate(a.updatedAt),action:button('Pokračovat','resume',a.id,'topic-resume-action',`aria-label="Pokračovat ${html(category.name)} · ${html(formatDate(a.updatedAt))}"`)}))});
  }).join('');
}
function topicHome() {
  return UI.topicHome({cards:topicCards(),action:button('Přehled témat →','practice','topics','text-button')});
}
function renderYears() {
  const q=fold(query.trim()),exams=data.exams.filter(e=>!q||fold(`cesky jazyk čeština ${e.year} ${e.title} ${e.id}`).includes(q));
  const years=[...new Set(exams.map(e=>e.year))];
  if(!years.length)return '<p class="mut">Žádné zadání neodpovídá hledání.</p>';
  if(!yearsInitialized){openedYears.add(years[0]);yearsInitialized=true;}
  return years.map(year=>{
    const items=exams.filter(e=>e.year===year),done=items.filter(e=>bestFor(e.id)!==null).length;
    const unfinished=items.filter(e=>listAttempts('active').some(a=>a.examId===e.id)).length;
    const terms=items.map(e=>{
      const draft=listAttempts('active').find(a=>a.examId===e.id),recent=listAttempts('submitted').find(a=>a.examId===e.id),best=bestFor(e.id);
      const title=e.kind==='regular'&&data.exams.filter(x=>x.year===e.year&&x.kind==='regular').length===1&&e.year<=2020?'Řádný termín':e.title;
      return UI.term({id:e.id,title,
        meta:e.complete?`${countTasks(e.questionIds.length)} <span>·</span> ${e.durationMinutes} min <span>·</span> ${e.maxPoints} bodů${e.historicalFormat?' · pilotní formát':''}`:'Zadání a klíč v PDF',
        status:draft?`<span class="draft-mark">Rozepsáno · ${answered(draft)}/${draft.questionIds.length} odpovědí</span>`:best!==null?'<span class="completion-mark">Dokončeno</span>':'<span class="mut">Zatím nespuštěno</span>',
        review:`<div class="term-review">${pdfLink(e.files.paper.path,'Zadání PDF')} · ${pdfLink(e.files.key.path,'Klíč PDF')}</div>`,best:best===null?'—':best+' / '+e.maxPoints,
        actions:(e.complete?button(draft?'Pokračovat':'Spustit',draft?'resume':'start',draft?draft.id:e.id,'p'):'')+(draft?button('Nový pokus','start',e.id):'')+(recent?button('Výsledek','result',recent.id):'')});
    }).join('');
    return UI.year({year,open:openedYears.has(year)||q,count:items.length,tasks:items.reduce((n,e)=>n+e.questionIds.length,0),unfinished,done,terms});
  }).join('');
}
function home() {
  return UI.home({navigation:nav(),hero:UI.hero({subject:'cz',title:'Čeština má',accent:'svůj příběh.',description:'Oficiální testy CERMAT, procvičování podle témat a pracovní papír na poznámky i rozbor textu.'}),unfinished:unfinishedMarkup(),title:'Testy z českého jazyka',
    library:`<div class="mix-feature">${UI.mix({meta:'Poskládej si test z různých ročníků.',actions:button('Nastavit mix','practice','mix','p')+button('10','mix-preset','10','', 'aria-label="Nastavit mix 10 úloh"')+button('30','mix-preset','30','', 'aria-label="Nastavit mix 30 úloh"')})}</div><section class="exam-index" aria-labelledby="official-exams-title"><div class="exam-index-heading"><h3 id="official-exams-title">Oficiální termíny</h3><span>${data.exams.length} termínů</span></div><div class="year-grid" id="year-grid">${renderYears()}</div></section><details class="archive-notes"><summary>O zadáních a dostupnosti termínů</summary><p>${archiveNote}</p><p>Zdroj zadání a klíčů je Centrum pro zjišťování výsledků vzdělávání. <a href="${html(data.source)}" target="_blank" rel="noopener">Oficiální archiv CERMAT</a></p></details>`,
    fact:factMarkup(),portrait:`<figure class="comenius"><img src="./assets/josef-jungmann.jpg" width="600" height="800" alt="Portrét Josefa Jungmanna od Antonína Machka z roku 1833"><figcaption><strong>Josef Jungmann</strong><span>1773–1847</span><a href="${portraitUrl}" target="_blank" rel="noopener">Antonín Machek, 1833 · zdroj snímku</a></figcaption></figure>`,progress:overview(),topics:topicHome(),
    notice:`<p class="cz-notice" id="global-notice" role="status">${html(message)}</p>`,footer:`<span>Cermat testy · Český jazyk pro 9. třídu</span><div class="row">${button('Offline archiv','settings','offline','text-button')}${button('Záloha postupu','settings','backup','text-button')}</div>`});
}
// Reviewed against the printed options and key. In each task the deciding error
// concerns i/y after an ambiguous consonant (e.g. promítání, pobít or splývat).
const listedWords = new Set([
  'cz-2025-n2:q1', // promítání
  'cz-2023-n2:q24', // vyzývavé
  'cz-2020-i1:q14', // uplynulo
  'cz-2019-r1:q1', // viklal
  'cz-2019-i1:q30', // vířivky
  'cz-2018-r2:q1', // kolísavým
  'cz-2017-r2:q24', // pobít a pobýt
  'cz-2017-i1:q1', // splývavé
  'cz-2016-i1:q30', // vymykalo
  'cz-2015-r1:q21', // visutého
]);
// Each strip includes the complete sentence and ends before the sibling's text.
const reviewedSentenceBands = new Map([
  ['15.1', [6, 578, 611]],
  ['15.2', [6, 612, 649]],
]);
function reviewedParts(question) {
  if (question.id !== 'cz-2026-n1:q15' || !question.keyVerified ||
      question.source.paperSha256 !== 'e1dec48e79e5aa189c5c47dd35c54931212a7844a9f48415c49197d05afcb142') return [];
  return question.parts.map(part=>{
    const practiceBand = reviewedSentenceBands.get(part.no);
    if(!practiceBand)return null;
    const prompt = 'Vypiš základní skladební dvojici z uvedené věty a zapiš ji pravopisně správně.';
    return {...question, id:question.id+':'+part.no, no:part.no, kind:'open', points:1, parts:[],
      prompt, text:prompt, officialAnswer:part.officialAnswer, rubric:'Za správně určený podmět a přísudek je 1 bod.',
      practiceBand};
  }).filter(Boolean);
}
function findStandalonePractice(questions, separated, regions) {
  const anchors = new Map();
  for(const q of questions){
    if(!q.anchor)continue;
    const key=q.examId+'/'+q.anchor.page;
    if(!anchors.has(key))anchors.set(key,[]);
    anchors.get(key).push(q);
  }
  const whole = questions.filter(q=>{
    const bands=regions[q.id];
    if(!q.keyVerified||q.parts.length||!bands?.length||!q.anchor)return false;
    const containsQuestion=bands.some(([page,top,bottom])=>page===q.anchor.page && q.anchor.y>=top && q.anchor.y<bottom);
    return containsQuestion&&bands.every(([page,top,bottom])=>
      !anchors.get(q.examId+'/'+page)?.some(other=>other.id!==q.id&&other.anchor.y>=top&&other.anchor.y<bottom));
  });
  return [...whole,...separated];
}
function practicePool(category,tags,deduplicate=true) {
  const unique=new Map();
  const candidates = standalonePractice;
  for(const q of candidates){
    if(!q.keyVerified||!(q.practiceBand||practiceIndex.regions[q.id])||(category&&q.category!==category))continue;
    if(tags.size&&![...tags].some(t=>t==='vyjmenovana'?listedWords.has(q.id):q.topics.includes(t)))continue;
    const key=deduplicate?(practiceIndex.duplicates[q.id]||q.id):q.id;
    if(!unique.has(key))unique.set(key,q);
  }
  return [...unique.values()];
}
function practiceView() {
  if(topicOverview)return UI.heading({title:'Procvičování podle témat',back:button('← Zpět na testy','home','','text-button')})+'<p class="practice-lead">Vyber oblast a sestav si vlastní sadu úloh. Každý pokus má své odpovědi, pracovní papír a výsledky.</p>'+unfinishedMarkup()+'<div class="topic-grid">'+topicCards()+'</div>'+button('Sestavit test z více oblastí','practice','all','text-button');
  const cat = topics.find(c=>c.id===selectedCategory);
  const selected = cat?[cat]:topics;
  const stats = topicStats(selectedCategory);
  const sessions = listAttempts('submitted').filter(a=>a.kind!=='official' && (!cat||a.practice?.category===cat.id)).slice(0,6);
  return `${UI.heading({title:cat?.name||(practiceMode==='mix'?'Náhodný mix':'Sestav si procvičování'),back:cat?button('← Všechna témata','practice','topics','text-button'):button('← Zpět na testy','home','','text-button')})}
    <p class="practice-lead">${cat?.description||'Vyber si podtémata a počet úloh z oficiálních zadání.'}</p>
    <div class="practice-layout"><form class="practice-config" id="practice-form"><h2>Sestav si procvičování</h2>
    <fieldset class="subtopic-picker"><legend>Co chceš procvičit?</legend><p>Bez výběru zahrneme všechna ${cat?'podtémata v této oblasti':'témata'}.</p>
      ${selected.map(c=>`${cat?'':`<details class="topic-filter"><summary>${c.name}</summary>`}<div class="subtopic-options">${c.topics.map(([id,name])=>{
        const n=practicePool(c.id,new Set([id])).length;
        return `<label><input type="checkbox" name="topic-tag" value="${id}" ${practiceTags.has(id)?'checked':''} ${n?'':'disabled'}><span>${name}</span><small>${n}</small></label>`;
      }).join('')}</div>${cat?'':'</details>'}`).join('')}
    </fieldset><fieldset class="practice-count"><legend>Kolik úloh?</legend><div class="count-presets">${[5,10,20,30].map(n=>button(String(n),'count',n,'',`aria-pressed="${n===practiceCount}"`)).join('')}<label>Vlastní počet<input id="practice-count" type="number" min="1" max="${data.questions.length}" step="1" inputmode="numeric" value="${practiceCount}" required></label></div></fieldset>
    <div class="practice-availability" id="practice-availability" aria-live="polite"></div><button class="p practice-generate" type="submit" id="practice-generate">Vygenerovat a začít</button>
    <p class="practice-caption">Vygenerovaný test se uloží, i když ho nedokončíš.</p><p class="cz-notice" id="global-notice" role="status">${html(message)}</p></form>
    <section class="topic-progress"><div class="sech"><h2>Výsledky procvičování</h2></div><div class="practice-metrics"><div><strong>${sessions.length}</strong><span>Poslední pokusy</span></div><div><strong>${stats.rows.length}</strong><span>Vyhodnocené úlohy v oblasti</span></div><div><strong>${stats.pct===null?'—':stats.pct+' %'}</strong><span>Úspěšnost v oblasti</span></div></div>
      ${sessions.length?`<div class="practice-session-list">${sessions.map(historyRow).join('')}</div>`:'<p class="mut topic-archive-note">Výsledky se tu objeví po odevzdání testu.</p>'}
      <p class="topic-archive-note">Počty ukazují, kolik úloh je pro tvůj výběr k dispozici. Do tematického tréninku zařazujeme části, které lze zobrazit a hodnotit samostatně.</p></section></div>`;
}
function updatePractice() {
  practiceCount = Number(document.getElementById('practice-count').value);
  practiceTags = new Set([...app.querySelectorAll('input[name="topic-tag"]:checked')].map(i=>i.value));
  const pool = practicePool(selectedCategory,practiceTags);
  const valid = Number.isInteger(practiceCount) && practiceCount>=1 && practiceCount<=data.questions.length;
  const size = Math.min(practiceCount,pool.length);
  const text = !pool.length?'Pro tento výběr nejsou dostupné ověřené úlohy.':!valid?'Zadej kladný celý počet úloh.':`Test bude mít ${size} ${plural(size,'úlohu','úlohy','úloh')}.`;
  document.getElementById('practice-availability').innerHTML = `<strong>${countTasks(pool.length)} k dispozici</strong><span>${text}${size?' · Originální úlohy CERMAT.':''}</span>`;
  const start=document.getElementById('practice-generate');
  start.disabled=!valid||!size;
  start.textContent=start.disabled?'Spustit procvičování':size===1?'Spustit 1 úlohu':`Spustit procvičování ${/^(4|6|7|16|17)/.test(String(size))?'se':'s'} ${size} úlohami`;
  app.querySelectorAll('[data-action="count"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.value)===practiceCount)));
}
function historyRow(a) {
  const r = a.result;
  return `<article class="history-row"><div><h2>${html(a.title)}</h2><span>${formatDate(a.updatedAt)} · ${countTasks(a.questionIds.length)}${r?.pendingCount?' · čeká na kontrolu':''}</span></div><strong>${r?.final?r.pct+' %':(r?.points??0)+' b.'}</strong>${button('Otevřít řešení','result',a.id)}</article>`;
}
function historyView() {
  const records = listAttempts('submitted');
  return `<header class="sethd">${button('Zpět na testy','home')}<h1>Rozepsané a historie</h1></header>${unfinishedMarkup(true)}<div class="sech"><h2>Odevzdané pokusy</h2><span>${records.length}</span></div>
  ${records.length?`<div class="history-list">${records.map(historyRow).join('')}</div>`:'<p class="mut">Výsledky, chyby a poznámky najdeš po odevzdání testu tady.</p>'}`;
}
function settingsView() {
  return `<header class="sethd">${button('Zpět na testy','home')}<h1>Nastavení</h1></header>
    ${offlinePanel()}
    <section class="card complete-backup" id="backup"><h2>Záloha a přenos dat</h2><p class="mut">Záloha obsahuje odpovědi, výsledky i poznámky. Můžeš ji přenést do jiného prohlížeče nebo do aplikace na ploše iPhonu.</p>
    <div class="row">${button('Stáhnout zálohu','export','','p')}<label class="backup-file-label">Načíst zálohu<input type="file" id="backup-file" accept="application/json,.json"></label></div><p class="cz-notice" id="global-notice" role="status">${html(message)}</p></section>
    <section class="card"><h2>Zdroje</h2><p class="mut"><a href="${data.source}" target="_blank" rel="noopener">Archiv zkoušek CERMAT</a> · <a href="./IMPORT_REPORT.json">Přehled importu</a> · <a href="./README.md">Návod k nasazení</a></p>
    <p class="mut">Portrét Josefa Jungmanna namaloval Antonín Machek v roce 1833. Snímek od <a href="${portraitUrl}" target="_blank" rel="noopener">Ablakok / Wikimedia Commons</a> je použit ve zmenšené velikosti podle licence <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</p></section>`;
}

function toolbar(exam, length) {
  const undoButtons = `${button('Zpět','undo','','','title="Vrátit tah" disabled')}${button('Znovu','redo','','','title="Zopakovat tah" disabled')}`;
  const zoomButtons = `<div class="zoom-controls">${button('−','zoom','-25','','aria-label="Zmenšit"')}${button(zoom+' %','zoom','100','','id="paper-zoom" aria-label="Přizpůsobit šířce"')}${button('+','zoom','25','','aria-label="Zvětšit"')}</div>`;
  const jump = exam ? `<label class="jump-label"><span>Přejít na stranu</span><select id="paper-jump">${exam.pageSizes.map((_,i)=>`<option value="${i+1}">Strana ${i+1}</option>`).join('')}</select></label>` :
    `<label class="jump-label"><span>Přejít na úlohu</span><select id="practice-jump">${Array.from({length},(_,i)=>`<option value="${i}" ${attempt.currentIndex===i?'selected':''}>${i+1}. úloha</option>`).join('')}</select></label>`;
  if (readOnlyPaper) return `<div class="workspace-tools"><div class="tool-primary">${zoomButtons}${jump}</div></div>`;
  return `<div class="workspace-tools"><div class="tool-primary">
    <label><span>Nástroj poznámek</span><select id="ink-tool">${Object.entries(toolLabels).map(([id,label])=>`<option value="${id}" ${tool.tool===id?'selected':''}>${label}</option>`).join('')}</select></label>
    <div class="tool-actions">${undoButtons}</div>${zoomButtons}${jump}</div>
    <details class="instrument-options"><summary>Barva a tloušťka</summary><div class="instrument-fields"><label>Barva<input type="color" id="ink-color" value="${tool.tool==='highlight'?tool.markerColor:tool.color}"></label><label>Tloušťka<input type="range" id="ink-width" min="1" max="8" step=".5" value="${tool.width}"></label></div></details>
    <div class="instrument-hint" id="tool-hint">${toolHint()}</div></div>`;
}
function toolHint() {
  if (tool.tool==='move') return 'Posouvej stránku. Pro psaní a zvýraznění vyber nástroj.';
  if (['text','grammar'].includes(tool.tool)) return 'Klepni na papír pro novou poznámku nebo na existující text pro úpravu.';
  if (tool.tool==='eraser') return 'Klepni nebo táhni přes poznámky, které chceš smazat.';
  return 'Tahem myší, prstem nebo Apple Pencil označ místo v zadání.';
}
function pageMarkup(exam, pageNumber, key, pageQuestions, label, band, practiceNumber) {
  const [width,height] = exam.pageSizes[pageNumber-1];
  const separated = pageQuestions.find(q=>q.practiceBand===band);
  const workHeight = band ? band[2]-band[1]+(separated?110:0) : height;
  return `<section class="exam-page cz-page" id="paper-page-${pageNumber}${band?'-'+band[1]:''}"><div class="exam-page-heading"><h2>${html(label||'Strana '+pageNumber)}</h2>${pdfLink(exam.files.paper.path,'Originál PDF',pageNumber)}</div>
    ${separated?`<p class="practice-lead">${html(separated.prompt)}</p>`:''}
    <div class="paper-surface pdf-sheet" data-pdf-page="${pageNumber}" data-exam="${exam.id}" data-paper-key="${key}" ${band?`data-clip-top="${band[1]}" data-clip-bottom="${band[2]}" data-work-height="${workHeight}"`:''} style="aspect-ratio:${width}/${workHeight}">
      <span class="pdf-status" role="status">Načítám stránku…</span><canvas role="img"></canvas><svg class="study-paper-svg" aria-label="Vrstva poznámek" xmlns="http://www.w3.org/2000/svg"></svg>
    </div><details class="pdf-transcript"><summary>Text stránky</summary><div class="pdf-transcript-text"></div></details>
    ${pageQuestions.length&&!readOnlyPaper?`<div class="final-answers cz-answer-stack">${window.CermatWorksheet.answerHeading()}${pageQuestions.map(q=>answerForm(q,attempt.answers[q.id],practiceNumber)).join('')}</div>`:''}</section>`;
}
function clearPracticeFeedback() {
  const panel=document.getElementById('cz-practice-feedback');
  if(panel)panel.textContent='';
}
function practiceFeedback(question) {
  const answer=attempt.answers[question.id];
  const check=attempt.practiceChecks?.[question.id];
  if(!check||JSON.stringify(check.latest.answer)!==JSON.stringify(answer))return '';
  const row=scoreQuestion(question,answer), exam=examMap.get(question.examId);
  const fields=question.parts.length?question.parts:[{no:'value',officialAnswer:question.officialAnswer}];
  const label=row.pending?'K ruční kontrole':row.correct?'Správně':row.points?'Částečně správně':'Chyba';
  const lines=fields.map(part=>{
    const prefix=part.no==='value'?'':part.no+' · ';
    return `<p>${html(prefix)}Tvoje odpověď <strong>${html(answer[part.no]||'—')}</strong> · správná odpověď <strong>${html(part.officialAnswer||'viz klíč')}</strong></p>`;
  }).join('');
  const key=pdfLink(exam.files.key.path,'Vysvětlení a bodování v klíči',question.keyPage);
  const guide=guideLink(question,exam);
  const evidence=pdfLink(exam.files.paper.path,'Zadání a výchozí text',question.contextPages?.[0]||question.anchor.page);
  const explanation=reviewedExplanations[question.id];
  const first=check.first.label!==label?`<p>První pokus · ${html(check.first.label)}</p>`:'';
  return `<p><strong>${label}</strong></p>${lines}${first}${explanation?`<p>${html(explanation)}</p>`:''}${question.rubric?`<p>${html(question.rubric)}</p>`:''}<div class="inline-key-links">${key}${guide}${evidence}</div>`;
}
function checkPractice() {
  if(view!=='exam'||readOnlyPaper||attempt.examId)return;
  const question=questionMap.get(attempt.questionIds[attempt.currentIndex]);
  const answer=attempt.answers[question.id], panel=document.getElementById('cz-practice-feedback');
  if(!hasAnyAnswer(answer)){panel.textContent='Nejdřív zadej odpověď.';return;}
  const row=scoreQuestion(question,answer);
  const label=row.pending?'K ruční kontrole':row.correct?'Správně':row.points?'Částečně správně':'Chyba';
  const checks=attempt.practiceChecks??={}, verdict={label,answer:structuredClone(answer)};
  checks[question.id]={first:checks[question.id]?.first??verdict,latest:verdict};
  panel.innerHTML=practiceFeedback(question);
  saveNow();
}
function workspace() {
  const questions = attempt.questionIds.map(id=>questionMap.get(id));
  const exam = attempt.examId ? examMap.get(attempt.examId) : null;
  const activeQuestion = questions[attempt.currentIndex] || questions[0];
  const activeExam = exam || examMap.get(activeQuestion.examId);
  const numbers = exam?.pageSizes.map((_,i)=>i+1);
  const title = html(attempt.title);
  const practiceNumber = exam ? null : attempt.currentIndex + 1;
  const source = exam ? `Originál CERMAT · ${exam.year} · ${html(exam.title)} · cvičný limit ${exam.durationMinutes} min · ${exam.maxPoints} b.` : `Originál CERMAT · ${activeExam.year} · ${html(activeExam.title)} · úloha ${activeQuestion.no}`;
  const bands=exam?numbers.map(p=>[p]):activeQuestion.practiceBand?[activeQuestion.practiceBand]:practiceIndex.regions[activeQuestion.id];
  const pageParts = bands.map((band,i) => {
    const p=band[0];
    const qs = exam ? questions.filter(q=>q.pages.at(-1)===p) : i===bands.length-1?[activeQuestion]:[];
    return pageMarkup(activeExam,p,(exam ? exam.id : activeQuestion.id)+':p'+p,qs,exam?'Strana '+p:i===0?'Zadání':'Pokračování zadání',exam?null:band,practiceNumber);
  }).join('');
  return `<header class="workspace-top">
    ${button(readOnlyPaper?'Výsledek':'Uložit a odejít',readOnlyPaper?'result':'leave',attempt.id)}
    <div class="workspace-title"><strong>${title}</strong><span id="save-status" aria-live="polite">${readOnlyPaper?'Uložené poznámky':'Uloženo v zařízení'}</span></div>
    ${!readOnlyPaper?`<span id="timer" aria-label="Čas testu">00:00</span>${button('Odevzdat','finish','','p')}</header>`:'</header>'}
    ${toolbar(exam,questions.length)}
    <div class="workspace-introduction"><span>${source}</span><span id="answered-count">${answered(attempt)} / ${questions.length} zodpovězeno</span></div>
    ${exam?`<details class="question-index"><summary>Přejít na úlohu</summary><div class="cz-question-nav">${questions.map(q=>button(String(q.no),'jump-question',q.id,isAnswered(q,attempt.answers[q.id])?'answered':'',`aria-label="Úloha ${q.no}"`)).join('')}</div></details>`:`
      <div class="cz-practice-header"><div><h1>Úloha ${practiceNumber} z ${questions.length}</h1></div><div class="row">
      ${button('Předchozí','step','-1','',attempt.currentIndex===0?'disabled':'')}${button('Další','step','1','',attempt.currentIndex===questions.length-1?'disabled':'')}</div></div>`}
    <div class="cz-paper-scroll"><div class="cz-paper-inner"><div class="exam-paper-stack">${pageParts}</div></div></div>
    ${!exam&&!readOnlyPaper?`<div class="workspace-bottom">${button('Ověřit odpověď','check-practice','','text-button')}<div role="status" id="cz-practice-feedback">${practiceFeedback(activeQuestion)}</div></div>`:''}
    <div class="workspace-bottom">${button(readOnlyPaper?'Zpět na výsledek':'Uložit a odejít',readOnlyPaper?'result':'leave',attempt.id)}
    ${!exam&&!readOnlyPaper&&attempt.currentIndex<questions.length-1?button('Další úloha','step','1','p'):''}
    ${!readOnlyPaper?button('Odevzdat test','finish','','p'):''}</div>`;
}
function setupPaper() {
  window.CermatWorksheet.mount(app);
  if(!readOnlyPaper){
    const items=attempt.questionIds.map((id,i)=>({id,label:String(attempt.examId?questionMap.get(id).no:i+1),q:questionMap.get(id)}));
    const target=item=>attempt.examId?document.getElementById('paper-page-'+item.q.anchor.page)?.querySelector('.pdf-sheet'):
      item.id===attempt.questionIds[attempt.currentIndex]?app.querySelector('.exam-page'):null;
    const position=(item,el)=>el.getBoundingClientRect().top+(attempt.examId?item.q.anchor.y*el.getBoundingClientRect().height/examMap.get(attempt.examId).pageSizes[item.q.anchor.page-1][1]:0);
    window.CermatFolio.mount(app,{record:attempt,items,initial:attempt.examId?attempt.overviewQuestion:attempt.questionIds[attempt.currentIndex],
      subtitle:(attempt.examId?'Český jazyk':'Procvičování')+' · '+countTasks(items.length),target,position,
      answered:item=>isAnswered(item.q,attempt.answers[item.id]),save:queueSave,
      jump:(item,i)=>{if(!attempt.examId){changePracticeIndex(i);return;}
        const el=target(item);if(el){const bar=app.querySelector('.worksheet-tools');window.scrollBy({top:position(item,el)-(getComputedStyle(bar).position==='sticky'?app.querySelector('.workspace-top').offsetHeight+bar.offsetHeight:0)-16,behavior:'instant'});}},
      exit:async id=>{await leave();if(id==='history')switchView('history');else document.getElementById(id)?.scrollIntoView();}
    });
  }
  paper = new PaperRenderer();
  const top = app.querySelector('.workspace-top');
  app.style.setProperty('--cz-toolbar-top',top.getBoundingClientRect().height+'px');
  const pageStates=new Map();
  app.querySelectorAll('.pdf-sheet').forEach(element => {
    const exam = examMap.get(element.dataset.exam);
    const page = Number(element.dataset.pdfPage);
    const key = element.dataset.paperKey;
    const [w,h] = exam.pageSizes[page-1];
    const layerKey=element.hasAttribute('data-clip-top')?key+'@'+element.dataset.clipTop:key;
    const state=pageStates.get(key)||attempt.papers[key]||{objects:[],undo:[],redo:[]};
    pageStates.set(key,state);
    paper.mount(element,exam.files.paper.path,page,w,h,layerKey,{
      state,readOnly:readOnlyPaper,
      getTool:()=>tool.tool==='grammar'?{...tool,tool:'text'}:tool,
      onSelect:id=>{selectedPage=id;refreshUndo();},
      onChange:()=>{attempt.papers[key]=state;selectedPage=layerKey;for(const [id,layer] of paper.layers)if(id!==layerKey&&layer.state===state)layer.paint();queueSave();refreshUndo();},
      onText:options=>openNote(options)
    });
  });
  updateZoom();
  refreshUndo();
  updateTimer();
}

function resultView() {
  const result = attempt.result;
  const exam = examMap.get(attempt.examId);
  const rows = result.rows.filter(row=>reviewFilter==='all'||(reviewFilter==='mistakes'&&mistake(row,attempt))||(reviewFilter==='pending'&&row.pending));
  return `<header class="result-heading"><div class="row">${button('Zpět na testy','home')}${button('Historie','history')}</div><h1>${html(attempt.title)}</h1></header>
    <section class="card result-score"><div class="big" id="score-points">${result.points} / ${result.max}</div><div><strong>${result.final?result.pct+' % úspěšnost':'Dosud přidělené body'}</strong><p class="mut">${result.pendingCount?`K ruční kontrole · ${countTasks(result.pendingCount)} · max. ${result.pendingMax} b.`:`Čas ${clock(attempt.elapsedMs)} · ${answered(attempt)} / ${result.rows.length} zodpovězeno.`}</p></div></section>
    ${exam?`<div class="inline-key-links">${pdfLink(exam.files.paper.path,'Oficiální zadání PDF')}${pdfLink(exam.files.key.path,'Oficiální klíč PDF')}${exam.files.guide?.path?pdfLink(exam.files.guide.path,'Komentované řešení PDF'):''}</div>`:''}
    <div class="row result-summary-actions">${button('Uložený pracovní papír','saved-paper')}${button('Procvičit chyby','retry-mistakes','','',result.rows.some(r=>mistake(r,attempt))?'':'disabled')}</div>
    <div class="review-heading"><h2>Kontrola odpovědí</h2><span>${rows.length} / ${result.rows.length}</span></div>
    <div class="row result-summary-actions">${[['all','Všechny'],['mistakes','Chyby'],['pending','K ruční kontrole']].map(([id,label])=>button(label,'filter',id,'',`aria-pressed="${id===reviewFilter}"`)).join('')}</div>
    ${rows.length?rows.map(resultRow).join(''):'<p class="mut">V tomto výběru nejsou žádné úlohy.</p>'}`;
}
function resultRow(row) {
  const q = questionMap.get(row.id);
  const exam = examMap.get(q.examId);
  const answer = attempt.answers[q.id] || {};
  const your = q.parts.length?q.parts.map(p=>`${p.no} · ${answer[p.no]||'—'}`).join('\n'):answer.value||'—';
  const expected = q.parts.length ? q.parts.map(p=>`${p.no} · ${p.officialAnswer}`).join('\n') : q.officialAnswer;
  const hasWrittenAnswer = hasAnyAnswer(answer);
  const state = row.pending?'K ruční kontrole':row.correct?'Správně':hasWrittenAnswer?row.points?'Částečně správně':'Chyba':'Vynecháno';
  const points = row.pending?'— / '+row.max:row.points+' / '+row.max;
  const number = attempt.examId ? q.no : attempt.questionIds.indexOf(q.id) + 1;
  return `<article class="card answer-review" id="review-${q.id}"><div class="review-heading"><h2>Úloha ${number}</h2><span class="${row.correct?'ok':row.pending?'':'bad'}">${state} · ${points} b.</span></div>
    ${attempt.examId?'':`<p class="practice-source">Originál CERMAT · ${exam.year} · ${html(exam.title)} · úloha ${q.no}</p>`}
    <p class="review-question">${html(q.prompt.replace(/\s+/g,' ').slice(0,380))}</p>
    <div class="review-answer-grid"><div><span class="mut">Tvoje odpověď</span><pre class="key-text">${html(your)}</pre></div><div><span class="mut">Oficiální klíč</span><pre class="key-text">${html(expected||'Viz klíč PDF.')}</pre></div></div>
    <div class="inline-key-links">${pdfLink(exam.files.paper.path,'Zadání',q.anchor.page)}${pdfLink(exam.files.key.path,'Klíč a bodování',q.keyPage)}${guideLink(q,exam)}</div>
    ${reviewedExplanations[q.id]?`<p>${html(reviewedExplanations[q.id])}</p>`:''}
    ${row.open?`<details class="result-source"><summary>Pravidla bodování</summary><pre class="key-text">${html(q.rubric || 'Podrobnosti jsou v klíči správných řešení.')}</pre></details>
      ${hasWrittenAnswer?`<div class="manual-review"><label for="manual-${q.id}">Body podle klíče</label><select id="manual-${q.id}" data-manual="${q.id}"><option value="">${row.pending?'Vyber body':'Bez ručního hodnocení'}</option>${Array.from({length:q.points+1},(_,i)=>`<option value="${i}" ${attempt.manualScores?.[q.id]===i?'selected':''}>${i} / ${q.points}</option>`).join('')}</select></div>`:''}`:''}
    </article>`;
}

let message = '';
function notice(text) {
  message = text;
  const field = document.getElementById('global-notice');
  if (field) field.textContent = text;
}
function render({keepScroll=false}={}) {
  const scroll = window.scrollY;
  paper?.close();
  paper = null;
  app.className = view==='home'?'homev':view==='practice'?'practice-view':view==='exam'?'paperview cz-workspace':view==='history'?'history-view':'';
  app.innerHTML = view==='home'?home():view==='practice'?practiceView():view==='exam'?workspace():view==='result'?resultView():view==='settings'?settingsView():historyView();
  if (view==='exam') setupPaper();
  if (view==='practice'&&document.getElementById('practice-count')) updatePractice();
  if (view==='settings') dispatchEvent(new Event('cermat:offline-panel'));
  window.scrollTo(0,keepScroll?scroll:0);
}
function openModal(title, body, confirmLabel, callback) {
  dialog.innerHTML = `<form method="dialog"><h2>${html(title)}</h2>${body}<div class="row"><button value="cancel">Zrušit</button><button class="p" value="ok">${html(confirmLabel)}</button></div></form>`;
  dialog.returnValue = '';
  dialog.addEventListener('close',()=>{if(dialog.returnValue==='ok')callback();},{once:true});
  dialog.showModal();
}
function openNote(options) {
  const presets=tool.tool==='grammar'?['Podmět','Přísudek','Předmět','Přívlastek','Příslovečné určení','Věta vedlejší']:[];
  window.CermatWorksheet.note({...options,presets});
}
function activeLayer() {
  return paper?.layers.get(selectedPage) || [...(paper?.layers.values()||[])].reverse().find(layer=>layer.state.objects.length||layer.state.redo.length);
}
function refreshUndo() {
  const layer = activeLayer();
  const undo = app.querySelector('[data-action="undo"]'), redo = app.querySelector('[data-action="redo"]');
  if (undo) undo.disabled = !layer?.state.undo.length;
  if (redo) redo.disabled = !layer?.state.redo.length;
}
function updateZoom() {
  const inner = app.querySelector('.cz-paper-inner');
  if (!inner) return;
  inner.classList.toggle('zoomed',zoom>100);
  inner.style.width = zoom>100 ? zoom+'%' : '100%';
  app.querySelector('#paper-zoom').textContent = zoom+' %';
}
function updateTimer() {
  const el = document.getElementById('timer');
  if (!el||!attempt) return;
  const elapsed = attempt.elapsedMs + (startedAt===null?0:Date.now()-startedAt);
  const exam = examMap.get(attempt.examId);
  const remaining = exam ? exam.durationMinutes*60000-elapsed : elapsed;
  el.textContent = clock(remaining);
  el.title = exam ? (remaining<=0?'Čas vypršel':'Zbývající čas') : 'Uplynulý čas';
}
function pauseClock() {
  if (attempt&&startedAt!==null) attempt.elapsedMs += Date.now()-startedAt;
  startedAt = null;
}
function finishActiveInk(){
  if(!paper)return;
  for(const layer of paper.layers.values())if(layer.active!=null&&!layer.noteStart)layer.complete();
}
function saveNow() {
  clearTimeout(saveTimer);
  if (!attempt) return Promise.resolve();
  attempt.updatedAt = Date.now();
  const snapshot = structuredClone(attempt);
  attempts.set(attempt.id,attempt);
  const journalSaved = journal(snapshot);
  const update = (text, bad=false) => {
    const el=document.getElementById('save-status');
    if (el&&!readOnlyPaper&&attempt?.id===snapshot.id) {
      el.textContent=text;
      el.classList.toggle('save-error',bad);
      return el;
    }
  };
  update('Ukládám…');
  saveChain=saveChain.catch(()=>{}).then(()=>putAttempt(snapshot)).then(()=>{
    const status=update('Uloženo v zařízení');
    window.CermatMotion?.saved?.(status);
  }).catch(()=>{
    update(journalSaved?'Uloženo do obnovy · vytvoř zálohu':'Ukládání selhalo · vytvoř zálohu',true);
  });
  return saveChain;
}
function queueSave() {
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>saveNow(),180);
}
async function enter(record,resuming=false) {
  message='';
  attempt=record;
  view='exam';
  zoom=100;
  selectedPage=null;
  readOnlyPaper=false;
  tool={...tool,tool:'move'};
  startedAt=window.CermatSubjectBridge?.active===false?null:Date.now();
  await saveNow();
  render();
  if(resuming){
    if(attempt.examId&&attempt.overviewQuestion){
      const current=app.querySelector('.folio-numbers button[aria-current=step]');
      current?.click();
    }
    window.CermatMotion?.resumed?.();
  }
}
async function leave() {
  finishActiveInk();pauseClock();
  await saveNow();
  view='home';
  readOnlyPaper=false;
  render();
}
function switchView(next) {
  view=next;
  message='';
  readOnlyPaper=false;
  render();
}
async function submit() {
  if(!attempt||attempt.status!=='active'||view!=='exam')return;
  finishActiveInk();pauseClock();
  attempt.result=scoreAttempt(attempt,questionMap);
  attempt.status='submitted';
  await saveNow();
  reviewFilter='all';
  view='result';
  render();
}
async function saveManual(id,value) {
  if (value==='') delete attempt.manualScores[id];
  else attempt.manualScores[id]=Number(value);
  attempt.result=scoreAttempt(attempt,questionMap);
  await saveNow();
  render({keepScroll:true});
}
function updateAnswer(element) {
  if (!attempt||readOnlyPaper||view!=='exam') return;
  const id=element.dataset.answer;
  attempt.answers[id] ||= {};
  attempt.answers[id][element.dataset.part]=element.value;
  const clear=element.closest('.cz-answer')?.querySelector('.clear-answer');
  if(!attempt.examId)clearPracticeFeedback();
  if(clear)clear.disabled=!Object.values(attempt.answers[id]).some(value=>String(value).trim());
  refreshAnswerCount();
  queueSave();
}
function refreshAnswerCount() {
  app.dispatchEvent(new Event('folio:answers'));
  document.getElementById('answered-count').textContent=answered(attempt)+' / '+attempt.questionIds.length+' zodpovězeno';
  app.querySelectorAll('[data-action="jump-question"]').forEach(b=>b.classList.toggle('answered',isAnswered(questionMap.get(b.dataset.value),attempt.answers[b.dataset.value])));
}
function resetAnswer(id) {
  delete attempt.answers[id];
  clearPracticeFeedback();
  const section=document.getElementById('task-'+id);
  const clear=section?.querySelector('.clear-answer');if(clear)clear.disabled=true;
  section?.querySelectorAll('input,select,textarea').forEach(element=>{
    if(element.type==='radio')element.checked=false;
    else element.value='';
  });
  refreshAnswerCount();
  queueSave();
}
function changePracticeIndex(index) {
  attempt.currentIndex=Math.min(attempt.questionIds.length-1,Math.max(0,index));
  queueSave();
  render();
}
function backupDownload() {
  const records=[...attempts.values()].map(record=>({
    ...record, papers:Object.fromEntries(Object.entries(record.papers).map(([key,page])=>[key,{objects:page.objects}]))
  }));
  const payload=JSON.stringify({schemaVersion:SCHEMA,subject:'cz',exportedAt:new Date().toISOString(),attempts:records},null,2);
  const url=URL.createObjectURL(new Blob([payload],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='CERMAT_Cestina_zaloha.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
async function importBackup(file) {
  if (!file) return;
  if (file.size>30*1024*1024) throw new Error('Záloha je větší než 30 MB.');
  let parsed;
  try { parsed=JSON.parse(await file.text()); }
  catch { throw new Error('Soubor zálohy není platný JSON.'); }
  const records=validateBackup(parsed,questionMap);
  let count=0;
  for (const record of records) {
    if ((attempts.get(record.id)?.updatedAt??0)>=record.updatedAt) continue;
    record.manualScores ||= {};
    if (record.status==='submitted')record.result=scoreAttempt(record,questionMap);
    await putAttempt(record);
    attempts.set(record.id,record);
    count++;
  }
  notice(`Načteno ${count} ${plural(count,'pokus','pokusy','pokusů')}.`);
}

async function action(event) {
  const target=event.target.closest('[data-action]');
  if (!target || target.disabled) return;
  event.preventDefault();
  const { action:name, value }=target.dataset;
  if (name==='home') switchView('home');
  else if (name==='menu') {
    const opened=target.getAttribute('aria-expanded')==='true';
    target.setAttribute('aria-expanded',String(!opened));
    target.closest('.topnav').classList.toggle('menu-open',!opened);
  } else if (name==='scroll') document.getElementById(value)?.scrollIntoView({behavior:window.CermatMotion?.scrollBehavior || 'auto'});
  else if (name==='search') {
    searchOpen=!searchOpen;
    app.querySelector('.sbar').hidden=!searchOpen;
    if(searchOpen)document.getElementById('test-search').focus();
    else {query='';document.getElementById('test-search').value='';document.getElementById('year-grid').innerHTML=renderYears();}
  } else if(name==='fact'){
    nextFact();
    document.getElementById('daily-fact').outerHTML=factMarkup();
    app.querySelector('[data-action="fact"]').focus({preventScroll:true});
  } else if(name==='history')switchView('history');
  else if(name==='settings'){switchView('settings');if(value)document.getElementById(value)?.scrollIntoView();}
  else if(name==='mix-preset'){practiceCount=Number(value);topicOverview=false;selectedCategory='';practiceTags.clear();practiceMode='mix';switchView('practice');}
  else if(name==='practice'){
    topicOverview=value==='topics';
    selectedCategory=topics.some(c=>c.id===value)?value:'';
    practiceTags.clear();
    practiceMode=value==='mix'?'mix':'topics';
    switchView('practice');
  } else if(name==='count'){
    document.getElementById('practice-count').value=value;
    updatePractice();
  } else if(name==='start'){
    const exam=examMap.get(value);
    if(!exam?.complete)return;
    const name='Český jazyk – '+exam.year+' · '+exam.title;
    await enter(newAttempt('official',name,exam.questionIds.map(id=>questionMap.get(id)),exam.id));
  } else if(name==='resume'){
    const record=attempts.get(value);
    if(record?.status==='active')await enter(record,true);
  } else if(name==='leave')await leave();
  else if(name==='finish'){
    const blank=attempt.questionIds.length-answered(attempt);
    openModal('Odevzdat test?',`<p>${blank?`Některé úlohy ještě nemají úplnou odpověď (${blank}).`:'Zkontrolujeme odpovědi podle oficiálního klíče.'}</p>`,'Odevzdat',()=>submit().catch(e=>notice(e.message)));
  } else if(name==='clear-answer')resetAnswer(value);
  else if(name==='check-practice')checkPractice();
  else if(name==='zoom'){
    zoom=value==='100'?100:Math.min(225,Math.max(100,zoom+Number(value)));
    updateZoom();
  } else if(name==='step')changePracticeIndex(attempt.currentIndex+Number(value));
  else if(name==='undo'||name==='redo'){activeLayer()?.[name]();refreshUndo();}
  else if(name==='jump-question'){
    const q=questionMap.get(value);
    const page=document.getElementById('paper-page-'+q.anchor.page);
    page?.scrollIntoView({behavior:window.CermatMotion?.scrollBehavior || 'auto'});
  } else if(name==='result'){
    const record=attempts.get(value);
    if(record?.result){attempt=record;reviewFilter='all';switchView('result');if(resultScroll){window.scrollTo(0,resultScroll);resultScroll=0;}}
  } else if(name==='filter'){reviewFilter=value;render({keepScroll:true});}
  else if(name==='saved-paper'){resultScroll=window.scrollY;readOnlyPaper=true;zoom=100;view='exam';render();}
  else if(name==='retry-mistakes'){
    const config=attempt.practice;
    const focused=config && (config.mode==='topics'||config.tags?.length);
    const allowed=focused?new Set(practicePool(config.category,new Set(config.tags),false).map(q=>q.id)):null;
    const questions=attempt.result.rows.filter(r=>mistake(r,attempt)&&(!allowed||allowed.has(r.id))).map(r=>questionMap.get(r.id));
    if(questions.length){
      const repeat=newAttempt('practice','Oprava chyb',questions);
      if(focused)repeat.practice={...config};
      await enter(repeat);
    }else if(focused)notice('V tomto pokusu nejsou chyby ze samostatných úloh k novému procvičení.');
  } else if(name==='export')backupDownload();
  else if(name==='cache-archive')await cacheArchive();
}

app.addEventListener('click',event=>action(event).catch(error=>notice(error.message)));
dialog.addEventListener('click',event=>action(event).catch(error=>notice(error.message)));
app.addEventListener('toggle',event=>{
  const year=Number(event.target.dataset.year);
  if(!year)return;
  if(event.target.open)openedYears.add(year);else openedYears.delete(year);
},true);
app.addEventListener('input',event=>{
  const el=event.target;
  if(el.id==='test-search'){query=el.value;document.getElementById('year-grid').innerHTML=renderYears();}
  if(el.id==='practice-count'||el.name==='topic-tag')updatePractice();
  if(el.dataset.answer && el.type!=='radio' && el.tagName!=='SELECT')updateAnswer(el);
  if(el.id==='ink-color')tool[tool.tool==='highlight'?'markerColor':'color']=el.value;
  if(el.id==='ink-width')tool.width=Number(el.value);
});
app.addEventListener('change',event=>{
  const el=event.target;
  if(el.dataset.answer && (el.type==='radio'||el.tagName==='SELECT'))updateAnswer(el);
  if(el.id==='ink-tool'){
    tool.tool=el.value;
    document.getElementById('ink-color').value=tool.tool==='highlight'?tool.markerColor:tool.color;
    paper?.layers.forEach(layer=>layer.toolChanged());
    document.getElementById('tool-hint').textContent=toolHint();
  }
  if(el.id==='paper-jump')document.getElementById('paper-page-'+el.value)?.scrollIntoView({behavior:window.CermatMotion?.scrollBehavior || 'auto'});
  if(el.id==='practice-jump')changePracticeIndex(Number(el.value));
  if(el.dataset.manual)saveManual(el.dataset.manual,el.value).catch(error=>notice(error.message));
  if(el.id==='backup-file')importBackup(el.files[0]).catch(error=>notice(error.message));
});
app.addEventListener('submit',async event=>{
  if(event.target.id!=='practice-form')return;
  event.preventDefault();
  updatePractice();
  const pool=practicePool(selectedCategory,practiceTags);
  if(!pool.length||!Number.isInteger(practiceCount)||practiceCount<1)return;
  const title=topics.find(c=>c.id===selectedCategory)?.name||(practiceMode==='mix'?'Náhodný mix':'Procvičování podle témat');
  const record=newAttempt('practice',title,shuffleUnique(pool,practiceCount));
  record.practice={mode:practiceMode,category:selectedCategory,tags:[...practiceTags]};
  try {await enter(record);} catch (error) {notice(error.message);}
});
document.addEventListener('keydown',event=>{
  if(view!=='exam'||readOnlyPaper||event.target.matches('input,textarea,select')||dialog.open||document.querySelector('dialog.ws-note[open]'))return;
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){
    event.preventDefault();
    activeLayer()?.[event.shiftKey?'redo':'undo']();
    refreshUndo();
  }
});
document.addEventListener('visibilitychange',()=>{
  if(view!=='exam'||readOnlyPaper)return;
  if(document.hidden){finishActiveInk();pauseClock();saveNow();}
  else if(startedAt===null&&window.CermatSubjectBridge?.active!==false)startedAt=Date.now();
});
addEventListener('cermat:subject-visibility',event=>{
  if(view!=='exam'||readOnlyPaper)return;
  if(event.detail.active){if(startedAt===null&&!document.hidden)startedAt=Date.now();}
  else {finishActiveInk();pauseClock();updateTimer();saveNow();}
});
addEventListener('pagehide',()=>{if(view==='exam'&&!readOnlyPaper){finishActiveInk();pauseClock();saveNow();}});
addEventListener('pageshow',()=>{if(view==='exam'&&!readOnlyPaper&&startedAt===null&&window.CermatSubjectBridge?.active!==false)startedAt=Date.now();});
addEventListener('resize',()=>{
  const top=app.querySelector('.workspace-top');
  if(top)app.style.setProperty('--cz-toolbar-top',top.getBoundingClientRect().height+'px');
});
setInterval(updateTimer,1000);
boot().catch(error=>{
  app.innerHTML=`<section class="startup"><h1>CERMAT Čeština</h1><p>Aplikaci se nepodařilo načíst.</p><p class="mut">${html(error.message)}</p><button type="button" id="reload-app">Zkusit znovu</button></section>`;
  document.getElementById('reload-app').onclick=()=>location.reload();
});
