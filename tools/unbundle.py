# Turns a self-unpacking design export (one big index.html) into a plain static site.
# Usage: python3 tools/unbundle.py exported.html .
import json, base64, gzip, re, sys, os
src, outdir = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
def block(t):
    a = s.find(f'<script type="{t}">'); a = s.find('>', a) + 1
    return s[a:s.find('</script>', a)]
man = json.loads(block('__bundler/manifest'))
tpl = json.loads(block('__bundler/template'))
ext = json.loads(block('__bundler/ext_resources'))
pages = json.loads(block('__bundler/page_order'))
assert not pages
EXT = {'font/woff2':'woff2','image/webp':'webp','application/javascript':'js','text/javascript':'js'}
os.makedirs(os.path.join(outdir,'assets'), exist_ok=True)
paths = {}
for uuid, e in man.items():
    b = base64.b64decode(e['data'])
    if e.get('compressed'): b = gzip.decompress(b)
    p = f"assets/{uuid}.{EXT[e['mime']]}"
    open(os.path.join(outdir,p),'wb').write(b)
    paths[uuid] = p
for uuid, p in paths.items():
    tpl = tpl.replace(uuid, p)
tpl = re.sub(r'\s+integrity="[^"]*"', '', tpl, flags=re.I)
tpl = re.sub(r'\s+crossorigin="[^"]*"', '', tpl, flags=re.I)
res = {e['id']: paths[e['uuid']] for e in ext if e['uuid'] in paths}
script = '<script>window.__resources = ' + json.dumps(res).replace('</','<\\/') + ';</script>'
m = re.search(r'<head[^>]*>', tpl, re.I)
tpl = tpl[:m.end()] + script + tpl[m.end():]
open(os.path.join(outdir,'index.html'),'w',encoding='utf-8').write(tpl)
print(len(paths), 'assets;', len(res), 'resources; html', len(tpl))
