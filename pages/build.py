from pathlib import Path
import json, shutil, os, re
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get("PAGES_OUTPUT",ROOT/"_pages"))
BASE="/rune/"
shutil.copytree(ROOT/"site",OUT,dirs_exist_ok=True)
shutil.copytree(ROOT/"data",OUT/"data",dirs_exist_ok=True)
shutil.copy2(ROOT/"pages/archive.js",OUT/"archive.js")
(OUT/".nojekyll").touch()
(OUT/"snapshot-index.json").write_text(json.dumps([p.stem for p in (OUT/"data").glob("*.json") if len(p.stem)==64]))
main=next((OUT/"assets").glob("index*.js"))
code=main.read_text(encoding="utf-8")
code='const {location,history}=window.etchyArchive;\n'+code
code=code.replace('e.jsx(EG,{})','e.jsx("span",{className:"button small",children:"Read-only archive"})')
code=code.replace('wallet-standard:register-wallet','archive-disabled:register-wallet').replace('wallet-standard:app-ready','archive-disabled:app-ready')
code=code.replace('Tz=function(t){return"/"+t}', 'Tz=function(t){return"/rune/"+t}')
code=code.replace('"/brand/etchy-stone-', '"/rune/brand/etchy-stone-').replace('"/assets/mine-worker-', '"/rune/assets/mine-worker-')
manifest=OUT/"manifest.webmanifest"
m=json.loads(manifest.read_bytes())
for key in ("scope","start_url","id"):m[key]=BASE
for item in m.get("icons",[]):item["src"]=BASE+item["src"].lstrip("/")
for item in m.get("shortcuts",[]):item["url"]=BASE+item["url"].lstrip("/")
manifest.write_text(json.dumps(m),encoding="utf-8")
code=code.replace('src:"/brand/runebell.png"', 'src:location.origin+"/rune/brand/runebell.png"')
main.write_text(code,encoding="utf-8")
for p in (OUT/"fonts").glob("*.css"):
    p.write_text(p.read_text(encoding="utf-8").replace("/fonts/",BASE+"fonts/"),encoding="utf-8")
index=OUT/"index.html"
html=index.read_text(encoding="utf-8").replace('href="/','href="'+BASE).replace('src="/','src="'+BASE)
html=html.replace('Local archive - read only','Unofficial archive · read only').replace('Local archive','Unofficial archive')
html=html.replace('<head>','<head>\n    <meta name="archive-base" content="'+BASE+'">\n    <meta http-equiv="Content-Security-Policy" content="connect-src &#39;self&#39;; form-action &#39;none&#39;; object-src &#39;none&#39;">\n    <script src="'+BASE+'archive.js"></script>')
index.write_text(html,encoding="utf-8")
(OUT/"404.html").write_text(html,encoding="utf-8")
routes=set(urlsplit(r).path for r in json.loads((ROOT/'routes.json').read_bytes())['pages'])
routes.update(json.loads((ROOT/'dynamic-samples.json').read_bytes()))
coins=json.loads((ROOT/'data/coins.json').read_bytes())
for c in coins:
    routes.update('/'+prefix+'/'+c['mint'] for prefix in ('rune','verify','coin'))
for r in routes:
    if r=='/' or (os.name=='nt' and ':' in r):continue
    page=OUT/r.strip('/')/'index.html'
    page.parent.mkdir(exist_ok=True,parents=True)
    page.write_text(html,encoding='utf-8')
print('Static entries:',len(routes),'Coins:',len(coins))
