const {store,toast,track}=window.NR;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const campaign=document.querySelector('#campaign-video');
if(campaign&&!reduced.matches&&!navigator.connection?.saveData){
  const desktop=matchMedia('(min-width:701px)');let source='';
  function start(){const next=desktop.matches?'assets/hero-desktop-fast.mp4':'assets/hero-mobile-optimized.mp4';if(next===source)return;source=next;campaign.src=next;campaign.muted=true;campaign.play().catch(()=>{})}
  campaign.addEventListener('playing',()=>campaign.closest('section').classList.add('video-ready'));
  campaign.addEventListener('error',()=>campaign.closest('section').classList.remove('video-ready'));
  const observer=new IntersectionObserver(([entry])=>{if(!source)return;if(entry.isIntersecting)campaign.play().catch(()=>{});else campaign.pause()},{threshold:.1});observer.observe(campaign);
  desktop.addEventListener('change',start);const schedule=()=>{if('requestIdleCallback'in window)requestIdleCallback(start,{timeout:1200});else setTimeout(start,150)};
  if(document.readyState==='complete')schedule();else window.addEventListener('load',schedule,{once:true});
  window.addEventListener('pagehide',()=>{observer.disconnect();desktop.removeEventListener('change',start);campaign.pause()},{once:true});
}
let data;
async function getData(){if(!data)data=await fetch('data.json').then(r=>{if(!r.ok)throw Error();return r.json()});return data}
function saved(){return store.get('nr-saved-designs',[])}
function refreshSaved(){document.querySelectorAll('[data-save-design]').forEach(button=>{const active=saved().includes(button.dataset.saveDesign);button.setAttribute('aria-pressed',String(active));button.querySelector('.save-label').textContent=active?'Saved':'Save'})}
refreshSaved();
document.querySelectorAll('[data-save-design]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.saveDesign;const values=new Set(saved());if(values.has(id))values.delete(id);else values.add(id);const ok=store.set('nr-saved-designs',[...values]);refreshSaved();toast(ok?'Your collection is updated on this device.':'Browser storage is unavailable. You can still book this look.');track('nail_look_saved',{design_id:id})}));
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  const section=button.closest('#collections');section.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  let count=0;section.querySelectorAll('.look-card').forEach(card=>{const show=button.dataset.filter==='All'||(button.dataset.filter==='Saved'?saved().includes(card.dataset.design):card.dataset.categories.split('|').includes(button.dataset.filter));card.hidden=!show;if(show)count++});section.querySelector('.empty-collection').hidden=count!==0;section.querySelector('.collection-rail').scrollLeft=0;section.dispatchEvent(new Event('collection-update'));
}));
const dialog=document.querySelector('#look-dialog');
document.querySelectorAll('[data-preview]').forEach(button=>button.addEventListener('click',async()=>{
 try{const {designs}=await getData();const look=designs.find(d=>d.id===button.dataset.preview);if(!look)return;dialog.querySelector('#look-image').src='assets/'+look.large;dialog.querySelector('#look-image').alt=look.description;dialog.querySelector('#look-title').textContent=look.name;dialog.querySelector('#look-description').textContent=look.description;dialog.querySelector('#look-book').href='booking.html?style='+encodeURIComponent(look.name);dialog.showModal();track('nail_design_selected',{design_id:look.id})}catch{toast('The full image could not load. Please try again.')}}));

// Explicit carousel navigation complements touch swiping and keyboard controls.
document.querySelectorAll('#collections').forEach(section=>{
 const rail=section.querySelector('.collection-rail'),previous=section.querySelector('[data-collection-prev]'),next=section.querySelector('[data-collection-next]'),counter=section.querySelector('.collection-count');
 function update(){const cards=[...rail.querySelectorAll('.look-card:not([hidden])')];const mobile=matchMedia('(max-width:800px)').matches;const current=cards.length?Math.max(0,cards.reduce((best,card,i)=>Math.abs(card.offsetLeft-rail.offsetLeft-rail.scrollLeft)<Math.abs(cards[best].offsetLeft-rail.offsetLeft-rail.scrollLeft)?i:best,0)):0;counter.textContent=mobile?(cards.length?`${String(current+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}`:'No saved looks'):`${cards.length} studio ${cards.length===1?'look':'looks'}`;previous.disabled=rail.scrollLeft<=2;next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;}
 const move=direction=>rail.scrollBy({left:direction*(rail.clientWidth+16),behavior:reduced.matches?'instant':'smooth'});
 previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));rail.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update,{passive:true});section.addEventListener('collection-update',update);update();
});
