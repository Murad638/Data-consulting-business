'use strict';
(()=>{
  const nav=document.querySelector('.pd-ac-nav');
  if(!nav)return;
  const links=[...nav.querySelectorAll('[data-ac-go]')],select=document.querySelector('.ac-mobile-nav select');
  function activate(key){
    for(const a of links)a.setAttribute('aria-current',a.dataset.acGo===key?'page':'false');
    if(select)select.value=key;
  }
  function navigate(key){
    if(typeof window.academyNavigate==='function'){window.academyNavigate(key);return}
    const link=links.find(a=>a.dataset.acGo===key);
    if(link)location.assign(link.href);
  }
  nav.addEventListener('click',e=>{
    const a=e.target.closest('[data-ac-go]');
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||typeof window.academyNavigate!=='function')return;
    e.preventDefault();navigate(a.dataset.acGo);
  });
  select?.addEventListener('change',()=>navigate(select.value));
  // Existing deep links to the SQL reference remain usable. Editor drafts and worker stay mounted.
  const tabs=[...document.querySelectorAll('[data-lab-tab]')];
  if(tabs.length){
    const show=key=>{
      const reference=key==='reference';
      document.getElementById('pd-ac-reference').hidden=!reference;
      document.getElementById('pd-ac-challenges').hidden=reference;
      tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.labTab===key)));
    };
    tabs.forEach(b=>b.addEventListener('click',()=>{
      show(b.dataset.labTab);
      history.replaceState(null,'',location.pathname+location.search+(b.dataset.labTab==='reference'?'#reference':''));
    }));
    show(location.hash==='#reference'?'reference':'challenges');
    window.addEventListener('hashchange',()=>show(location.hash==='#reference'?'reference':'challenges'));
  }
  // Academy is the active marketing destination even on its deeper routes.
  document.querySelector('.site-header .nav a[href$="/academy/academy.html"]')?.setAttribute('aria-current','page');
})();
