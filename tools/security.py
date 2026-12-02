from pathlib import Path
import json,hashlib,base64,re
root=Path(__file__).resolve().parents[1]/'dist';hashes=set()
for p in root.glob('*.html'):
 for script in re.findall(r'<script>(.*?)</script>',p.read_text(),re.S):hashes.add("'sha256-"+base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()+"'")
headers=[{'key':'X-Content-Type-Options','value':'nosniff'},{'key':'Referrer-Policy','value':'strict-origin-when-cross-origin'},{'key':'X-Frame-Options','value':'DENY'},{'key':'Permissions-Policy','value':'camera=(), microphone=(), geolocation=()'},{'key':'Content-Security-Policy','value':"default-src 'self'; script-src 'self' "+' '.join(sorted(hashes))+"; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"}]
(root/'vercel.json').write_text(json.dumps({'headers':[{'source':'/(.*)','headers':headers},{'source':'/assets/(.*)','headers':[{'key':'Cache-Control','value':'public, max-age=86400, stale-while-revalidate=604800'}]}]},indent=2))
