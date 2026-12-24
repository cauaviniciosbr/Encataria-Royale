"""Gera o sw.js (jogo sem internet). Rodar depois de qualquer mudança: python3 gerar_sw.py <pasta do jogo>"""
import os, sys, json, hashlib, re
D = sys.argv[1]
files = ['index.html', 'manifest.webmanifest']
for sub in ('css', 'js', 'img', 'fonts'):
    for r, _, ff in os.walk(os.path.join(D, sub)):
        files += [os.path.relpath(os.path.join(r, f), D) for f in ff if not f.endswith('.txt')]
files.sort()
page = open(os.path.join(D, 'index.html'), encoding='utf-8').read()
missing = [f for f in files if f.startswith(('js/', 'css/')) and f'"{f}"' not in page] + [f for f in re.findall(r'(?:src|href)="((?:js|css|img|fonts)/[^"]+)"', page) if f not in files]
assert not missing, f'index.html e pastas não batem: {missing}'
sha = hashlib.sha1()
for f in files: sha.update(open(os.path.join(D, f), 'rb').read())
open(os.path.join(D, 'sw.js'), 'w', encoding='utf-8').write('''// Gerado por ferramentas/gerar_sw.py: guarda os arquivos para o jogo abrir sem internet
const CACHE = "encantaria-%s";
const FILES = %s;
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
});
self.addEventListener("activate", e => {
  const old = ks => Promise.all(ks.filter(k => k != CACHE).map(k => caches.delete(k)));
  e.waitUntil(caches.keys().then(old).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method != "GET" || new URL(e.request.url).origin != location.origin) return;
  const keep = res => {
    if (res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  };
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  // imagens e fontes: primeiro o que está guardado; código e página: primeiro a rede, para receber atualizações
  if (/\\.(webp|png|woff2)$/.test(new URL(e.request.url).pathname)) e.respondWith(saved().then(r => r || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request).then(keep).catch(saved));
});
''' % (sha.hexdigest()[:10], json.dumps(['./'] + files, ensure_ascii=False)))
print(len(files), 'arquivos no cache')
