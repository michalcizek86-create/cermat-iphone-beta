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
  let layout = '';

  function report() {
    const next = app.matches('.paperview') ? 'paper' : app.matches('.homev') ? 'library' : 'content';
    const mix = next==='library' && app.querySelector('.test-library > .mix-feature');
    const years = next==='library' && app.querySelector('.test-library > .exam-index');
    if (mix && years && mix.nextElementSibling===years) years.after(mix);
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
    if (target==='progress' || target==='search' || target==='home') {
      showLibrary();
      if (target==='progress') app.querySelector('#ov')?.scrollIntoView({behavior:window.CermatMotion?.scrollBehavior || 'auto'});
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
      layout = '';
      report();
    }
  });
  new MutationObserver(report).observe(app,{childList:true,attributes:true,attributeFilter:['class']});
  report();
})();
