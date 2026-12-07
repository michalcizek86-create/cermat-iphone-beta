(() => {
  if (parent===window || !new URLSearchParams(location.search).has('studovna')) return;
  const root = document.documentElement;
  root.dataset.studovna = '';
  const isMath = root.dataset.subject==='math';
  const app = document.getElementById('app');
  const czechActions = {
    home:'[data-action="home"]',
    history:'[data-action="history"]',
    topics:'[data-action="practice"][data-value="topics"]',
    settings:'[data-action="settings"]',
    search:'[data-action="search"]'
  };
  const yearPreference = 'odraz-archive-year';
  const termGroups = [
    {kind:'regular', title:'Řádné termíny'},
    {kind:'replacement', title:'Náhradní termíny'},
    {kind:'other', title:'Další zadání'}
  ];
  let layout = '';
  let yearGrid;
  let yearPicker;
  const watchYears = new MutationObserver(prepareYears);

  function preferredYear() {
    try { return sessionStorage.getItem(yearPreference); } catch { return null; }
  }

  function displayYear(requested) {
    if (!yearPicker) return;
    const {years,select,radios} = yearPicker;
    const selected = radios.has(requested) ? requested : select.options[0].value;
    select.value = selected;
    radios.get(selected).checked = true;
    for (const year of years) {
      year.hidden = year.dataset.year !== selected;
      year.open = !year.hidden;
    }
  }

  function termGroup(title) {
    if (/(?:^|\s)řádn/i.test(title)) return 'regular';
    if (/(?:^|\s)náhradn/i.test(title)) return 'replacement';
    return 'other';
  }

  function formatYear(year) {
    const summary = year.querySelector('summary');
    const terms = year.querySelector('.year-terms');
    const sections = new Map(termGroups.map(({kind,title})=>{
      const section = document.createElement('section');
      section.className = 'archive-term-group';
      section.dataset.kind = kind;
      const heading = document.createElement('h3');
      heading.textContent = title;
      section.append(heading);
      return [kind,section];
    }));

    for (const term of terms.querySelectorAll('.year-term')) {
      const title = term.querySelector('h5');
      const heading = document.createElement('h4');
      heading.textContent = title.textContent;
      title.replaceWith(heading);
      const score = term.querySelector('.term-score');
      score.hidden = score.querySelector('strong').textContent.trim()==='—';
      const main = term.querySelector('.term-main');
      const pdfs = main.querySelector('.term-review');
      main.append(score);
      if (pdfs) main.after(pdfs);
      sections.get(termGroup(heading.textContent)).append(term);
    }

    const title = document.createElement('header');
    title.className = 'archive-year-title';
    const heading = document.createElement('h2');
    heading.textContent = year.dataset.year;
    const count = document.createElement('p');
    count.textContent = summary.querySelector('.year-summary-meta').textContent.split(' · ')[0];
    title.append(heading,count);
    terms.prepend(title);
    for (const section of sections.values()) {
      if (section.childElementCount>1) terms.append(section);
    }
  }

  function prepareYears() {
    const years = [...yearGrid.querySelectorAll('.year-card[data-year]')];
    const heading = yearGrid.previousElementSibling;
    heading.hidden = years.length === 0;
    yearPicker = null;
    if (!years.length) {
      heading.replaceChildren();
      return;
    }

    const select = document.createElement('select');
    select.id = 'archive-exam-year';
    const label = document.createElement('label');
    label.htmlFor = select.id;
    label.textContent = 'Rok testu';
    const compact = document.createElement('div');
    compact.className = 'archive-year-compact';
    compact.append(label,select);

    const rail = document.createElement('fieldset');
    rail.className = 'archive-year-rail';
    const legend = document.createElement('legend');
    legend.textContent = 'Ročníky';
    rail.append(legend);
    const radios = new Map();
    for (const year of years) {
      const value = year.dataset.year;
      select.add(new Option(value,value));
      const choice = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'archive-year';
      radio.value = value;
      const number = document.createElement('span');
      number.textContent = value;
      choice.append(radio,number);
      rail.append(choice);
      radios.set(value,radio);
      formatYear(year);
    }

    function chooseYear(event) {
      const {value} = event.target;
      try { sessionStorage.setItem(yearPreference,value); } catch {}
      displayYear(value);
    }
    select.addEventListener('change',chooseYear);
    rail.addEventListener('change',chooseYear);
    yearPicker = {years,select,radios};
    heading.replaceChildren(compact,rail);
    displayYear(preferredYear());
  }

  function prepareLibrary(next) {
    const grid = next==='library' ? app.querySelector('.exam-index > .year-grid') : null;
    if (grid===yearGrid) return;
    watchYears.disconnect();
    yearGrid = grid;
    yearPicker = null;
    if (!grid) return;
    const index = grid.parentElement;
    index.classList.add('archive-exam-catalog');
    index.removeAttribute('aria-labelledby');
    index.setAttribute('aria-label','Termíny zkoušek CERMAT');
    const mix = index.previousElementSibling;
    if (mix?.matches('.mix-feature')) index.after(mix);
    prepareYears();
    watchYears.observe(grid,{childList:true});
  }

  function report() {
    if (root.dataset.archivePanel==='topics' && app.matches('.homev')) showTopics();
    const next = app.matches('.paperview') ? 'paper' : app.matches('.homev') ? 'library' : 'content';
    prepareLibrary(next);
    if (next===layout) return;
    layout = next;
    parent.postMessage({type:'ODRAZ_ARCHIVE_LAYOUT',layout},location.origin);
  }

  function showLibrary() {
    if (app.matches('.homev')) return;
    if (isMath) go('home');
    else {
      // Reuse the return action from the native Czech library, history and settings.
      if (!app.querySelector(czechActions.home)) app.querySelector(czechActions.topics)?.click();
      app.querySelector(czechActions.home)?.click();
    }
  }

  function showTopics() {
    if (isMath) go('topics');
    else if (!app.querySelector(':scope > .topic-grid')) {
      const action = app.querySelector(czechActions.topics);
      if (!action) showLibrary();
      (action || app.querySelector(czechActions.topics))?.click();
    }
  }

  function navigate(target) {
    if (app.matches('.paperview') || !['home','progress','mix','search','history','topics','settings'].includes(target)) return;
    root.dataset.archivePanel = target;
    if (target==='topics') {
      showTopics();
      return;
    }
    if (['progress','mix','search','home'].includes(target)) {
      showLibrary();
      if (target==='progress' || target==='mix') {
        const panel = app.querySelector(target==='progress' ? '.notebook-progress' : '.mix-feature');
        panel?.scrollIntoView({behavior:window.CermatMotion?.scrollBehavior || 'auto'});
      }
      if (target==='search') {
        if (isMath) toggleSearch();
        else app.querySelector(czechActions.search)?.click();
      }
      if (target==='home') window.scrollTo(0,0);
      return;
    }
    if (isMath) {
      go(target);
      return;
    }
    showLibrary();
    app.querySelector(czechActions[target])?.click();
  }

  addEventListener('message',event=>{
    if (event.source!==parent || event.origin!==location.origin) return;
    if (event.data?.type==='ODRAZ_ARCHIVE_NAV') navigate(event.data.target);
    if (event.data?.type==='CERMAT_SUBJECT_VISIBILITY' && event.data.active) {
      displayYear(preferredYear());
      layout = '';
      report();
    }
  });
  new MutationObserver(report).observe(app,{childList:true,attributes:true,attributeFilter:['class']});
  report();
})();
