import {freshDeck,restoreCard,grade} from './engine.js';
import {topics} from './catalog.js';
import {drawDiagram} from './diagrams.js';
import {reserve,tabOnly} from './history.js';
import {paperPanel,mountPaper,disposePaper,mountReviewPapers} from '../math-paper.js';
import {enterMotion,setSegment} from '../motion.js';

function taskText(card){
  let prompt=card.prompt.trim(),passage=card.passage||'';
  prompt=prompt.replace(/^V(?:e)? [^\n.]+ psal [^\n.]+ krátký zápis\. /,'')
    .replace(/^\S+ upravuje větu\. /,'')
    .replace(/^.+?\. Vyřeš čtyři podúlohy\.$/,'Vyřeš následující čtyři podúlohy.')
    .replace(/^Vyřeš (?:pod)?úlohy podle výchozího textu\.$/,'Vyřeš úlohy podle ukázky.');
  if(!passage&&prompt.includes('\n\n')){
    const split=prompt.lastIndexOf('\n\n');
    passage=prompt.slice(0,split).replace(/^Přečti si krátký text a odpověz\.\n/,'').trim();
    prompt=prompt.slice(split+2).trim();
  } else if(!passage&&prompt.includes('\n')){
    const [intro,...lines]=prompt.split('\n'),body=lines.join('\n').trim();
    if(body.startsWith('Převeď do nepřímé řeči: ')){
      prompt='Převeď výrok do nepřímé řeči.';
      passage=body.slice(body.indexOf(':')+1).trim();
    }else if(/^(Doplň|Urči slovní druh výrazu v závorkách|Co rčení)/.test(intro)||body.includes('_')) {
      prompt=intro;passage=body;
    } else {
      const match=body.match(/^(„.+?“)\s+((?:Jak|Kter|Co |Urči|Vyber).*)$/u);
      if(match){prompt=match[2];passage=match[1]}
      else if(/^(Vyber|Odpověz|Urči|Která možnost)/.test(intro))prompt=body;
    }
  }
  return {prompt,passage};
}

