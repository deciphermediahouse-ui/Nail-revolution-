// Import only when genuine, consented before/after pairs are supplied.
// Usage: <nail-comparison before="..." after="..." description="...">.
export class NailComparison extends HTMLElement {
 connectedCallback(){
  if(this.shadowRoot)return;const before=this.getAttribute('before'),after=this.getAttribute('after');if(!before||!after)return;
  const safe=value=>{try{const url=new URL(value,location.href);return ['http:','https:'].includes(url.protocol)&&url.origin===location.origin?url.href:null}catch{return null}};
  const first=safe(before),second=safe(after);if(!first||!second)return;
  const root=this.attachShadow({mode:'open'});root.innerHTML='<style>:host{display:block}.comparison{position:relative;aspect-ratio:4/3;overflow:hidden}img{width:100%;height:100%;object-fit:cover}.after{position:absolute;inset:0;clip-path:inset(0 50% 0 0)}label{display:block;font:13px sans-serif;margin-top:14px}input{display:block;width:100%;min-height:44px;accent-color:#551c31}</style><div class="comparison"><img class="before"><img class="after"></div><label>Reveal the transformation<input type="range" min="0" max="100" value="50"></label>';
  const description=this.getAttribute('description')||'Nail transformation';root.querySelector('.before').src=first;root.querySelector('.before').alt='Before: '+description;root.querySelector('.after').src=second;root.querySelector('.after').alt='After: '+description;root.querySelector('input').addEventListener('input',event=>root.querySelector('.after').style.clipPath=`inset(0 ${100-Number(event.target.value)}% 0 0)`);
 }
}
customElements.define('nail-comparison',NailComparison);
