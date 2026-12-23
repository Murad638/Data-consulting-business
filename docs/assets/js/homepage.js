/* A full-width signal field: slow continuous movement, gentle mouse response.
   Respect reduced motion, stop off-screen and avoid reliance on external libraries. */
(function(){
  const hero=document.querySelector('.pd-hero-v2'),canvas=document.getElementById('wavefield');
  if(!hero||!canvas)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let ctx=null;try{ctx=canvas.getContext('2d')}catch(e){}
  let W=1,H=1,dpr=1,frame=0,last=0,clock=0,visible=true;
  const cursor={x:.65,y:.55,tx:.65,ty:.55,active:false};
  const tau=Math.PI*2;
  function point(t,j,phase){
    const mobile=W<760;
    // Keep the band spread open at both edges so it flows through the whole hero.
    const spread=.88+.12*Math.cos(t*2.7+phase*.14);
    const x=(-.10+t*1.20)*W;
    const base=H*(mobile?.67:.56)+H*.12*Math.sin(t*5.7+phase*.33);
    const amp=H*(mobile?.075:.11);
    const y=base+amp*Math.sin(t*8.6+phase*.42+j*1.7)+j*H*(mobile?.30:.34)*spread;
    const dx=x-cursor.x*W,dy=y-cursor.y*H,dist=Math.hypot(dx,dy),radius=Math.min(W*.25,210);
    const influence=cursor.active?Math.max(0,1-dist/radius):0;
    const strength=influence*influence*24;
    return [x+dx/(dist+1)*strength+(cursor.x-.65)*W*.025,y+dy/(dist+1)*strength+(cursor.y-.55)*H*.065];
  }
  function draw(){
    if(!ctx)return;
    const dark=document.documentElement.dataset.theme==='dark',mobile=W<760,N=mobile?26:44,K=72;
    ctx.clearRect(0,0,W,H);
    const gradient=ctx.createLinearGradient(0,H*.8,W,H*.2);
    gradient.addColorStop(0,dark?'rgba(75,190,154,.40)':'rgba(8,127,120,.34)');
    gradient.addColorStop(.38,dark?'rgba(59,187,154,.46)':'rgba(8,127,120,.40)');
    gradient.addColorStop(.72,dark?'rgba(100,223,179,.80)':'rgba(22,138,112,.66)');
    gradient.addColorStop(1,dark?'rgba(100,223,179,.67)':'rgba(89,167,150,.59)');
    for(let i=0;i<N;i++){
      const j=(i/(N-1)-.5)*2;ctx.beginPath();
      for(let k=0;k<=K;k++){const a=point(k/K,j,clock);k?ctx.lineTo(...a):ctx.moveTo(...a)}
      ctx.lineWidth=i%8===0?1.55:.75;ctx.strokeStyle=gradient;ctx.globalAlpha=i%8===0?.85:.45;ctx.stroke()
    }
    ctx.strokeStyle=dark?'#64dfb3':'#168a70';ctx.lineWidth=.6;
    for(let k=5;k<K;k+=6){ctx.globalAlpha=.05+.13*(k/K);ctx.beginPath();for(let i=0;i<N;i++){const a=point(k/K,(i/(N-1)-.5)*2,clock);i?ctx.lineTo(...a):ctx.moveTo(...a)}ctx.stroke()}
    for(let i=0;i<(mobile?27:58);i++){
      const t=((i*.137-clock*(.083+(i%7)*.004))%1+1)%1,j=(((i*17)%N)/(N-1)-.5)*2,a=point(t,j,clock),size=i%5===0?2.3:1.25;
      ctx.globalAlpha=(.40+.60*Math.sin(t*Math.PI))*(.50+.32*t);
      ctx.fillStyle=dark?'#b8ffe0':'#087f78';ctx.shadowColor=dark?'#43efaa':'#24a98c';ctx.shadowBlur=i%5===0?10:4;
      ctx.beginPath();ctx.arc(a[0],a[1],size,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;
  }
  function resize(){if(!ctx)return;const rect=canvas.getBoundingClientRect();W=Math.max(1,rect.width);H=Math.max(1,rect.height);dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  function tick(now){frame=0;if(!visible||motion.matches||document.hidden)return;if(!last)last=now;const delta=Math.min(60,now-last);if(delta>=16){clock+=delta*.00048;last=now;cursor.x+=(cursor.tx-cursor.x)*.055;cursor.y+=(cursor.ty-cursor.y)*.055;draw();}frame=requestAnimationFrame(tick)}
  function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;hero.classList.toggle('signal-paused',motion.matches||!visible||document.hidden);if(ctx&&visible&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(tick);else draw()}
  hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||motion.matches)return;const r=hero.getBoundingClientRect();cursor.tx=(e.clientX-r.left)/r.width;cursor.ty=(e.clientY-r.top)/r.height;cursor.active=true;hero.style.setProperty('--pointer-x',cursor.tx*100+'%');hero.style.setProperty('--pointer-y',cursor.ty*100+'%')},{passive:true});
  hero.addEventListener('pointerleave',()=>{cursor.active=false;cursor.tx=.65;cursor.ty=.55;hero.style.setProperty('--pointer-x','65%');hero.style.setProperty('--pointer-y','55%')});
  if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(hero);else window.addEventListener('resize',resize);
  if(typeof IntersectionObserver==='function')new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()}).observe(hero);
  if(typeof MutationObserver==='function')new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  if(motion.addEventListener)motion.addEventListener('change',sync);else motion.addListener?.(sync);
  document.addEventListener('visibilitychange',sync);hero.dataset.background='streams';resize();sync();
})();

/* Preview the nine existing dashboards in-place without interrupting the equal Explore cards. */
(function(){const dialog=document.getElementById('dashboard-dialog'),open=document.querySelector('.demo-open'),close=document.querySelector('.demo-close');if(!dialog||!open||!close)return;open.addEventListener('click',()=>{if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');});close.addEventListener('click',()=>{if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open')});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});})();

/* Preserve direct links to former homepage sections, opening collapsed details when required. */
(function(){
  function openFragment(){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch(e){return;}if(!id)return;const target=document.getElementById(id);if(!target)return;const detail=target.closest('details');if(detail&&!detail.open){detail.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}}
  document.addEventListener('DOMContentLoaded',openFragment);window.addEventListener('hashchange',openFragment);
})();
