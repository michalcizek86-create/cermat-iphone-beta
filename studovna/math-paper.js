/* Mount the shared CERMAT editor on the working sheet for each Odraz math task. */
const Paper = window.CermatPaper;
const height = 720;
const quickTools = [['navigate','Posun'],['pencil','Pero'],['highlight','Zvýraznit'],['erase','Guma'],['text','Text']];
const toolPaths = {
  navigate:'M8 12V6.8a1.4 1.4 0 0 1 2.8 0v4.4-6.1a1.4 1.4 0 0 1 2.8 0v6-4.9a1.4 1.4 0 0 1 2.8 0v5.1-2.7a1.4 1.4 0 0 1 2.8 0v6.2c0 4-2.2 6.2-6 6.2-2.4 0-4-1.1-5.4-3L4 12.4a1.5 1.5 0 0 1 2.2-1.9L8 12Z',
  pencil:'m4 20 1.3-5.2L16.5 3.6a1.8 1.8 0 0 1 2.5 0l1.4 1.4a1.8 1.8 0 0 1 0 2.5L9.2 18.7 4 20Zm10.7-14.6 3.9 3.9M5.3 14.8l3.9 3.9',
  highlight:'m7.3 14.7 7.8-10.9 5.5 4-8.1 10.6-5.2-3.7Zm.3.3-1.9 1.4-1.8 3.4 5.1-.5 2.2-1.5M3.4 21h9',
  erase:'m4.4 13.5 8.7-9a1.7 1.7 0 0 1 2.4 0l4 4a1.7 1.7 0 0 1 0 2.4L11.6 19H8.2l-3.8-3.4a1.5 1.5 0 0 1 0-2.1ZM8.6 9.1l6.3 6.1M10.8 19h9.5',
  text:'M4 7V4.5h16V7m-8-2.5v15m-3.4 0h6.8',
  undo:'m8 4-5 5 5 5M3.5 9H14a6 6 0 0 1 0 12h-3',
  redo:'m16 4 5 5-5 5m4.5-5H10a6 6 0 0 0 0 12h3',
  settings:'M3 7h4m5 0h9M3 17h10m5 0h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0'
};
const toolIcon = name => `<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${toolPaths[name]}"/></svg>`;
const toolGroups = [
  ['Čáry a měření',[['segment','Úsečka'],['line','Přímka'],['ruler','Pravítko'],['angle','Úhloměr']]],
  ['Tvary a body',[['circle','Kružítko · kružnice'],['arc','Kružítko · oblouk'],['point','Pojmenovaný bod'],['triangle','Trojúhelník'],['rect','Obdélník'],['polygon','Mnohoúhelník']]],
  ['Úpravy',[['select','Vybrat a přesunout'],['pan','Posun přiblíženého papíru']]]
];
let connection;
let current;
let lastPanel;

function database() {
  if (!connection) {
    connection = new Promise((resolve,reject) => {
      const request = indexedDB.open('odraz-studovna-paper',1);
      request.onupgradeneeded = () => request.result.createObjectStore('sheets');
      request.onsuccess = () => {
        request.result.onversionchange = () => {
          request.result.close();
          connection = null;
        };
        resolve(request.result);
      };
      request.onerror = () => reject(request.error);
    }).catch(error => { connection = null; throw error; });
  }
  return connection;
}

