/* Keep the original light layout by default; persist an explicit visitor choice. */
(function(){
  'use strict';
  const root=document.documentElement,key='prodelta-theme';
  let selected='light';
  try{if(localStorage.getItem(key)==='dark')selected='dark';}catch(e){}
  root.dataset.theme=selected;
  function apply(theme){
    const dark=theme==='dark';
    root.dataset.theme=theme;
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content',theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#101413':'#f5f7fa');
    const button=document.querySelector('.theme-switch');
    if(button){
      const label=dark?'Switch to light theme':'Switch to dark theme';
      button.setAttribute('aria-label',label);button.title=label;
      button.setAttribute('aria-pressed',String(dark));button.hidden=false;
    }
  }
  document.addEventListener('DOMContentLoaded',()=>{
    apply(root.dataset.theme);
    document.querySelector('.theme-switch')?.addEventListener('click',()=>{
      const next=root.dataset.theme==='dark'?'light':'dark';
      apply(next);
      try{localStorage.setItem(key,next);}catch(e){}
    });
  });
  window.addEventListener('storage',event=>{if(event.key===key)apply(event.newValue==='dark'?'dark':'light');});
})();

// Supply the same icons to pages still using the original SVG-only header.
(function () {
  const icon = document.querySelector('link[rel="icon"][href$="assets/images/favicon.svg"]');
  if (!icon || document.querySelector('link[rel="apple-touch-icon"]')) return;
  const root = new URL('../../', icon.href);
  for (const [rel, size, file] of [
    ['apple-touch-icon', 180, 'apple-touch-icon.png'],
    ['icon', 192, 'favicon-192.png'],
    ['icon', 32, 'favicon-32.png']
  ]) {
    const link = document.createElement('link');
    link.rel = rel;
    link.type = 'image/png';
    link.sizes = size + 'x' + size;
    link.href = new URL(file, root).href;
    icon.before(link);
  }
  icon.sizes = 'any';
  icon.href = new URL('assets/images/favicon.svg?v=4', root).href;
})();