const draftKey='odraz-generator-draft-v1',preferences='odraz-generator-options-v1';
const empty={subject:'math',level:'exam',topic:'',mode:'practice',count:20,minutes:70};
const names={math:'Matematika',cz:'Čeština'};
const parts=c=>c.parts||[c];
const hasValue=v=>!!v?.trim();
const get=(key,storage='sessionStorage')=>{
  try{return JSON.parse(window[storage].getItem(key))}catch{return null}
};
const put=(key,value,storage='sessionStorage')=>{
  try{value?window[storage].setItem(key,JSON.stringify(value)):window[storage].removeItem(key);return true}catch{return false}
};
function subjectTitle(opts){return names[opts.subject]+' · '+(topics[opts.subject][opts.topic]?.title||'Všechna témata')}
const timed=opts=>opts.mode==='test';
const tag=i=>String.fromCharCode(65+i);
const labelCount=n=>n===1?'1 úlohu':n<5?n+' úlohy':n+' úloh';
const compress=({ref,id,shuffleSeed})=>({ref,id,shuffleSeed});
const allAnswered=vals=>vals.every(hasValue);
function presets(opts){
  opts.count=timed(opts)?opts.subject==='cz'?30:16:20;
  opts.minutes=opts.subject==='cz'?60:70;
}
export function openGenerator(main,api){
  const {esc,icon,formatTime,openDialog,closeDialog,dayKey,complete,report,subject}=api;
  const controller=new AbortController(),signal=controller.signal;
  const $=q=>main.querySelector(q);
  const el=document.createElement('section');
  el.className='generator';
  main.replaceChildren(el);
  let current=get(draftKey),running=false,loading=false,refresh=0,clock,review=null;
  let opts={...empty,...get(preferences,'localStorage')};
  if(!Object.hasOwn(names,opts.subject))opts={...empty};
  if(subject&&Object.hasOwn(names,subject)&&opts.subject!==subject){
    opts.subject=subject;opts.topic='';if(timed(opts))presets(opts);
  }
  let expanded=matchMedia('(min-width:900px)').matches;
  const btn=(act,text,cls='button outline',more='')=>`<button type="button" class="${cls}" data-gen="${act}" ${more}>${text}</button>`;
  const segment=(key,label,choices)=>`<div class="gen-group"><span>${label}</span>
    <div role="group" aria-label="${label}" class="segmented" style="--segment:${choices.findIndex(([k])=>opts[key]===k)};--segments:${choices.length}">
    ${choices.map(([value,title])=>btn('select',title,'',`data-prop="${key}" data-option="${value}" aria-pressed="${opts[key]===value}"`)).join('')}</div></div>`;
  function replace(html,focus){
    disposePaper();
    el.innerHTML=html;
    if(focus){
      const target=$(focus);
      window.scrollTo(0,0);
      target?.focus({preventScroll:true});
      enterMotion(target||el);
    }
  }
  function options(){
    const groups=new Map();
    for(const [id,t] of Object.entries(topics[opts.subject])){
      if(t.level&&t.level!==opts.level)continue;
      if(!groups.has(t.group))groups.set(t.group,[]);
      groups.get(t.group).push(`<option value="${id}" ${opts.topic===id?'selected':''}>${esc(t.title)}</option>`);
    }
    return '<option value="">Všechna témata</option>'+[...groups].map(([label,list])=>`<optgroup label="${esc(label)}">${list.join('')}</optgroup>`).join('');
  }
  function controls(focus=false){
    running=false;review=null;clearInterval(clock);refresh++;
    replace(`<header class="home-heading gen-heading"><div><p class="home-date">Vlastní trénink</p><h1 tabindex="-1">Generátor úloh</h1></div>
        ${btn('catalog','Procvičování podle témat','text-button')}</header>
      ${current?`<section class="mini-test archive-feature gen-resume"><span class="subject-icon">${icon('clock')}</span>
        <div><h2>Rozpracovaná sada</h2><p>${esc(subjectTitle(current.opts))} · Úloha ${current.at+1} z ${current.cards.length}</p></div>
        ${btn('resume','Pokračovat','button primary')}</section>`:''}
      <div class="gen-layout">
      <form class="gen-config" id="gen-setup">
        ${segment('subject','Předmět',[['math',icon('calculator')+'Matematika'],['cz',icon('book')+'Čeština']])}
        <label class="gen-group" for="gen-topic">Téma<select id="gen-topic" name="topic">${options()}</select></label>
        ${segment('level','Úroveň',[['basic','Základy'],['exam','Přijímačky']])}
        ${segment('mode','Režim',[['practice','Procvičování'],['test',icon('clock')+'Test na čas']])}
        <div class="gen-counts">
          <div class="gen-group">
            <label for="gen-count">Počet úloh</label>
            <div class="gen-counter">${btn('minus','−','','aria-label="Ubrat úlohu"')}
              <input id="gen-count" name="count" type="number" inputmode="numeric" min="1" max="40" step="1" required value="${Number(opts.count)}">
              ${btn('plus','+','','aria-label="Přidat úlohu"')}</div>
          </div>
          <div class="gen-presets" aria-label="Rychlá volba" role="group" ${timed(opts)?'hidden':''}>
             ${[5,10,20,40].map(n=>btn('preset',n,'',`aria-label="${n} úloh" data-count="${n}" aria-pressed="${opts.count===n}"`)).join('')}
          </div>
          <label class="gen-group" id="gen-limit" ${timed(opts)?'':'hidden'}>Čas v minutách
            <input id="gen-minutes" type="number" name="minutes" inputmode="numeric" min="1" max="180" required value="${Number(opts.minutes)}" ${timed(opts)?'':'disabled'}></label>
        </div>
        <div class="gen-submit"><button class="button primary" id="gen-start" type="submit"></button>
        <p id="gen-note"></p><p id="gen-alert" role="alert"></p></div>
      </form>
      <article class="gen-sample" aria-label="Ukázka úlohy">
        <header><span class="eyebrow">Ukázka úlohy</span>${btn('preview',icon('refresh')+'Jiná ukázka','text-button')}</header>
        <div id="gen-example" aria-live="polite"></div>
      </article>
      </div>`,focus?'h1':null);
    updateControls();preview();
  }
  function updateControls(){
    const test=timed(opts),n=opts.count,valid=Number.isInteger(n)&&n>=1&&n<=40;
    $('.gen-presets').hidden=test;
    $('#gen-limit').hidden=!test;$('#gen-minutes').disabled=!test;
    $('#gen-start').textContent=test?'Spustit test':valid?'Vytvořit '+labelCount(n):'Vytvořit sadu';
    $('#gen-note').textContent=test?'Po odevzdání nebo vypršení času uvidíš celý rozbor.':'Po každé odpovědi uvidíš správné řešení i postup.';
    $('[data-gen=minus]').disabled=n<=1;
    $('[data-gen=plus]').disabled=n>=40;
    for(const button of el.querySelectorAll('[data-count]'))button.setAttribute('aria-pressed',String(+button.dataset.count===n));
    if(valid&&(!test||Number.isInteger(opts.minutes)&&opts.minutes>=1&&opts.minutes<=180))put(preferences,opts,'localStorage');
  }
  function visual(c){
    const graph=c.graph||[];
    return (c.diagram?.length?'<figure class="gen-diagram"></figure>':'')+(graph.length?
      `<figure class="gen-graph"><div class="gen-bars">${graph.map((v,i)=>`<span style="--height:${v/Math.max(1,...graph)*100}%"><strong>${v}</strong><i>${i+1}. den</i></span>`).join('')}</div></figure>`:'');
  }
  function text(c){
    const {prompt,passage}=taskText(c);
    return `<header class="question-heading"><h2 tabindex="-1">${esc(prompt)}</h2></header>${passage?`<div class="passage gen-text">${esc(passage)}</div>`:''}${visual(c)}`;
  }
  function diagram(root,c){
    if(c.diagram?.length)drawDiagram(c.diagram,root.querySelector('.gen-diagram'));
  }
  function partTitle(c,p,i){
    if(!c.parts)return '';
    const {prompt,passage}=taskText(p);
    return `<p class="gen-part"><span>${i+1}</span>${esc(prompt)}</p>${passage?`<div class="passage gen-text">${esc(passage)}</div>`:''}`;
  }
  function optionBody(value,i,options){
    const named=options.every(s=>/^[A-H] · /.test(s));
    return `<span class="letter">${named?value[0]:tag(i)}</span><span>${esc(named?value.slice(4):value)}</span>`;
  }
  function explanation(result,showMine=true){
    return parts(result).map((p,i)=>`<div class="gen-explanation">
      ${result.parts?`<strong>${i+1}. </strong>`:''}${showMine&&!p.correct?`Tvoje odpověď <b>${esc(p.submitted||'—')}</b><br>`:''}Správně <b>${esc(p.answer)}</b><p>${esc(p.explanation)}</p></div>`).join('');
  }
  async function preview(){
    const sample=$('#gen-example'),id=++refresh;
    try{
      const [c]=await freshDeck({...opts,count:1},reserve);
      if(signal.aborted||id!==refresh)return;
      sample.innerHTML=`<p class="gen-topic-name">${esc(c.topic)}</p>${text(c)}
        ${parts(c).map((p,i)=>partTitle(c,p,i)+(p.options.length?`<div class="gen-static">${p.options.map((x,j)=>`<div>${optionBody(x,j,p.options)}</div>`).join('')}</div>`:'')).join('')}
        <details class="gen-solution"><summary>Zobrazit řešení</summary>${explanation(grade({ref:c.ref,reveal:true}),false)}</details>`;
      diagram(sample,c);enterMotion(sample);
      if(tabOnly())$('#gen-alert').textContent='Historii zadání si pamatuji jen do zavření stránky.';
    }catch{if(id===refresh)sample.textContent='Ukázku se nepodařilo načíst. Vyzkoušej jinou.'}
  }
  function seconds(){
    if(!current)return 0;
    return current.end?Math.max(0,Math.ceil((current.end-Date.now())/1000)):
      Math.max(0,Math.floor((current.elapsed+(current.since?Date.now()-current.since:0))/1000));
  }
  function save(){
    if(!put(draftKey,current))document.getElementById('announcer').textContent='Prohlížeč neumožňuje uložit sadu.';
  }
  function pause(){
    clearInterval(clock);
    if(current&&running){
      if(current.since&&!current.end)current.elapsed+=Date.now()-current.since;
      current.since=null;save();
    }
    running=false;
  }
  function resume(){
    if(!current)return;
    review=null;refresh++;running=true;current.since=Date.now();save();
    if(current.end&&Date.now()>=current.end)return finish(true);
    exercise();
    clearInterval(clock);
    clock=setInterval(()=>{
      if(!running)return;
      if(current.end&&Date.now()>=current.end)return finish(true);
      const time=$('#gen-time');
      if(time)time.textContent=formatTime(seconds());
    },500);
  }
  async function start(config,repeat=null){
    if(loading)return;
    loading=true;
    const startButton=$('#gen-start')||$('[data-gen=again]');
    if(startButton)startButton.disabled=true;
    try{
      const cards=repeat||await freshDeck(config,reserve);
      if(signal.aborted)return;
      opts={...config};
      const start=Date.now();
      current={id:crypto.randomUUID(),cards:cards.map(compress),opts:{...opts,count:cards.length},
        values:cards.map(c=>parts(c).map(()=>'')),marks:[],at:0,elapsed:0,
        start,end:timed(opts)?start+opts.minutes*60000:null};
      resume();
    }catch(e){
      const a=$('#gen-alert')||document.getElementById('announcer');
      a.textContent='Sadu se nepodařilo vytvořit. Zkus to znovu.';
      if(startButton)startButton.disabled=false;
      console.error(e);
    }finally{loading=false}
  }

  function overview(){
    const {at,cards,marks,values,end}=current;
    const filled=values.map((vs,i)=>end?allAnswered(vs):!!marks[i]);
    const n=filled.filter(Boolean).length,total=cards.length;
    return `<aside class="study-sidebar"><details class="study-overview" ${expanded?'open':''}>
      <summary><strong>Přehled úloh</strong><span>${n} z ${total} ${end?'zodpovězeno':'dokončeno'}</span></summary>
      <div class="study-overview-body"><div class="track study-track" role="progressbar" aria-label="Průběh sady" aria-valuenow="${Math.round(100*n/total)}"><span style="--value:${n/total}"></span></div>
      <div class="jump">${cards.map((c,i)=>btn('jump',i+1,filled[i]?'filled':'',`data-index="${i}" aria-label="Úloha ${i+1}${filled[i]?', vyplněno':''}" ${i===at?'aria-current="step"':''} ${!end&&i>at?'disabled':''}`)).join('')}</div>
      </div></details>${end?btn('submit','Odevzdat test','button outline gen-end'):''}</aside>`;
  }
  function updateOverview(){
    const box=$('.study-sidebar');
    if(!box)return;
    expanded=box.querySelector('details').open;
    box.outerHTML=overview();
  }
  function answerFields(c,selected,result){
    const rows=result?parts(result):[];
    return parts(c).map((p,i)=>{
      const feedback=rows[i],disabled=result?'disabled':'';
      const choices=p.options.map((o,j)=>{
        const chosen=selected[i]===o;
        const style=feedback&&feedback.answer===o?'correct':feedback&&chosen?'wrong':chosen?'selected':'';
        return btn('answer',optionBody(o,j,p.options),'option '+style,`data-part="${i}" data-choice="${j}" aria-pressed="${chosen}" ${disabled}`);
      }).join('');
      return `<section class="gen-field" aria-label="Odpověď ${i+1}">${partTitle(c,p,i)}
        ${p.options.length?`<div class="options ${p.options.every(o=>o.length<=14)?'gen-short':''}">${choices}</div>`:
          `<div class="numeric-answer"><input aria-label="Odpověď ${i+1}" type="text" data-input="${i}" value="${esc(selected[i])}" placeholder="${current.opts.subject==='math'?'Např. 2,5 nebo 5/2':'Napiš odpověď'}" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="500" ${disabled}></div>`}</section>`;
    }).join('');
  }
  function exercise(showFeedback=false){
    const {at,cards,marks,values,opts:config,end}=current;
    const c=restoreCard(cards[at]),vs=values[at],mark=marks[at],last=at===cards.length-1;
    const result=mark?evaluate(current,at):null;
    const nav=end?
      `<div>${at?btn('prev','Předchozí'):''}</div><div>${btn('clear','Smazat odpověď','text-button')}${btn(last?'submit':'next',last?'Odevzdat test':'Další úloha','button primary')}</div>`:
      result?btn('next',last?'Zobrazit výsledek':'Další úloha','button primary'):
      `<div>${btn('show','Ukázat řešení','text-button')}${btn('skip','Přeskočit','text-button')}</div><button class="button primary" id="gen-check" type="submit" ${allAnswered(vs)?'':'disabled'}>Ověřit odpověď</button>`;
    const message=result?.correct?'Správně.':mark==='show'?'Řešení úlohy':mark==='skip'?'Přeskočeno':result?.parts?'Správně '+result.parts.filter(p=>p.correct).length+' z '+result.parts.length:'Zkontroluj si postup.';
    replace(`<div class="study">
      <header class="study-head"><div><p class="eyebrow">${names[config.subject]} · ${end?'Test na čas':'Procvičování'}</p><h1>${esc(c.topic)}</h1></div>
        <div class="study-actions"><span class="study-time">${icon('clock')} <span aria-label="${end?'Zbývající čas':'Čas v tréninku'}" id="gen-time">${formatTime(seconds())}</span></span>${btn('pause','Uložit a odejít')}</div></header>
      <div class="study-layout">${overview()}<article class="card question">
        <p class="study-status">Úloha ${at+1} z ${cards.length}</p>${text(c)}
        ${config.subject==='math'?paperPanel():''}
        <form class="answer-sheet final-answers" id="gen-answers"><h3>${icon('clipboard')} Odpovědní list</h3>
        ${answerFields(c,vs,result)}
        ${!mark&&parts(c).some(p=>!p.options.length)?`<p class="gen-help">${config.subject==='math'?'Čísla piš bez jednotek. Můžeš použít i zlomek nebo desetinnou čárku.':'Dodrž diakritiku a požadovaný tvar.'}</p>`:''}
        ${result?`<div role="status" class="feedback ${result.correct?'positive':''}"><strong>${message}</strong>${explanation(result,mark==='check')}</div>`:''}
        <div class="question-actions">${nav}</div></form></article></div></div>`,showFeedback?null:'.question-heading h2');
    diagram(el,c);
    const panel=$('.odraz-paper');
    if(panel)mountPaper(panel,current.id,c.id);
    if(showFeedback){
      $('.question-actions [data-gen=next]')?.focus({preventScroll:true});
      $('.feedback')?.scrollIntoView({block:'nearest'});
    }
  }
  function evaluate(set,i){
    return grade({ref:set.cards[i].ref,values:set.values[i],reveal:set.marks[i]==='show'||set.marks[i]==='skip'},true);
  }
  function finish(automatic=false){
    if(!running)return;
    const duration=current.end?Math.max(0,Math.floor((Math.min(Date.now(),current.end)-current.start)/1000)):seconds();
    pause();closeDialog();
    const results=current.cards.map((_,i)=>evaluate(current,i));
    const record={id:current.id,day:dayKey(),title:'Generátor · '+subjectTitle(current.opts),
      ids:current.cards.map(c=>c.id),correct:results.filter(x=>x.correct).length,
      answered:current.values.filter((vs,i)=>vs.some(hasValue)&&!['skip','show'].includes(current.marks[i])).length,
      seconds:duration,generator:current,automatic};
    current=null;save();complete(record);showReport(record);
  }
  function showReport(record){
    if(!record?.generator)return controls();
    review=record;running=false;refresh++;
    const set=record.generator,rows=set.cards.map((c,i)=>({c:restoreCard(c),result:evaluate(set,i)}));
    const total=rows.length,right=record.correct;
    replace(`<div class="results"><header class="page-intro"><p class="eyebrow">${record.automatic?'Čas vypršel':'Výsledek'}</p>
      <h1 tabindex="-1">${right===total?'Plný počet.':set.end?'Test dokončen.':'Sada dokončena.'}</h1>
      <p>${esc(subjectTitle(set.opts))}</p></header>
      <section class="result-hero"><div><p>Správně vyřešeno</p><strong>${right} <small>z ${total}</small></strong></div>
      <div><span>${Math.round(right*100/total)} %</span><span>${formatTime(record.seconds)} · čas</span></div></section>
      <div class="result-actions">${btn('again',total===1?'Vytvořit další úlohu':'Vytvořit '+(total<5?'další ':'dalších ')+labelCount(total),'button primary')}
        ${right<total?btn('retry','Zopakovat nevyřešené ('+(total-right)+')'):''}${btn('setup','Upravit nastavení','text-button')}</div>
      <p role="alert" id="gen-alert"></p>
      <section class="solutions"><h2>Rozbor úloh</h2>${rows.map(({c,result},i)=>{
        const status=result.correct?'Správně':set.marks[i]==='show'?'Řešení':set.marks[i]==='skip'||!set.values[i].some(hasValue)?'Vynecháno':'Chyba';
        return `<details class="card solution"><summary><span class="solution-index">${i+1}</span><strong>${esc(c.topic)}</strong>
          <span class="solution-status ${result.correct?'correct':''}">${status}</span></summary>
          <div>${text(c)}${parts(c).map((p,j)=>partTitle(c,p,j)+explanation(parts(result)[j])).join('')}
          ${set.opts.subject==='math'?`<details class="odraz-paper-review" data-paper-review="${esc(c.id)}" hidden></details>`:''}</div></details>`;
      }).join('')}</section></div>`,'h1');
    el.querySelectorAll('.solution').forEach((box,i)=>diagram(box,rows[i].c));
    mountReviewPapers(el,record.id);
  }
  function confirm(title,description,label,yes){
    openDialog(title,`<p>${esc(description)}</p><div class="dialog-actions">${btn('cancel','Zpět')}${btn('accept',label,'button primary')}</div>`);
    const dialog=document.getElementById('dialog');
    dialog.querySelector('[data-gen=cancel]').onclick=closeDialog;
    dialog.querySelector('[data-gen=accept]').onclick=()=>{closeDialog();yes()};
  }
  function launch(config,repeat){
    if(current)confirm('Vytvořit novou sadu?','Nahradíš tím rozpracovanou sadu v generátoru.','Vytvořit sadu',()=>start(config,repeat));
    else start(config,repeat);
  }
  function expired(){
    if(!running||!current.end||current.end>Date.now())return false;
    finish(true);return true;
  }
  function changed(){
    save();
    if(current.end)updateOverview();
    else if($('#gen-check'))$('#gen-check').disabled=!allAnswered(current.values[current.at]);
  }
  function markAndShow(mark){
    if(!running||current.end||current.marks[current.at])return;
    current.marks[current.at]=mark;
    if(mark!=='check')current.values[current.at].fill('');
    save();exercise(true);
  }
  function jump(index){
    expanded=$('.study-overview').open;
    current.at=index;save();exercise();
  }
  el.addEventListener('submit',e=>{
    e.preventDefault();
    if(expired())return;
    if(e.target.id==='gen-setup')launch({...opts});
    if(e.target.id==='gen-answers'&&!current.end&&allAnswered(current.values[current.at]))markAndShow('check');
  },{signal});
  el.addEventListener('input',e=>{
    const f=e.target;
    if(expired())return;
    if(f.matches('[data-input]')){
      current.values[current.at][+f.dataset.input]=f.value;changed();
    }else if(['count','minutes'].includes(f.name)){
      opts[f.name]=Number(f.value);updateControls();
    }
  },{signal});
  el.addEventListener('change',e=>{
    if(e.target.id==='gen-topic'){
      opts.topic=e.target.value;updateControls();preview();
    }
  },{signal});
  el.addEventListener('click',e=>{
    const b=e.target.closest('button[data-gen]');
    if(!b||b.disabled||loading||expired())return;
    const {gen,prop,option,count,index,part,choice}=b.dataset;
    if(gen==='select'){
      if(opts[prop]===option)return;
      opts[prop]=option;setSegment(b.closest('.segmented'),b);
      if(prop==='subject'||prop==='level'){
        if(prop==='subject'||topics[opts.subject][opts.topic]?.level&&opts.level!=='exam')opts.topic='';
        $('#gen-topic').innerHTML=options();preview();
      }
      if(prop==='mode'||prop==='subject'&&timed(opts)){
        presets(opts);$('#gen-count').value=opts.count;$('#gen-minutes').value=opts.minutes;
      }
      updateControls();
    }else if(['minus','plus','preset'].includes(gen)){
      opts.count=count?+count:Math.max(1,Math.min(40,Math.trunc(opts.count)+(gen==='plus'?1:-1)));
      $('#gen-count').value=opts.count;updateControls();
    }else if(gen==='catalog')api.catalog(opts.subject);
    else if(gen==='preview')preview();
    else if(gen==='resume')resume();
    else if(gen==='setup'){opts={...review.generator.opts};controls(true)}
    else if(gen==='again')launch({...review.generator.opts});
    else if(gen==='retry'){
      const set=review.generator;
      const repeat=set.cards.filter((_,i)=>!evaluate(set,i).correct).map(restoreCard);
      launch({...set.opts,mode:'practice',count:repeat.length},repeat);
    }else if(running){
      const {at,cards,values,end,marks}=current;
      if(gen==='answer'){
        const p=parts(restoreCard(cards[at]))[+part];
        values[at][+part]=p.options[+choice];
        for(const target of b.parentNode.querySelectorAll('button')){
          target.classList.toggle('selected',target===b);
          target.setAttribute('aria-pressed',String(target===b));
        }
        changed();
      }else if(gen==='show')markAndShow('show');
      else if(gen==='skip'||gen==='next'){
        if(!end&&!marks[at]){marks[at]='skip';values[at].fill('')}
        if(at===cards.length-1)finish();else jump(at+1);
      }else if(gen==='prev')jump(at-1);
      else if(gen==='jump')jump(+index);
      else if(gen==='clear'){values[at].fill('');save();exercise()}
      else if(gen==='pause'){pause();controls(true)}
      else if(gen==='submit'){
        const remaining=values.filter(vs=>!allAnswered(vs)).length;
        confirm('Odevzdat test?',remaining?`Počet nedokončených úloh je ${remaining}. Po odevzdání už odpovědi nezměníš.`:'Všechny úlohy máš vyplněné. Po odevzdání uvidíš rozbor.','Odevzdat test',()=>finish());
      }
    }
  },{signal});
  window.addEventListener('pagehide',()=>{if(running)save()},{signal});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)expired()},{signal});
  if(report)showReport(report);
  else if(current?.end&&current.end<=Date.now())resume();
  else controls();
  return ()=>{
    refresh++;controller.abort();pause();disposePaper();
    if(document.querySelector('#dialog[open] [data-gen=accept]'))closeDialog();
  };
}
