const root=document.querySelector('.design-studio');
if(root){
 const {store,toast,track}=window.NR;
 const defaults={shape:'Almond',length:'Medium',colour:'Burgundy',finish:'Gloss'};
 const options={shape:['Almond','Oval','Square','Coffin','Stiletto','Round'],length:['Short','Medium','Long'],colour:['Burgundy','Rose','Nude','Pearl','Espresso','Cherry'],finish:['Gloss','Matte','Chrome','Cat Eye','Glitter','French Tip']};
 const colours={Burgundy:'#70233c',Rose:'#bd7a87',Nude:'#bd927c',Pearl:'#eee4dc',Espresso:'#442b29',Cherry:'#a4263b'};
 // Local layered study; future photo try-on should replace a renderer, not the selection contract.
 const paths={Almond:'M4 77 C4 -18 66 -18 66 77 L66 124 Q35 143 4 124 Z',Oval:'M4 55 C4 0 66 0 66 55 L66 124 Q35 143 4 124 Z',Square:'M4 15 Q35 10 66 15 L66 124 Q35 140 4 124 Z',Coffin:'M14 10 L56 10 L66 124 Q35 141 4 124 Z',Stiletto:'M35 0 Q55 38 66 124 Q35 145 4 124 Q15 38 35 0Z',Round:'M4 75 C4 15 66 15 66 75 L66 124 Q35 141 4 124 Z'};
 let state={...defaults};const query=new URLSearchParams(location.search);const saved=store.get('nr-custom-look',{});
 for(const key of Object.keys(options)){const v=query.get(key)||saved[key];if(options[key].includes(v))state[key]=v}
 function describe(){return `${state.colour} ${state.length.toLowerCase()} ${state.shape.toLowerCase()} nails / ${state.finish}`}
 const tipEdges = {
  Almond: 'M-5 23 Q35 46 75 23',
  Oval: 'M-5 20 Q35 40 75 20',
  Square: 'M-5 21 Q35 33 75 21',
  Coffin: 'M-5 20 Q35 34 75 20',
  Stiletto: 'M-5 27 Q35 57 75 27',
  Round: 'M-5 39 Q35 56 75 39'
 };
 function render(){
  const preview=root.querySelector('.custom-preview');
  preview.dataset.finish=state.finish;
  preview.style.setProperty('--nail',colours[state.colour]);
  const scale={Short:.8,Medium:1,Long:1.13}[state.length];
  const offset=124*(1-scale);
  root.querySelectorAll('.nail-length').forEach(nail=>{
   nail.setAttribute('transform',`translate(0 ${offset}) scale(1 ${scale})`);
   nail.querySelectorAll('.nail,.nail-light,.nail-clip').forEach(path=>path.setAttribute('d',paths[state.shape]));
   nail.querySelector('.french').setAttribute('d',tipEdges[state.shape]+' L75 -25 H-5 Z');
  });
  root.querySelectorAll('[data-choice]').forEach(group=>group.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.value===state[group.dataset.choice]))));root.querySelector('#style-name').textContent=describe();root.querySelector('#book-style').href='booking.html?style='+encodeURIComponent(describe());
 }
 root.querySelectorAll('[data-choice] button').forEach(button=>button.addEventListener('click',()=>{state[button.closest('[data-choice]').dataset.choice]=button.dataset.value;render();track('nail_design_selected',{design_id:'custom'})}));
 root.querySelectorAll('#reset-look,[data-look-reset]').forEach(button=>button.addEventListener('click',()=>{state={...defaults};store.set('nr-custom-look',null);render();toast('Your colour study has been reset.')}));
 root.querySelector('#save-look').addEventListener('click',()=>{const ok=store.set('nr-custom-look',state);toast(ok?'Look saved on this device.':'This browser cannot save looks. Share the link instead.');track('nail_look_saved',{design_id:'custom'})});
 root.querySelectorAll('#share-look,[data-look-share]').forEach(button=>button.addEventListener('click',async()=>{const url=new URL('index.html',location.href);Object.entries(state).forEach(([k,v])=>url.searchParams.set(k,v));url.hash='design-your-set';try{if(navigator.share)await navigator.share({title:'My Nail Revolution look',text:describe(),url:url.href});else{await navigator.clipboard.writeText(url.href);toast('Look link copied.')}}catch(error){if(error.name!=='AbortError')toast('Sharing is unavailable. Save this look on your device.')}}));
 const tabs=[...root.querySelectorAll('[data-editor-tab]')];
 function activate(tab){root.dataset.editorMode=tab.dataset.editorTab;tabs.forEach(button=>{button.setAttribute('aria-selected',String(button===tab));button.tabIndex=button===tab?0:-1})}
 tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>activate(tab));tab.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;activate(tabs[next]);tabs[next].focus()})});
 const focusObserver=new IntersectionObserver(([entry])=>document.body.classList.toggle('design-editing',entry.isIntersecting),{rootMargin:'-68px 0px -20px 0px',threshold:0});focusObserver.observe(root);
 window.addEventListener('pagehide',()=>{focusObserver.disconnect();document.body.classList.remove('design-editing')},{once:true});
 render();
}
