'use strict';
(() => {
  const store = {get(key, fallback=null){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},set(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}};
  let timer;
  function toast(message){const el=document.querySelector('.toast');if(!el)return;el.textContent=message;clearTimeout(timer);timer=setTimeout(()=>el.textContent='',4500)}
  // Only allowlisted, non-personal event fields are available to future consented analytics.
  function track(event,properties={}){if(store.get('nr-consent')!=='analytics')return;const allowed=['service_id','design_id','course_id','source','medium','campaign'];const safe={event};for(const key of allowed)if(typeof properties[key]==='string')safe[key]=properties[key].slice(0,80);window.dataLayer=window.dataLayer||[];window.dataLayer.push(safe)}
  window.NR={store,toast,track};
  const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#main-nav');
  function closeMenu(){toggle?.setAttribute('aria-expanded','false');nav?.classList.remove('open')}
  toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){closeMenu();toggle.focus()}});
  document.querySelectorAll('dialog').forEach(dialog=>{dialog.querySelector('.dialog-close')?.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}})});
  const privacy=document.querySelector('#privacy-dialog');document.querySelectorAll('[data-privacy]').forEach(b=>b.addEventListener('click',()=>privacy?.showModal()));
  document.querySelectorAll('[data-consent]').forEach(b=>b.addEventListener('click',()=>{store.set('nr-consent',b.dataset.consent);privacy.close();toast('Privacy preference saved.')}));
  document.querySelectorAll('[data-track]').forEach(a=>a.addEventListener('click',()=>track(a.dataset.track)));
  document.querySelectorAll('a[href*="booking.html"]').forEach(a=>a.addEventListener('click',()=>track('book_appointment_click')));
  document.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));
  const current=location.pathname.split('/').pop()||'index.html';document.querySelectorAll('.mobile-nav a').forEach(a=>{if(a.getAttribute('href')===current)a.setAttribute('aria-current','page')});
  const query=new URLSearchParams(location.search),attribution={};for(const field of ['source','medium','campaign']){const value=query.get('utm_'+field);if(value)attribution[field]=value.slice(0,80)}
  if(Object.keys(attribution).length)try{sessionStorage.setItem('nr-attribution',JSON.stringify(attribution))}catch{}
  // Keep mobile navigation out of the keyboard's reduced viewport.
  const initialHeight=window.innerHeight;const viewport=window.visualViewport;
  const keyboard=()=>document.body.classList.toggle('keyboard-open',Boolean(viewport&&viewport.height<initialHeight*.72&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)));
  viewport?.addEventListener('resize',keyboard,{passive:true});document.addEventListener('focusout',()=>document.body.classList.remove('keyboard-open'));
  document.querySelectorAll('video').forEach(video=>video.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause()})));
})();

document.querySelectorAll('.reviews').forEach(section => {
  const rail = section.querySelector('.review-rail');
  if (!rail || rail.children.length < 2) return;

  const controls = section.querySelector('.review-controls');
  const previous = controls.querySelector('[data-review-prev]');
  const next = controls.querySelector('[data-review-next]');
  const counter = controls.querySelector('[data-review-count]');
  const cards = [...rail.children];
  let current = 0;

  function update() {
    current = Math.min(cards.length - 1, Math.round(rail.scrollLeft / rail.clientWidth));
    previous.disabled = current === 0;
    next.disabled = current === cards.length - 1;
    counter.textContent = `${current + 1} / ${cards.length}`;
  }

  function move(direction) {
    const destination = Math.max(0, Math.min(current + direction, cards.length - 1));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollTo({left: destination * rail.clientWidth, behavior: reduced ? 'instant' : 'smooth'});
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('scroll', update, {passive: true});
  controls.hidden = false;
  update();
});
