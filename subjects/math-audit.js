/* Verified archive revisions apply to new attempts. The original bank remains available to saved topic sessions. */
(() => {
  const baseline = new Map();

  function integrate(tests) {
    const practice = [];
    for (const test of tests) {
      if (test.officialSource) baseline.set(test.id,test);
      else practice.push(test);
    }
    const official = Object.values(CERMAT_AUDITED_MATH).map(({edits,...term})=>{
      const originals = baseline.get(term.id)?.questions || [];
      const questions = [];
      for (let n=1;n<=term.officialTaskCount;n++) {
        questions.push(...(edits[n] || originals.filter(q=>q.no.split('.')[0]===String(n))));
      }
      return {...term,questions,shuffle:false,auditVersion:'2026-11-30'};
    });
    return [...practice,...official];
  }

  function legacyQuestion(examId,questionId) {
    return baseline.get(examId)?.questions.find(question=>question.id===questionId);
  }

  window.CermatMathAudit = {integrate,legacyQuestion};
})();
