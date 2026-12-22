'use strict';
(()=>{
  const nav=document.querySelector('.pd-ac-nav');
  if(!nav)return;
  const links=[...nav.querySelectorAll('[data-ac-go]')],select=document.querySelector('.ac-mobile-nav select');
  const sidebar=nav.closest('.pd-ac-sidebar'),layout=sidebar.closest('.pd-ac-layout'),content=layout.querySelector('.pd-ac-content');
  const media=matchMedia('(max-width:850px)'),pref='prodelta-academy-sidebar';
  const toggle=document.createElement('button'),close=document.createElement('button'),backdrop=document.createElement('button');
  sidebar.id='academy-sidebar';toggle.type=close.type=backdrop.type='button';
  toggle.className='pd-ac-sidebar-toggle';close.className='pd-ac-sidebar-close';backdrop.className='pd-ac-backdrop';
  toggle.setAttribute('aria-controls',sidebar.id);close.textContent='Close sidebar ←';backdrop.setAttribute('aria-label','Close Academy navigation');backdrop.tabIndex=-1;
  content.prepend(toggle);sidebar.prepend(close);layout.append(backdrop);
  let desktopOpen=true,open=true;
  try{desktopOpen=localStorage.getItem(pref)!=='closed'}catch{}
  function setOpen(value,remember=false,restoreFocus=false){
    open=value;sidebar.hidden=!open;layout.classList.toggle('is-sidebar-closed',!open);
    toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Close Academy sidebar ←':'Open Academy sidebar →';
    backdrop.hidden=!(open&&media.matches);
    if(remember&&!media.matches){desktopOpen=open;try{localStorage.setItem(pref,open?'open':'closed')}catch{}}
    if(restoreFocus)toggle.focus();
  }
  setOpen(!media.matches&&desktopOpen);
  toggle.onclick=()=>{setOpen(!open,true);if(open&&media.matches)close.focus()};
  close.onclick=()=>setOpen(false,true,true);
  backdrop.onclick=()=>setOpen(false,false,true);
  media.addEventListener('change',()=>setOpen(!media.matches&&desktopOpen));
  document.addEventListener('keydown',e=>{
    if(!open||!media.matches)return;
    if(e.key==='Escape'){setOpen(false,false,true);return}
    if(e.key==='Tab'){
      const items=[close,...links],first=items[0],last=items.at(-1);
      if(e.shiftKey&&(document.activeElement===first||!sidebar.contains(document.activeElement))){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&(document.activeElement===last||!sidebar.contains(document.activeElement))){e.preventDefault();first.focus()}
    }
  });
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
    if(a&&media.matches&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)setOpen(false,false);
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||typeof window.academyNavigate!=='function')return;
    e.preventDefault();navigate(a.dataset.acGo);
  });
  select?.addEventListener('change',()=>navigate(select.value));
  const archive=document.getElementById('legacy-dbt-progress');
  if(archive){try{
    const raw=localStorage.getItem('prodelta-dbt-v1'),saved=raw&&JSON.parse(raw);
    if(saved&&typeof saved==='object'){
      archive.hidden=false;
      for(const row of Array.isArray(saved.history)?saved.history:[]){
        const entry=document.createElement('li');entry.textContent=String(row.name||'Mock')+' · '+String(row.score)+' / 65';document.getElementById('legacy-dbt-history').append(entry);
      }
      document.getElementById('legacy-dbt-export').onclick=()=>{
        const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='prodelta-dbt-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      };
    }
  }catch{}}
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

