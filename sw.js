// Deixa o jogo abrir sem internet. Com internet, busca sempre a versão mais nova.
const COFRE = 'nitro-mundi', ARQUIVOS = [
  './', 'app.webmanifest', 'css/estilo.css', 'js/arvores.js', 'js/carroceria.js', 'js/carros.js',
  'js/conta.js', 'js/corrida.js', 'js/fases.js', 'js/graficos.js', 'js/jogo.js', 'js/largada.js', 'js/mecanicas.js', 'js/modelos.js', 'js/mundos.js',
  'js/piloto.js', 'js/pistas.js', 'js/som.js', 'js/trilha.js', 'js/util.js', 'libs/three.min.js', 'libs/fontes.css', 'libs/saira-500.woff2',
  'libs/saira-600.woff2', 'libs/saira-700.woff2', 'libs/saira-800.woff2', 'img/apocalipse.jpg', 'img/c-besouro.jpg', 'img/c-dragao.jpg',
  'img/c-falcone.jpg', 'img/c-foguete.jpg', 'img/c-fornalha.jpg', 'img/c-garanhao.jpg', 'img/c-imperador.jpg', 'img/c-kaminari.jpg',
  'img/c-nove.jpg', 'img/c-orion.jpg', 'img/c-prisma.jpg', 'img/c-prototipo.jpg', 'img/c-toro.jpg', 'img/c-tubarao.jpg',
  'img/c-vendaval.jpg', 'img/canion.jpg', 'img/doce.jpg', 'img/gelo.jpg', 'img/icone-180.png', 'img/icone-192.png',
  'img/icone-512.png', 'img/neon.jpg', 'img/praia.jpg',
  'img/trem.jpg', 'img/floresta.jpg', 'img/vulcao.jpg', 'img/carnaval.jpg', 'img/orbital.jpg', 'img/geleira.jpg', 'img/submerso.jpg', 'img/fabrica.jpg', 'img/ilhas.jpg',
  'img/p-asas.jpg', 'img/p-astronauta.jpg', 'img/p-aviador.jpg', 'img/p-bone.jpg', 'img/p-cachecol.jpg', 'img/p-camuflado.jpg', 'img/p-capa.jpg', 'img/p-coroa.jpg', 'img/p-corrente.jpg', 'img/p-couro.jpg', 'img/p-cowboy.jpg', 'img/p-dragao.jpg', 'img/p-escuros.jpg', 'img/p-esqueleto.jpg', 'img/p-gorro.jpg', 'img/p-jato.jpg', 'img/p-moletom.jpg', 'img/p-neon.jpg', 'img/p-samurai.jpg', 'img/p-smoking.jpg', 'img/p-tubarao.jpg', 'img/p-visor.jpg',
];
// Fotos pesadas e músicas: guardadas depois, uma a uma, sem atrasar a abertura. Nunca mudam; foto nova pede nome novo.
const FOTOS = [...['apocalipse', 'canion', 'doce', 'garagem', 'gelo', 'neon', 'praia', 'trem', 'floresta', 'vulcao', 'carnaval', 'orbital', 'geleira', 'submerso', 'fabrica', 'ilhas'].map(n => `img/ceu/${n}.jpg`), ...['areia', 'asfalto', 'casca', 'concreto', 'grama', 'neve', 'rocha', 'terra', 'pedra', 'folhas', 'madeira', 'metal'].flatMap(n => [`img/tex/${n}-cor.jpg`, `img/tex/${n}-nor.jpg`]),
  ...['praia', 'canion', 'doce', 'gelo', 'apocalipse', 'neon', 'trem', 'floresta', 'vulcao', 'carnaval', 'orbital', 'geleira', 'submerso', 'fabrica', 'ilhas'].map(n => `som/${n}.mp3`)];
const guardarFotos = async () => { const c = await caches.open(COFRE); for (const f of FOTOS) try { if (!await c.match(f)) await c.add(f); } catch {} };
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(COFRE).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'no-cache' }))))); });
addEventListener('activate', e => e.waitUntil(clients.claim().then(() => { guardarFotos(); })));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  const chave = r.mode === 'navigate' ? new URL('./', location).href : r;
  e.respondWith(caches.open(COFRE).then(async c => {
    if (/\/(img\/(ceu|tex)|som)\//.test(u.pathname)) { const g = await c.match(chave); if (g) return g; }
    try { const n = await fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }); if (n.ok) await c.put(chave, n.clone()); return n; } catch (erro) { const g = await c.match(chave); if (g) return g; throw erro; }
  }));
});
