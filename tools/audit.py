from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json,re,gzip
root=Path(__file__).resolve().parents[1];out=root/'dist';errors=[];report=[]
class Page(HTMLParser):
 def __init__(self):super().__init__();self.h1=0;self.ids=[];self.refs=[];self.meta={};self.images=[];self.labels=0;self.title=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='h1':self.h1+=1
  if tag=='title':self.title=True
  if a.get('id'):self.ids.append(a['id'])
  if tag=='meta':self.meta[a.get('name','')]=a.get('content','')
  if tag in ['a','link','img','script','source','video']:
   url=a.get('href') or a.get('src')
   if url:self.refs.append(url)
  if tag=='img':self.images.append(a)
for f in out.glob('*.html'):
 s=f.read_text();p=Page();p.feed(s)
 if p.h1!=1:errors.append((f.name,'h1 count',p.h1))
 if not p.title or not p.meta.get('description'):errors.append((f.name,'missing metadata'))
 if len(p.ids)!=len(set(p.ids)):errors.append((f.name,'duplicate IDs'))
 for img in p.images:
  if 'alt' not in img or not img.get('width') or not img.get('height'):errors.append((f.name,'image semantics'))
 for url in p.refs:
  v=urlsplit(url)
  if v.scheme or v.netloc:continue
  target=(out/unquote(v.path)) if v.path else f
  if not target.exists():errors.append((f.name,'missing file',url))
  elif v.fragment and target.suffix=='.html':
   pp=Page();pp.feed(target.read_text())
   if v.fragment not in pp.ids:errors.append((f.name,'missing anchor',url))
 report.append({'page':f.name,'bytes':f.stat().st_size,'gzipBytes':len(gzip.compress(s.encode())),'headings':p.h1,'images':len(p.images)})
public=''.join(p.read_text() for p in out.glob('*.html'))
for text in ['Private redesign preview','Certificate design preview','Placeholder','dummy','₹1,499']:
 if text in public:errors.append(('public copy',text))
result={'pages':len(report),'errors':errors,'routes':report,'assets':{'desktopVideo':(out/'assets/hero-desktop-fast.mp4').stat().st_size,'mobileVideo':(out/'assets/hero-mobile-optimized.mp4').stat().st_size},'javascriptGzipBytes':{p.name:len(gzip.compress(p.read_bytes())) for p in out.glob('*.js')}}
(root/'review').mkdir(exist_ok=True);(root/'review/static-audit.json').write_text(json.dumps(result,indent=2));print(json.dumps({'pages':len(report),'errors':errors,'javascriptGzipBytes':result['javascriptGzipBytes']},indent=2));raise SystemExit(bool(errors))
