// Funções de apoio usadas por carros, pistas e corrida.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;

function sorteador(seed) { // números aleatórios repetíveis
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function ruido(x, y) { // ruído suave de 0 a 1
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v);
}

// Junta várias formas em uma só, com cor por vértice.
// parte: [geometria, cor, [x,y,z], [rx,ry,rz], [sx,sy,sz]]
function juntar(partes) {
  const pos = [], nor = [], cor = [], c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (const [g0, hex, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]] of partes) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    q.setFromEuler(new THREE.Euler(...r));
    m.compose(new THREE.Vector3(...p), q, new THREE.Vector3(...s));
    g.applyMatrix4(m); c.set(hex);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) cor.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return g;
}

// Normais suaves, mantendo vivos os vincos mais fechados que `graus`.
function suavizar(g, graus = 38) {
  const p = g.attributes.position, n = p.count, lim = Math.cos(graus * Math.PI / 180), faces = [], mapa = new Map();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), chaves = [];
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a);
    const f = new THREE.Vector3().crossVectors(b, c); f.u = f.clone().normalize(); faces.push(f);
    for (let k = 0; k < 3; k++) {
      const h = [p.getX(i + k), p.getY(i + k), p.getZ(i + k)].map(v => Math.round(v * 2000)).join();
      chaves.push(h); mapa.has(h) ? mapa.get(h).push(f) : mapa.set(h, [f]);
    }
  }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const f = faces[i / 3 | 0]; a.set(0, 0, 0);
    for (const o of mapa.get(chaves[i])) if (o.u.dot(f.u) > lim) a.add(o);
    a.normalize().toArray(out, i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  return g;
}

function telaTextura(w, h, pintar, repetir) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
let _brilho;
const texBrilho = () => _brilho ||= telaTextura(64, 64, (x) => {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
});

// Descarta geometrias e materiais de uma cena que não será mais usada.
function descartar(raiz) {
  raiz.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose();
    for (const m of [o.material].flat()) if (m) { for (const k of ['map', 'emissiveMap']) if (m[k] && m[k] !== _brilho) m[k].dispose(); m.dispose(); } });
}
