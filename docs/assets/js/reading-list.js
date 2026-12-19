'use strict';
(() => {
  const search = document.querySelector('#search-stories');
  const topics = document.querySelector('#topics');
  const articles = [...document.querySelectorAll('.insights-list article')];
  let category = '';
  function filter() {
    const term = search.value.trim().toLowerCase();
    let matches = 0;
    for (const article of articles) {
      article.hidden = Boolean(category && article.dataset.category !== category)
        || !article.textContent.toLowerCase().includes(term);
      if (!article.hidden) matches++;
    }
    document.querySelector('#empty-list').hidden = matches > 0;
  }
  for (const button of topics.children) {
    button.onclick = () => {
      category = button.dataset.topic;
      for (const item of topics.children) item.setAttribute('aria-pressed', item === button);
      filter();
    };
  }
  search.oninput = filter;
  search.hidden = topics.hidden = false;
  filter();
})();
