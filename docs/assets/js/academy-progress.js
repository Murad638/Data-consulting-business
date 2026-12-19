'use strict';
// Browser-local practice records only. Never used as hiring or payment evidence.
window.academyProgress = (() => {
  const key = 'prodelta-practice-v1';
  const empty = () => ({history:[], mistakes:[], solved:[], week:[]});
  let memory = empty();
  let temporary = false;
  function warn() {
    temporary = true;
    const message = document.getElementById('practice-storage');
    if (message) message.hidden = false;
  }
  function read() {
    if (!temporary) {
      try {
        const data = JSON.parse(localStorage.getItem(key));
        memory = data && Object.keys(empty()).every(k => Array.isArray(data[k])) ? data : empty();
      } catch { warn(); }
    }
    return memory;
  }
  function change(update) {
    const data = read();
    update(data);
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { warn(); }
  }
  function record(questions, mode, attempted, correct) {
    change(data => {
      const mistakes = new Set(data.mistakes);
      const scores = {};
      for (const q of questions) {
        const group = scores[q.topic] ||= {right:0, total:0};
        group.total++;
        if (correct(q)) {
          group.right++;
          mistakes.delete(q.id);
        } else if (attempted(q)) mistakes.add(q.id);
      }
      data.mistakes = [...mistakes];
      data.history.unshift({date:Date.now(), mode, scores});
      data.history.length = Math.min(data.history.length, 100);
    });
  }
  return {read, change, record};
})();