function access(db,mode,operation) {
  return new Promise((resolve,reject) => {
    const tx = db.transaction('sheets',mode);
    const request = operation(tx.objectStore('sheets'));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}

function canvas(id,readOnly=false) {
  const grid = 'paper-grid-'+id;
  return `<svg class="odraz-paper-svg" data-paper="${id}" viewBox="0 0 1000 ${height}" aria-label="${readOnly?'Uložený pracovní papír':'Pracovní papír pro rýsování a poznámky'}" ${readOnly?'role="img"':'tabindex="0"'}>
    <defs><pattern id="${grid}" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#d8e1e3"/></pattern></defs>
    <rect width="1000" height="${height}" fill="#fffefa"/><rect width="1000" height="${height}" fill="url(#${grid})"/>
    <g class="ink-layer"></g><g class="ink-preview" pointer-events="none"></g>
  </svg>`;
}

export function paperPanel() {
  return `<details class="odraz-paper">
    <summary><strong>Rýsování a poznámky</strong><small>Pracovní papír</small></summary>
    <div class="odraz-paper-content">
      <div class="odraz-paper-rail">
        <div class="odraz-paper-history" role="group" aria-label="Historie kreslení">
          <button data-paper-action="undo" type="button" title="Vrátit tah" aria-label="Vrátit tah" disabled>${toolIcon('undo')}</button>
          <button data-paper-action="redo" type="button" title="Zopakovat tah" aria-label="Zopakovat tah" disabled>${toolIcon('redo')}</button>
        </div>
        <div class="odraz-paper-tools" role="group" aria-label="Nástroje pracovního papíru">
          ${quickTools.map(([tool,label])=>`<button type="button" data-paper-tool="${tool}" aria-pressed="${tool==='navigate'}" title="${Paper.instructions[tool]}">${toolIcon(tool)}<span>${label}</span></button>`).join('')}
        </div>
        <select class="odraz-instruments" aria-label="Rýsování a další nástroje"><option value="">Rýsovací nástroje</option>${toolGroups.map(([label,tools])=>`<optgroup label="${label}">${tools.map(([tool,name])=>`<option value="${tool}">${name}</option>`).join('')}</optgroup>`).join('')}</select>
      </div>
      <div class="odraz-paper-utilities" role="group" aria-label="Nastavení pracovního papíru">
        <details class="odraz-paper-settings"><summary>${toolIcon('settings')} Nastavení</summary><div class="odraz-paper-fields">
        <label>Barva<input data-paper-setting="color" type="color" value="#24334a"></label>
        <label>Tloušťka tahu<input data-paper-setting="width" type="range" min="1" max="12" step="0.5" value="2.5"></label>
        <label class="paper-snap"><input data-paper-setting="snap" type="checkbox" checked> Přichytávat k bodům</label>
        <label data-paper-tools="segment,line,ruler" hidden>Délka (mm)<input data-paper-setting="length" type="number" min="1" max="210" step="any"></label>
        <label data-paper-tools="circle,arc" hidden>Poloměr (mm)<input data-paper-setting="radius" type="number" min="1" max="210" step="any"></label>
        <label data-paper-tools="angle" hidden>Úhel (°)<input data-paper-setting="angle" type="number" min="1" max="180" step="any"></label>
        <label data-paper-tools="point" hidden>Název bodu<input data-paper-setting="label" type="text" maxlength="12" placeholder="A"></label>
        <label data-paper-tools="text" hidden>Velikost písma<input data-paper-setting="size" type="range" min="20" max="65" value="32"></label>
        </div></details>
        <div class="odraz-paper-zoom"><button data-paper-action="zoom-out" type="button" aria-label="Oddálit papír">−</button><button data-paper-action="zoom-fit" type="button" aria-label="Obnovit přiblížení">100 %</button><button data-paper-action="zoom-in" type="button" aria-label="Přiblížit papír">+</button></div>
      </div>
      <div class="odraz-paper-instructions"><p class="odraz-paper-hint"></p>
        <button data-paper-action="closePolygon" type="button" class="button outline" hidden>Uzavřít mnohoúhelník</button>
        <button data-paper-action="lineAlongRuler" type="button" class="button outline" hidden>Narýsovat podle pravítka</button>
      </div>
      <div class="odraz-paper-canvas">${canvas('active')}</div>
      <p class="odraz-paper-status" role="status"></p>
    </div>
  </details>`;
}

function updateTools(panel,info,editor) {
  for (const button of panel.querySelectorAll('[data-paper-tool]')) {
    button.setAttribute('aria-pressed',String(button.dataset.paperTool===info.tool));
  }
  panel.querySelector('.odraz-instruments').value = quickTools.some(([id])=>id===info.tool) ? '' : info.tool;
  panel.querySelector('.odraz-paper-hint').textContent = info.message;
  panel.querySelector('[data-paper-action=undo]').disabled = !info.undo;
  panel.querySelector('[data-paper-action=redo]').disabled = !info.redo;
  panel.querySelector('[data-paper-action=zoom-fit]').textContent = Math.round(info.zoom*100)+' %';
  panel.querySelector('[data-paper-action=closePolygon]').hidden = info.tool!=='polygon' || info.staged<3;
  panel.querySelector('[data-paper-action=lineAlongRuler]').hidden = info.selected?.type!=='ruler';
  for (const field of panel.querySelectorAll('[data-paper-tools]')) {
    field.hidden = !field.dataset.paperTools.split(',').includes(info.tool);
  }
  if (editor) panel.querySelector('[data-paper-setting=color]').value =
    info.tool==='highlight' ? editor.options.markerColor : editor.options.color;
}

export function mountPaper(panel,attemptId,questionId) {
  const same = lastPanel?.attemptId===attemptId && lastPanel.questionId===questionId;
  const settings = same ? lastPanel.settings : {};
  const key = [attemptId,questionId];
  const controller = new AbortController();
  const listen = (name,handler) => panel.addEventListener(name,handler,{signal:controller.signal});
  let editor, mounting=false, sheet=same ? lastPanel.sheet : undefined;
  const status = panel.querySelector('.odraz-paper-status');
  const tools = panel.querySelectorAll('button,select,input');
  let revision=0;

  async function open() {
    if (editor || mounting) return;
    mounting=true;
    for (const control of tools) control.disabled=true;
    status.textContent='Načítám pracovní papír…';
    let db;
    try {
      db=await database();
      sheet ??= await access(db,'readonly',store=>store.get(key));
      status.textContent='';
    } catch {
      status.textContent='Poznámky se v tomto prohlížeči nepodaří uložit.';
    } finally {
      mounting=false;
    }
    if (controller.signal.aborted || !panel.open) return;
    for (const control of tools) control.disabled=false;
    for (const input of panel.querySelectorAll('[data-paper-setting]')) {
      const name=input.dataset.paperSetting;
      if (!(name in settings)) continue;
      if(input.type==='checkbox')input.checked=settings[name];
      else input.value=settings[name];
    }
    sheet ??= Paper.emptyState(height);
    panel.querySelector('.ink-layer').replaceChildren();
    editor = new Paper.Editor(panel,[{key:'active',height,state:sheet}],{
      tool:'navigate',markerColor:'#d8ad48',...settings,
      onStatus:info=>updateTools(panel,info,editor),
      onChange:()=>{
        if (!db) return;
        const change=++revision;
        status.textContent='Ukládám…';
        access(db,'readwrite',store=>store.put(sheet,key)).then(()=>{
          if (revision===change)status.textContent='Uloženo v tomto prohlížeči.';
        }).catch(()=>{
          if (revision===change)status.textContent='Poznámky se nepodařilo uložit.';
        });
      }
    });
    updateTools(panel,editor.information(),editor);
  }
  function close() {
    if (!editor) return;
    editor.destroy();
    editor=undefined;
  }
  function pick(tool) {
    if (!editor || !tool) return;
    settings.tool=tool;
    editor.setTool(tool);
  }
  listen('toggle',event=>{
    if (event.target!==panel) return;
    if (panel.open) open();
    else close();
  });
  listen('change',event=>{
    if(event.target.matches('.odraz-instruments')) pick(event.target.value);
  });
  listen('click',event=>{
    const button=event.target.closest('button');
    if(!editor || !button) return;
    if(button.dataset.paperTool) pick(button.dataset.paperTool);
    const action=button.dataset.paperAction;
    const zoom=editor.information().zoom;
    if(action==='zoom-out')editor.zoom(zoom/1.25);
    else if(action==='zoom-in')editor.zoom(zoom*1.25);
    else if(action==='zoom-fit')editor.zoom(1);
    else if(['undo','redo','closePolygon','lineAlongRuler'].includes(action))editor[action]();
  });
  listen('input',event=>{
    const input=event.target;
    if(!editor) return;
    const field=input.dataset.paperSetting;
    if(!field || (input.type==='number'&&input.value!==''&&!input.validity.valid)) return;
    const name=field==='color'&&editor.options.tool==='highlight' ? 'markerColor' : field;
    const value=input.type==='checkbox'?input.checked:input.value;
    settings[name]=value;
    editor.configure({[name]:value});
  });
  current={
    flush:()=>editor?.finishGesture(),
    dispose:()=>{
      lastPanel={attemptId,questionId,settings,sheet,open:panel.open};
      document.querySelector('dialog.ws-note[open]')?.close('cancel');
      close();
      controller.abort();
    }
  };
  panel.open=!!(same && lastPanel.open);
  if(panel.open)open();
}

export function disposePaper() {
  current?.dispose();
  current=undefined;
}

export function flushPaper() {
  current?.flush();
}

export async function mountReviewPapers(root,attemptId) {
  const placeholders=[...root.querySelectorAll('[data-paper-review]')];
  if (!placeholders.length) return;
  let db, keys;
  try {
    db=await database();
    keys=await access(db,'readonly',store=>store.getAllKeys(IDBKeyRange.bound([attemptId],[attemptId,[]])));
  } catch { return; }
  const available=new Set(keys.map(([,questionId])=>questionId));
  for (const el of placeholders) {
    const id=el.dataset.paperReview;
    if (!available.has(id) || !el.isConnected) continue;
    el.hidden=false;
    el.innerHTML=`<summary>Pracovní papír a poznámky</summary><div class="odraz-paper-canvas">${canvas(id,true)}</div>`;
    el.addEventListener('toggle',async ()=>{
      if (!el.open || el.dataset.loaded!==undefined) return;
      try {
        const state=await access(db,'readonly',store=>store.get([attemptId,id]));
        if (!el.isConnected || !state) return;
        el.querySelector('.ink-layer').innerHTML=state.objects.map(object=>Paper.objectMarkup(object,false)).join('');
        el.dataset.loaded='';
      } catch { el.querySelector('.odraz-paper-canvas').textContent='Pracovní papír se nepodařilo načíst.'; }
    });
  }
}
