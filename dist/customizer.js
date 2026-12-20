const root=document.querySelector('.design-studio');
if(root){
 const {store,toast,track}=window.NR;
 const defaults={shape:'Almond',length:'Medium',colour:'Burgundy',finish:'Gloss',art:'Solid',tone:'Medium'};
 const options={shape:['Almond','Oval','Square','Coffin','Stiletto','Round'],length:['Short','Medium','Long'],colour:['Burgundy','Rose','Nude','Pearl','Espresso','Cherry'],finish:['Gloss','Matte','Chrome','Cat Eye','Glitter','French Tip'],art:['Solid','Fine Line','Accent','Bridal'],tone:['Light','Medium','Deep']};
 const colours={Burgundy:'#70233c',Rose:'#bd7a87',Nude:'#bd927c',Pearl:'#eee4dc',Espresso:'#442b29',Cherry:'#a4263b'},tones={Light:'#dfb8a0',Medium:'#b78367',Deep:'#754b39'};
 // Local layered study; future photo try-on should replace a renderer, not the selection contract.
 const paths={Almond:'M4 77 C4 -18 66 -18 66 77 L66 124 Q35 143 4 124 Z',Oval:'M4 55 C4 0 66 0 66 55 L66 124 Q35 143 4 124 Z',Square:'M4 15 Q35 10 66 15 L66 124 Q35 140 4 124 Z',Coffin:'M14 10 L56 10 L66 124 Q35 141 4 124 Z',Stiletto:'M35 0 Q55 38 66 124 Q35 145 4 124 Q15 38 35 0Z',Round:'M4 75 C4 15 66 15 66 75 L66 124 Q35 141 4 124 Z'};
 let state={...defaults};const query=new URLSearchParams(location.search);const saved=store.get('nr-custom-look',{});
 for(const key of Object.keys(options)){const v=query.get(key)||saved[key];if(options[key].includes(v))state[key]=v}
 function describe(){return `${state.colour} ${state.length.toLowerCase()} ${state.shape.toLowerCase()} nails / ${state.finish} / ${state.art} art`}
 function render(){const preview=root.querySelector('.custom-preview');for(const key of ['shape','finish','length','art'])preview.dataset[key]=state[key];preview.style.setProperty('--nail',colours[state.colour]);preview.style.setProperty('--skin',tones[state.tone]);preview.style.background=tones[state.tone]+'60';
  root.querySelectorAll('.french').forEach(p=>p.setAttribute('d',state.shape==='Coffin'?'M14 10 L56 10 L59 35 Q35 48 11 35Z':state.shape==='Square'?'M4 15 Q35 10 66 15 L66 33 Q35 48 4 33Z':state.shape==='Stiletto'?'M35 0 Q44 17 50 40 Q35 52 20 40 Q26 17 35 0Z':'M13 35 Q35 -2 57 35 Q35 53 13 35Z'));
  const shift={Short:25,Medium:0,Long:-18}[state.length];root.querySelectorAll('.nail,.nail-light,.nail-clip,.french,.line-art,.accent-art').forEach(p=>{if(p.classList.contains('nail')||p.classList.contains('nail-light')||p.classList.contains('nail-clip'))p.setAttribute('d',paths[state.shape]);if(!p.classList.contains('nail-clip'))p.setAttribute('transform',`translate(0 ${shift}) scale(1 ${state.length==='Short'?.8:state.length==='Long'?1.13:1})`)});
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
