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
  // The retired reference route now opens Coding Labs directly.
  function retireReference(){
    if(/\/sql-lab(?:\.html)?$/.test(location.pathname)&&location.hash==='#reference'){
      history.replaceState(null,'',location.pathname+location.search);
    }
  }
  retireReference();
  window.addEventListener('hashchange',retireReference);
  // Academy is the active marketing destination even on its deeper routes.
  document.querySelector('.site-header .nav a[href$="/academy/academy.html"]')?.setAttribute('aria-current','page');
})();
