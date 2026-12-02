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
function refreshSaved(){document.querySelectorAll('[data-save-design]').forEach(button=>{const active=saved().includes(button.dataset.saveDesign);button.setAttribute('aria-pressed',String(active));button.textContent=active?'Saved':'Save'})}
refreshSaved();
document.querySelectorAll('[data-save-design]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.saveDesign;const values=new Set(saved());if(values.has(id))values.delete(id);else values.add(id);const ok=store.set('nr-saved-designs',[...values]);refreshSaved();toast(ok?'Your collection is updated on this device.':'Browser storage is unavailable. You can still book this look.');track('nail_look_saved',{design_id:id})}));
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  const section=button.closest('#collections');section.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  let count=0;section.querySelectorAll('.look-card').forEach(card=>{const show=button.dataset.filter==='All'||(button.dataset.filter==='Saved'?saved().includes(card.dataset.design):card.dataset.categories.split('|').includes(button.dataset.filter));card.hidden=!show;if(show)count++});section.querySelector('.empty-collection').hidden=count!==0;
}));
const dialog=document.querySelector('#look-dialog');
document.querySelectorAll('[data-preview]').forEach(button=>button.addEventListener('click',async()=>{
 try{const {designs}=await getData();const look=designs.find(d=>d.id===button.dataset.preview);if(!look)return;dialog.querySelector('#look-image').src='assets/'+look.large;dialog.querySelector('#look-image').alt=look.description;dialog.querySelector('#look-title').textContent=look.name;dialog.querySelector('#look-description').textContent=look.description;dialog.querySelector('#look-book').href='booking.html?style='+encodeURIComponent(look.name);dialog.showModal();track('nail_design_selected',{design_id:look.id})}catch{toast('The full image could not load. Please try again.')}}));
