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
  let layout = '';
  let yearGrid;
  const watchYears = new MutationObserver(prepareYears);

  function preferredYear() {
    try { return sessionStorage.getItem(yearPreference); } catch { return null; }
  }

  function displayYear(years, selected) {
    for (const year of years) {
      year.hidden = year.dataset.year !== selected;
      year.open = !year.hidden;
    }
  }

  function termOrder(term) {
    const name = term.querySelector('h5').textContent.toLowerCase();
    if (name.includes('řádn')) return 0;
    if (name.includes('náhradn')) return 1;
    return 2;
  }

  function prepareYears() {
    const years = [...yearGrid.querySelectorAll('.year-card[data-year]')];
    const heading = yearGrid.previousElementSibling;
    heading.hidden = years.length === 0;
    if (!years.length) return;

    const select = document.createElement('select');
    select.id = 'archive-exam-year';
    for (const year of years) {
      const { year: value } = year.dataset;
      select.add(new Option(value,value));
      const terms = year.querySelector('.year-terms');
      const order = [...terms.querySelectorAll('.year-term')];
      order.sort((a,b)=>termOrder(a)-termOrder(b));
      for (const term of order) {
        const score = term.querySelector('.term-score');
        score.hidden = score.querySelector('strong').textContent.trim()==='—';
        term.querySelector('.term-main').append(score);
        terms.append(term);
      }
    }
    const saved = preferredYear();
    if (years.some(year=>year.dataset.year===saved)) select.value = saved;
    displayYear(years,select.value);
    select.addEventListener('change',()=>{
      try { sessionStorage.setItem(yearPreference,select.value); } catch {}
      displayYear(years,select.value);
    });

    const label = document.createElement('label');
    label.id = 'official-exams-title';
    label.htmlFor = select.id;
    label.textContent = 'Rok testu';
    heading.replaceChildren(label,select);
  }

  function prepareLibrary(next) {
    const grid = next==='library' ? app.querySelector('.exam-index > .year-grid') : null;
    if (grid===yearGrid) return;
    watchYears.disconnect();
    yearGrid = grid;
    if (!grid) return;
    const index = grid.parentElement;
    const mix = index.previousElementSibling;
    if (mix?.matches('.mix-feature')) index.after(mix);
    prepareYears();
    watchYears.observe(grid,{childList:true});
  }

  function report() {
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
      const back = app.querySelector(czechActions.home) ||
        [...app.querySelectorAll('button')].find(button=>button.textContent.trim()==='Zpět na testy');
      back?.click();
    }
  }

  function navigate(target) {
    if (app.matches('.paperview')) return;
    if (['progress','mix','search','home'].includes(target)) {
      showLibrary();
      root.dataset.archivePanel = target;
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
    if (!['history','topics','settings'].includes(target)) return;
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
      const select = yearGrid?.previousElementSibling.querySelector('select');
      const saved = preferredYear();
      if (select && saved && [...select.options].some(option=>option.value===saved)) {
        select.value = saved;
        displayYear(yearGrid.querySelectorAll('.year-card'),saved);
      }
      layout = '';
      report();
    }
  });
  new MutationObserver(report).observe(app,{childList:true,attributes:true,attributeFilter:['class']});
  report();
})();
