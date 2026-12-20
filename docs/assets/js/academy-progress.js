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
  function activity(data) {
    const now = new Date();
    const day = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()) / 86400000;
    data.days = [...new Set([...(data.days||[]),day])];
  }
  function record(questions, mode, attempted, correct, course) {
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
      if (questions.some(attempted)) activity(data);
      const passed = questions.filter(correct);
      data.mastered = [...new Set([...(data.mastered||[]), ...passed.map(q=>q.id)])];
      if (course && questions.length === course.questions.length) {
        data.results ||= {};
        data.results[course.id] = {right:passed.length,total:questions.length,revision:2};
        if(course.topic==='sql' && course.difficulty==='advanced' && passed.length>=questions.length*0.8 && questions.every(attempted)) data.expert=true;
      }
      data.history.unshift({date:Date.now(), mode, scores, course:course?.id});
      data.history.length = Math.min(data.history.length, 100);
    });
  }
  return {read, change, record, activity};
})();
