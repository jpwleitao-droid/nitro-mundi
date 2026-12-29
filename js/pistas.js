// Os seis mundos: cores, clima, prêmio e velocidade de base. Os circuitos de cada nível estão em fases.js.
const PISTAS = [
  { id: 'praia', visual: { nuvem: .5, corNuvem: '#fff4e6', det: 'folha', chao: 'areia', esc: .22, frc: .9, molhado: .5, pocas: 1, raios: .55, cor: { exp: .98, con: 1.1, sat: 1.02, sombra: '#e8f0ff', luz: '#fff6e6', brilho: .2 } }, nome: 'Baía Tropical', frase: 'Avenida à beira-mar, palmeiras e sol baixo', nivel: 'Fácil', premio: 1500, base: 190, ader: 1, voltas: 2,
    ceu: ['#1767b8', '#59b7e6', '#ffe0ad'], neblina: [260, 1700], luz: ['#fff0d2', 2.6], amb: ['#bfe4ff', '#c9a878', 1.5], sol: ['#fff6d8', .3, .9], pista: '#5a5c5e', linha: '#f2f0ea', zebra: ['#a8342a', '#dcd8ce'], muro: ['#c9c6bd', '#3b6f86'] },
  { id: 'canion', visual: { nuvem: .3, corNuvem: '#ffe2c4', det: 'rocha', chao: 'terra', esc: .16, frc: 1.2, molhado: 0, pocas: 1, raios: .7, cor: { exp: 1.02, con: 1.12, sat: 1, sombra: '#e6e6ff', luz: '#ffeed4', brilho: .24 } }, nome: 'Cânion Rubro', frase: 'Arcos de pedra, cactos e retas longas', nivel: 'Fácil', premio: 2000, base: 202, ader: 1, voltas: 2,
    ceu: ['#2b7fae', '#f0b98a', '#ffd9b0'], neblina: [260, 1500], luz: ['#ffd9ae', 2.8], amb: ['#ffe0c4', '#c98a66', 2], sol: ['#fff2cf', .35, .5], pista: '#5c524c', linha: '#efe0c2', zebra: ['#8a3a28', '#d8c6a8'], muro: ['#b9ab98', '#8c4a34'] },
  { id: 'doce', visual: { nuvem: .62, corNuvem: '#ffeef6', det: 'creme', chao: 'creme', esc: .2, frc: .7, molhado: .7, pocas: 1, raios: .35, cor: { exp: .7, con: 1.08, sat: 1.16, sombra: '#fff0fb', luz: '#ffffff', brilho: .2 } }, nome: 'Reino Doce', frase: 'Pirulitos gigantes, sorvete e chocolate', nivel: 'Médio', premio: 2800, base: 216, ader: 1, voltas: 2,
    ceu: ['#6cc4ee', '#ffc1dc', '#fff0f4'], neblina: [170, 850], luz: ['#fff4ee', 2.4], amb: ['#ffe3f1', '#f7a8c9', 1.7], sol: ['#ffffff', .6, .5], pista: '#5b3426', linha: '#ffe7f0', zebra: ['#ff5f9e', '#ffffff'], muro: ['#ff8fbd', '#ffffff'], clima: 'confete' },
  { id: 'gelo', visual: { nuvem: .3, corNuvem: '#7fb2cc', det: 'neve', chao: 'neve', esc: .18, frc: .8, molhado: .85, pocas: .75, raios: .5, cor: { exp: 1.35, con: 1.08, sat: .95, sombra: '#dfeaff', luz: '#f7fbff', brilho: .3 } }, nome: 'Pico Gelado', frase: 'Aurora no céu e asfalto escorregadio', nivel: 'Médio', premio: 3600, base: 226, ader: .86, voltas: 2,
    ceu: ['#071a3a', '#1f5d86', '#a9d6e4'], neblina: [120, 700], luz: ['#cfe4ff', 1.7], amb: ['#a9d2f2', '#dbeaf4', 1.4], sol: ['#e6f3ff', .5, .6], estrelas: 1, pista: '#5e6e7c', linha: '#e9f6ff', zebra: ['#2c5f86', '#dfe6ea'], muro: ['#b9c4ca', '#37617e'], clima: 'neve' },
  { id: 'apocalipse', visual: { nuvem: .78, corNuvem: '#6b2c16', det: 'concreto', chao: 'terra', esc: .14, frc: 1.2, molhado: .45, pocas: 1, raios: 1.1, cor: { exp: 1.75, con: 1.08, sat: .95, sombra: '#e6ecff', luz: '#ffeeda', brilho: .34, vin: .3 } }, nome: 'Fim do Mundo', frase: 'Cidade em ruínas, fogo e cinzas no ar', nivel: 'Difícil', premio: 4800, base: 240, ader: .97, voltas: 2,
    ceu: ['#2b1512', '#8a3418', '#e8813a'], neblina: [70, 560], luz: ['#ffb27a', 2], amb: ['#d9875c', '#3a2620', 1.25], sol: ['#ff5a2a', .16, .75], pista: '#3d3936', linha: '#a89a80', zebra: ['#6e2f1e', '#8c8070'], muro: ['#7d756b', '#c0521f'], clima: 'cinza' },
  { id: 'neon', visual: { nuvem: .42, corNuvem: '#3a1c66', det: 'concreto', chao: 'concreto', esc: .2, frc: .6, molhado: 1, pocas: .35, raios: .3, cor: { exp: 1.05, con: 1.12, sat: 1.1, sombra: '#e8e4ff', luz: '#ffffff', brilho: .42, lim: .85, vin: .28 } }, nome: 'Neon 2099', frase: 'Metrópole futurista com carros voadores', nivel: 'Extremo', premio: 7000, base: 262, ader: 1.04, voltas: 2,
    ceu: ['#07051c', '#24104f', '#8a2a86'], neblina: [120, 760], luz: ['#b9a8ff', 1.1], amb: ['#7f7bff', '#d13b9c', 1.2], sol: ['#ff8fd0', .3, .3], estrelas: 1, pista: '#1a1b2c', linha: '#3df2ff', zebra: ['#ff2fa0', '#3df2ff'], muro: ['#12132b', '#3df2ff'], neon: 1, clima: 'chuva' },
];
// Superfícies fotografadas que cada mundo usa além de asfalto, concreto e casca
const FOTOS_DE = { praia: ['areia', 'grama'], canion: ['terra', 'rocha'], doce: [], gelo: ['neve', 'rocha'], apocalipse: ['terra', 'rocha'], neon: [] };
const MEIA = 8.5, MURO = 9.7;

function criarTracado(p) {
  const pts = p.pontos.map(q => new THREE.Vector3(...q));
  const curva = new THREE.CatmullRomCurve3(pts, true, 'centripetal'); curva.arcLengthDivisions = 2000;
  const L = curva.getLength(), N = Math.round(L / 3);
  let P = curva.getSpacedPoints(N).slice(0, N);
  for (let k = 0; k < 40; k++) P = P.map((q, i) => q.clone().multiplyScalar(2).add(P[(i + 1) % N]).add(P[(i + N - 1) % N]).multiplyScalar(.25));
  { // a largada fica no trecho mais reto: 75 m antes e 60 m depois da linha
    const v = P.map((q, i) => { const a = P[(i + N - 2) % N], b = P[(i + 2) % N]; return Math.abs(Math.atan2((q.x - a.x) * (b.z - q.z) - (q.z - a.z) * (b.x - q.x), (q.x - a.x) * (b.x - q.x) + (q.z - a.z) * (b.z - q.z))) + Math.abs(b.y - a.y) * .02; });
    let m = 1e9, k = 0; for (let i = 0; i < N; i++) { let s = 0; for (let j = -25; j <= 20; j++) s = Math.max(s, v[mod(i + j, N)]); if (s < m) { m = s; k = i; } } P = P.slice(k).concat(P.slice(0, k));
  }
  if (TRECHOS[p.id]) return moldarTracado(P, p);
  const T = P.map((q, i) => P[(i + 1) % N].clone().sub(P[(i + N - 1) % N]).normalize());
  const H = T.map(t => Math.atan2(t.x, t.z)), passo = P.map((q, i) => q.distanceTo(P[(i + 1) % N])), comp = passo.reduce((a, b) => a + b, 0), ds = comp / N;
  const K0 = H.map((h, i) => { let d = H[(i + 1) % N] - H[(i + N - 1) % N]; d = Math.atan2(Math.sin(d), Math.cos(d)); return -d / (2 * ds); });
  const K = K0.map((_, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += K0[mod(i + j, N)]; return s / 7; });
  const em = (s, d = 0, o = {}) => { // posição no mundo a partir de distância s e deslocamento lateral d
    const f = mod(s, comp) / ds, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f), A = P[i], B = P[j];
    const tx = lerp(T[i].x, T[j].x, t), ty = lerp(T[i].y, T[j].y, t), tz = lerp(T[i].z, T[j].z, t), l = Math.hypot(tx, tz);
    o.rx = -tz / l; o.rz = tx / l; o.x = lerp(A.x, B.x, t) + o.rx * d; o.y = lerp(A.y, B.y, t); o.z = lerp(A.z, B.z, t) + o.rz * d;
    o.rumo = Math.atan2(tx, tz); o.rampa = Math.atan2(ty, l); o.k = lerp(K[i], K[j], t); return o;
  };
  return { P, T, K, N, comp, ds, em, perto(x, z) { let m = 1e9, k = 0; for (let i = 0; i < N; i++) { const a = x - P[i].x, b = z - P[i].z, d = a * a + b * b; if (d < m) { m = d; k = i; } } return [Math.sqrt(m), k, P[k].y]; } };
}

// Fachada de prédio: reboco com escorridos, varandas com sombra e vidros que refletem o céu
function fachada(est, R) {
  const W = 256, H = 512, and = [15, 18, 12][est], col = [5, 7, 4][est], j = [];
  for (let a = 0; a < and; a++) for (let c = 0; c < col; c++) j.push([c * W / col + 5, a * H / and + 5, W / col - 10, H / and - (est === 1 ? 7 : 12), R()]);
  const cor = telaTextura(W, H, x => {
    x.fillStyle = ['#d8d2c6', '#8f9aa2', '#c9b7a0'][est]; x.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(50,42,34,${R() * .09})`; x.fillRect(R() * W, R() * H, 2 + R() * 9, 30 + R() * 130); }
    for (const [a, b, w, h, k] of j) { const l = x.createLinearGradient(0, b, 0, b + h); l.addColorStop(0, '#141b20'); l.addColorStop(1, k > .8 ? '#8d8a80' : k > .5 ? '#2c3a43' : '#1b262d'); x.fillStyle = l; x.fillRect(a, b, w, h); x.strokeStyle = est === 1 ? '#5c666d' : '#efece4'; x.lineWidth = 1.5; x.strokeRect(a, b, w, h); x.beginPath(); x.moveTo(a + w / 2, b); x.lineTo(a + w / 2, b + h); x.stroke();
      if (est !== 1) { x.fillStyle = 'rgba(12,14,16,.5)'; x.fillRect(a - 3, b - 4, w + 6, 6); x.fillStyle = est ? '#a3917a' : '#efebe2'; x.fillRect(a - 3, b + h - 5, w + 6, 5); x.fillStyle = 'rgba(12,14,16,.35)'; x.fillRect(a - 3, b + h, w + 6, 3); } }
  });
  const orm = telaTextura(W, H, x => { x.fillStyle = 'rgb(0,225,0)'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgb(0,22,150)'; for (const [a, b, w, h] of j) x.fillRect(a, b, w, h - (est === 1 ? 0 : 5)); }); orm.colorSpace = THREE.NoColorSpace; return [cor, orm];
}

// Fileiras de moedas nos trechos mais retos, suaves o bastante para o carro pegar todas
function criarMoedas(t, R) {
  const l = [], o = {}; for (let i = 0; i < 9; i++) {
    const meio = 40 + (i + .5) * t.comp / 9.4; let s = meio, m = 1e9; for (let a = -49; a <= 49; a += 7) { let c = 0; for (let b = -56; b <= 42; b += 7) c = Math.max(c, Math.abs(t.em(meio + a + b, 0, o).k)); if (c < m) { m = c; s = meio + a; } }
    const d = (R() - .5) * 8, q = (R() - .5) * 5; for (let k = 0; k < 6; k++) { const n = { s: mod(s + k * 7, t.comp), d: clamp(d + q * k / 5, -5.5, 5.5), volta: 0 }; if (t.livre && !t.livre(n.s)) continue; n.pos = { ...t.em(n.s, n.d) }; l.push(n); }
  } return l;
}

// Nitros espalhados: ora um sozinho, ora um par, ora uma fila
function criarNitros(t, R) {
  const l = [], passo = t.comp / 16; for (let i = 0; i < 16; i++) { let s = 70 + i * passo + (R() - .5) * 30; const d = (R() < .5 ? -1 : 1) * (3 + R() * 3), tipo = i % 3; if (t.livre) { let k = 0; while (!t.livre(s) && k++ < 9) s += passo / 10; if (!t.livre(s)) continue; } if (tipo === 0) l.push([s, d, 1]); else if (tipo === 1) l.push([s, -4.5, 1], [s, 4.5, 1]); else l.push([s, d, 2]); }
  return l.map(([s, d, vale]) => ({ s: mod(s, t.comp), d, vale, volta: 0, pos: { ...t.em(s, d) } }));
}

function criarMapa(p, fotoCeu) {
  const g = new THREE.Group(), t = criarTracado(p), mec = criarMecanica(p, t), R = sorteador(p.id.length * 977 + p.semente * 31 + p.n), anim = [];
  const vis = p.visual, lam = (o = {}, det = { tipo: vis.det, escala: vis.esc * 2, forca: vis.frc * .7 }) => pbr({ vertexColors: true, ...o }, det);
  const solido = { tipo: 'concreto', escala: .5, forca: .5 };
  const basico = o => new THREE.MeshBasicMaterial(o);
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); g.add(m); return m; };

  // Céu
  const dirSol = new THREE.Vector3(Math.cos(p.sol[2] * 6), Math.tan(CEUS[p.id].alto * Math.PI / 180), Math.sin(p.sol[2] * 6)).normalize();
  const matCeu = materialCeu(p, dirSol, fotoCeu);

  // Terreno: acompanha a pista de perto e ganha relevo próprio ao longe
  const relevo = (x, z) => {
    const n = ruido(x / 90 + 9, z / 90 + 5), n2 = ruido(x / 28 + 40, z / 28), r = Math.hypot(x, z);
    switch (p.id) {
      case 'praia': return lerp(4 + n * 16 + n2 * 3, -9, smooth(60, 190, x + (n - .5) * 80)) - 14 * smooth(420, 560, r);
      case 'canion': return 2 + n * 20 + n2 * 4 + 30 * smooth(420, 620, r);
      case 'doce': return 2 + n * 24 + 20 * smooth(420, 600, r);
      case 'gelo': return 2 + n * 44 + n2 * 8 + 50 * smooth(400, 650, r);
      case 'apocalipse': return n * 11 + n2 * 4;
      case 'neon': return n * 4;
      default: return MUNDOS[p.id].relevo(n, n2, r, t);
    }
  };
  const TAM = 1300, NG = 200, gt = new THREE.PlaneGeometry(TAM, TAM, NG, NG).rotateX(-Math.PI / 2), pt = gt.attributes.position, ct = new Float32Array(pt.count * 3), cor = new THREE.Color(), cor2 = new THREE.Color();
  const alt = new Float32Array(pt.count), dist = new Float32Array(pt.count);
  const paleta = { praia: ['#dcc497', '#6f7f42', '#55682f'], canion: ['#a8623f', '#8a4a2e', '#b87a50'], doce: ['#ffb3d1', '#c9f0d9', '#fff0c9'], gelo: ['#f2f8fc', '#c9dfec', '#9fc3d8'], apocalipse: ['#57473c', '#3b302a', '#6d5341'], neon: ['#15132f', '#15132f', '#1f1a45'] }[p.id] || MUNDOS[p.id].chao;
  for (let i = 0; i < pt.count; i++) {
    const x = pt.getX(i), z = pt.getZ(i), [d, , yk] = p.solto ? [900, 0, -300] : t.perto(x, z), y = p.solto ? -300 : lerp(yk - .75, relevo(x, z), smooth(15, 75, d));
    pt.setY(i, y); alt[i] = y; dist[i] = d;
    const n = ruido(x / 34, z / 34);
    if (p.id === 'praia') cor.set(paleta[0]).lerp(cor2.set(n > .5 ? paleta[1] : paleta[2]), smooth(3, 5.5, y + n * 2) * smooth(11, 18, d));
    else if (p.id === 'canion') cor.set(paleta[0]).lerp(cor2.set(paleta[1]), smooth(.3, .7, n)).lerp(cor2.set(paleta[2]), smooth(.5, .8, ruido(x / 21 + 9, z / 21)) * .6);
    else cor.set(paleta[0]).lerp(cor2.set(paleta[1]), smooth(.35, .65, n)).lerp(cor2.set(paleta[2]), smooth(.6, .9, ruido(x / 19 + 70, z / 19)) * .6);
    cor.toArray(ct, i * 3);
  }
  gt.setAttribute('color', new THREE.BufferAttribute(ct, 3)); gt.computeVertexNormals();
  let mt = pbr({ vertexColors: true }, { tipo: vis.chao, escala: vis.esc, forca: vis.frc, plano: 1, verde: ['praia', 'carnaval'].includes(p.id) });
  if (p.neon) {
    const grade = telaTextura(128, 128, (x, w) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, w); x.strokeStyle = '#ff3fb4'; x.lineWidth = 3; x.strokeRect(0, 0, w, w); }, 1); grade.repeat.set(100, 100);
    mt = pbr({ vertexColors: true, emissive: '#ffffff', emissiveMap: grade, emissiveIntensity: 1.5, roughness: .5 }, { tipo: 'concreto', escala: .2, forca: .5, plano: 1 });
  }
  if (!p.solto) { const m = add(gt, mt); m.receiveShadow = true; m.layers.set(1); }
  const chao = (x, z) => { // altura do terreno em qualquer ponto
    const f = clamp((x + TAM / 2) / TAM * NG, 0, NG - .001), h = clamp((z + TAM / 2) / TAM * NG, 0, NG - .001), i = f | 0, j = h | 0, u = f - i, v = h - j, q = NG + 1;
    return lerp(lerp(alt[j * q + i], alt[j * q + i + 1], u), lerp(alt[(j + 1) * q + i], alt[(j + 1) * q + i + 1], u), v);
  };

  // Fitas ao longo do traçado
  const torce = t.d3 && t.trechos.some(o => o.tipo === 'rolo');
  const fita = (secao, mat, compV, filtro) => {
    if (torce) secao = secao.flatMap((a, i) => { const b = secao[i + 1]; if (!b) return [a]; const n = Math.ceil(Math.abs(b[0] - a[0]) / 1.6) || 1; return Array.from({ length: n }, (_, k) => a.map((v, j) => lerp(v, b[j], k / n))); }); // pista que torce no ar pede malha fina
    const pos = [], uv = [], idx = [], o = {}, m = secao.length;
    for (let i = 0; i <= t.N; i++) { const s = i * t.ds; t.em(i === t.N ? 0 : s, 0, o); for (const [d, y, u] of secao) { if (t.d3) pos.push(o.x + o.rx * d + o.ux * y, o.y + o.ry * d + o.uy * y, o.z + o.rz * d + o.uz * y); else pos.push(o.x + o.rx * d, o.y + y, o.z + o.rz * d); uv.push(u, s / compV); } }
    for (let i = 0; i < t.N; i++) if (!filtro || filtro(i)) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); e.setIndex(idx); e.computeVertexNormals();
    const malha = add(e, mat); malha.receiveShadow = true; malha.layers.set(1); return malha;
  };
  // Fita só em um trecho; a seção pode mudar ao longo do caminho e seguir a rota alternativa
  const tira = (s0, s1, secao, mat, { passo = 3, compV = 8, rota = 0, camada = 1 } = {}) => {
    const pos = [], uv = [], idx = [], o = {}, n = Math.max(1, Math.round((s1 - s0) / passo)); let m = 0;
    for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), l = secao(s, i / n); m = l.length; t.em(s, 0, o, rota); for (const [d, y, u] of l) { pos.push(o.x + o.rx * d + o.ux * y, o.y + o.ry * d + o.uy * y, o.z + o.rz * d + o.uz * y); uv.push(u, (s - s0) / compV); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); e.setIndex(idx); e.computeVertexNormals(); const x = add(e, mat); x.receiveShadow = true; x.layers.set(camada); return x;
  };
  const vEx = t.comp / Math.round(t.comp / 24);
  const texP = telaTextura(512, 512, (x, w, h) => {
    x.fillStyle = p.pista; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { x.fillStyle = R() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.09)'; x.fillRect(R() * w, R() * h, 2, 3); }
    for (const c of [.3, .7]) { const l = x.createLinearGradient((c - .1) * w, 0, (c + .1) * w, 0); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(.5, 'rgba(0,0,0,.2)'); l.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = l; x.fillRect(0, 0, w, h); }
    if (p.id === 'apocalipse') { x.strokeStyle = 'rgba(0,0,0,.55)'; for (let i = 0; i < 9; i++) { x.lineWidth = 1 + R() * 3; x.beginPath(); let a = R() * w, b = R() * h; x.moveTo(a, b); for (let k = 0; k < 7; k++) x.lineTo(a += (R() - .5) * 90, b += (R() - .3) * 50); x.stroke(); } }
    x.fillStyle = p.linha; x.globalAlpha = p.id === 'apocalipse' ? .5 : .95; x.fillRect(14, 0, 9, h); x.fillRect(w - 23, 0, 9, h); for (const c of [1 / 3, 2 / 3]) x.fillRect(c * w - 3, 0, 6, h * .38);
  }, 1);
  // Onde a pista comum some: vãos, pontes, lago congelado. E onde o muro abre: trilhos e entrada das rotas
  const SEM = t.d3 ? MUNDOS[p.id].semPista?.({ t, mec }) || (() => false) : null, comPista = t.d3 ? i => { const s = i * t.ds; return !t.noVao(s) && !t.noVao(s + t.ds) && !SEM(s, 0); } : null;
  const comMuro = l => !t.d3 ? null : i => { const s = i * t.ds; if (t.noVao(s) || t.noVao(s + t.ds) || SEM(s, l)) return false; for (const o of t.trechos) { if (o.tipo === 'trem' && s > o.s0 && s < o.s1 && Math.abs(o.dDe(s) - l * MURO) < 6) return false; if (o.tipo === 'rota' && l === o.lado && s > o.s0 && s < o.s1 && Math.abs(t.desvio(s)[0]) < MURO * 2 + .4) return false; } return true; };
  const via = vis.via || 'asfalto', dVia = { asfalto: [.19, 1.1], terra: [.12, 1.3], pedra: [.22, 1.5], metal: [.35, .5], liso: [.3, .25] }[via];
  const mVia = pbr({ map: texP, roughness: p.id === 'gelo' ? .6 : .85, ...(p.neon && { emissive: '#fff', emissiveMap: texP, emissiveIntensity: .9 }) }, { tipo: via === 'liso' ? 'creme' : via, escala: dVia[0], forca: dVia[1], plano: 1, molhado: vis.molhado, pocas: vis.pocas });
  fita([[-MEIA, 0, 0], [0, .03, .5], [MEIA, 0, 1]], mVia, vEx, comPista);
  const listras = (a, b) => telaTextura(8, 64, (x) => { x.fillStyle = a; x.fillRect(0, 0, 8, 32); x.fillStyle = b; x.fillRect(0, 32, 8, 32); }, 1);
  const mz = p.neon ? basico({ map: listras(...p.zebra), color: new THREE.Color(1.6, 1.6, 1.6) }) : pbr({ map: listras(...p.zebra) });
  const mAcost = pbr({ color: new THREE.Color(paleta[0]).multiplyScalar(.8), side: THREE.DoubleSide }, { tipo: vis.chao, escala: .4, forca: vis.frc, plano: 1 }), v3 = t.comp / Math.round(t.comp / 4), v8 = t.comp / Math.round(t.comp / 8);
  const beira = p.solto ? [0, -.02] : [5, -3.4]; fita([[-MURO - beira[0], beira[1], 0], [-MURO, -.02, 0], [-MEIA + .1, -.02, 1]], mAcost, 8, comPista); fita([[MEIA - .1, -.02, 0], [MURO, -.02, 1], [MURO + beira[0], beira[1], 0]], mAcost, 8, comPista);
  if (t.d3) { // por baixo: pista solta e loopings têm espessura
    const alto = i => t.trechos.some(o => o.l0 && i * t.ds > o.l0 - 9 && i * t.ds < o.l1 + 6); fita([[MURO + .3, -.02, 0], [MURO + .3, -.9, .2], [-MURO - .3, -.9, .8], [-MURO - .3, -.02, 1]], pbr({ color: MUNDOS[p.id].fundo || p.muro[0], roughness: .6, side: THREE.DoubleSide }, { tipo: vis.det, escala: .3, forca: .4 }), 8, i => comPista(i) && (p.solto || alto(i))).castShadow = true;
  }
  const curva = i => { if (t.d3 && !comPista(i)) return false; for (let j = -8; j <= 8; j++) if (Math.abs(t.K[mod(i + j, t.N)]) > .0055) return true; return false; };
  fita([[-MEIA - .9, .02, 0], [-MEIA - .4, .09, .5], [-MEIA + .15, .03, 1]], mz, v3, curva); fita([[MEIA - .15, .03, 0], [MEIA + .4, .09, .5], [MEIA + .9, .02, 1]], mz, v3, curva);
  const texM = telaTextura(64, 128, (x, w, h) => { x.fillStyle = p.muro[0]; x.fillRect(0, 0, w, h); x.fillStyle = p.muro[1]; if (p.neon) { x.fillRect(22, 0, 7, h); x.fillStyle = '#ff2fa0'; x.fillRect(42, 0, 4, h); } else { x.fillRect(0, 0, w * .62, h * .5); x.fillStyle = 'rgba(30,24,18,.28)'; x.fillRect(0, 0, w, 2); x.fillRect(0, h * .5, w, 2); const s = x.createLinearGradient(0, 0, w * .62, 0); s.addColorStop(0, 'rgba(24,18,12,.45)'); s.addColorStop(.5, 'rgba(24,18,12,0)'); x.fillStyle = s; x.fillRect(0, 0, w * .62, h); } if (p.id === 'apocalipse') { x.fillStyle = 'rgba(20,12,8,.35)'; for (let i = 0; i < 30; i++) x.fillRect(R() * w, R() * h, R() * 20, R() * 14); } }, 1);
  const mm = pbr({ map: texM, side: THREE.DoubleSide, ...(p.neon && { emissive: '#fff', emissiveMap: texM, emissiveIntensity: 1.8 }) }, solido);
  fita([[-MURO, 0, 0], [-MURO, .75, .6], [-MURO - .3, .75, .8], [-MURO - .3, -.6, 1]], mm, v8, comMuro(-1)).castShadow = true; fita([[MURO, 0, 0], [MURO, .75, .6], [MURO + .3, .75, .8], [MURO + .3, -.6, 1]], mm, v8, comMuro(1)).castShadow = true;
  if (t.rota) { // a segunda pista, recortada onde ainda encosta na primeira
    const o = t.rota, l = o.lado, a = o.s0 + 14, b = o.s1 - 14, junto = s => Math.abs(t.desvio(s)[0]), corte = s => Math.max(-MEIA, MEIA - junto(s)); tira(a, b, s => { const c = corte(s) * l, u = d => (d + MEIA) / (MEIA * 2), q = [[c, 0, u(c)], [(c + l * MEIA) / 2, .015, u((c + l * MEIA) / 2)], [l * MEIA, 0, u(l * MEIA)]]; return l > 0 ? q : q.reverse(); }, mVia, { compV: vEx, rota: 1 });
    const ini = (() => { let s = o.s0; while (junto(s) < MURO * 2 + .4) s++; return s; })(), fim = (() => { let s = o.s1; while (junto(s) < MURO * 2 + .4) s--; return s; })();
    for (const x of [-1, 1]) { const [de, ate] = x === l ? [o.s0 + 3, o.s1 - 3] : [ini, fim], q = [[x * MURO, 0, 0], [x * MURO, .75, .6], [x * (MURO + .3), .75, .8], [x * (MURO + .3), -.6, 1]]; tira(de, ate, () => q, mm, { rota: 1 }).castShadow = true; tira(de, ate, () => x < 0 ? [[-MURO - 5, -3.4 - o.alto, 0], [-MURO, -.02, 0], [-MEIA + .1, -.02, 1]] : [[MEIA - .1, -.02, 0], [MURO, -.02, 1], [MURO + 5, -3.4 - o.alto, 0]], mAcost, { rota: 1 }); }
  }

  // Colocação de objetos repetidos
  const _b = [0, 1, 2].map(() => new THREE.Vector3()), _o = {}, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  // Matriz de um objeto apoiado na pista, em qualquer inclinação. ang gira em torno da vertical da pista
  const pose = (s, d, h = 0, { ang = 0, e = 1, ex = e, ey = e, ez = e, rota = 0, rx = 0, rz = 0 } = {}, m = new THREE.Matrix4()) => {
    const o = t.em(s, d, _o, rota), c = Math.cos(ang), n = Math.sin(ang); _b[2].set(o.tx * c + o.rx * n, o.ty * c + o.ry * n, o.tz * c + o.rz * n); _b[1].set(o.ux, o.uy, o.uz); _b[0].crossVectors(_b[1], _b[2]); m.makeBasis(..._b); if (rx || rz) m.multiply(_m2.makeRotationFromEuler(_e.set(rx, 0, rz))); m.scale(_b[0].set(ex, ey, ez)); return m.setPosition(o.x + o.ux * h, o.y + o.uy * h, o.z + o.uz * h);
  }, _m2 = new THREE.Matrix4(), naPista = (s, d, h, op) => { const m = pose(s, d, h, op); return { m, x: m.elements[12], y: m.elements[13], z: m.elements[14], cor: op?.cor }; };
  const lote = (geo, mat, l, movel) => {
    const m = new THREE.InstancedMesh(geo, mat, l.length); l.forEach((o, i) => { if (o.m) { m.setMatrixAt(i, o.m); if (o.cor) m.setColorAt(i, cor.set(o.cor)); return; } _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)); const e = o.e || 1; _m.compose(new THREE.Vector3(o.x, o.y, o.z), _q, new THREE.Vector3(o.ex || e, o.ey || e, o.ez || e)); m.setMatrixAt(i, _m); if (o.cor) m.setColorAt(i, cor.set(o.cor)); });
    m.frustumCulled = !movel; m.castShadow = m.receiveShadow = !mat.transparent && !mat.isMeshBasicMaterial; m.total = l.length; g.add(m); return m;
  };
  // Divide em setores para só desenhar o que a câmera vê
  const repetir = (geo, mat, l, movel) => {
    if (movel) return lote(geo, mat, l, 1); const s = {}; for (const o of l) (s[Math.floor(Math.atan2(o.z, o.x) / 6.2832 * 8 + 8) % 8 + (Math.hypot(o.x, o.z) > 470 ? 8 : 0)] ||= []).push(o);
    return Object.values(s).map(l => lote(geo, mat, l));
  };
  // Peça larga (rochedo, tronco) encolhe até caber fora da mureta; `larg` é o raio da forma na escala 1
  const caber = it => {
    const g = it.larg || (it.ex > 5 ? 1.35 : 0); if (!g) return it;
    const k = clamp((t.perto(it.x, it.z)[0] - MURO - 2) / (g * Math.max(it.ex || it.e, it.ez || 0)), .05, 1); if (it.ex) { it.ex *= k; it.ez *= k; } else it.e *= k; return it;
  };
  const espalhar = (qtd, min, max, fn, raio = 4) => { // ao redor da pista, nunca sobre ela
    const l = [], o = {}; for (let k = 0; k < qtd * 6 && l.length < qtd; k++) {
      const d = lerp(min, max, R() ** 1.6) * (R() < .5 ? -1 : 1); t.em(R() * t.comp, d, o); if (Math.abs(o.x) > 640 || Math.abs(o.z) > 640) continue;
      if (t.perto(o.x, o.z)[0] < Math.max(MURO + 1.5 + raio, min * .9)) continue;
      const it = fn({ x: o.x, y: chao(o.x, o.z) - .2, z: o.z, ry: R() * 6.28, e: 1 }); if (!it) continue;
      caber(it);
      l.push(it);
    } return l;
  };
  const anel = (qtd, r0, r1, fn) => Array.from({ length: qtd }, (_, i) => { const a = (i + R() * .7) / qtd * 6.283, r = lerp(r0, r1, R()); return fn({ x: Math.cos(a) * r, y: -5, z: Math.sin(a) * r, ry: R() * 6.28, e: 1 }); }).filter(Boolean).map(caber);
  const arcos = (geo, mat, fr, extra = {}) => repetir(geo, mat, fr.map(f => { const o = t.em(f * t.comp); return { x: o.x, y: o.y, z: o.z, ry: o.rumo, ...extra }; }));
  const Cil = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), Esf = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), Cx = (a, b, c) => new THREE.BoxGeometry(a, b, c), Cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), Tor = (r, s, a = 8, b = 24, arc = 6.2832) => new THREE.TorusGeometry(r, s, a, b, arc);

  // Cada árvore vem em algumas variações, com tom e inclinação próprios
  const arvores = [], plantar = (formas, l, tex, tons = ['#ffffff'], extra) => {
    const mt = Arvores.casca(), mc = tex && Arvores.copado(tex, extra); formas.forEach((f, i) => { const q = l.filter((_, k) => k % formas.length === i).map(o => ({ ...o, rx: (R() - .5) * .09, rz: (R() - .5) * .09, cor: tons[R() * tons.length | 0] })); if (!q.length) return; arvores.push(...repetir(f[0], mt, q.map(o => ({ ...o, cor: 0 })))); if (f[1]) arvores.push(...repetir(f[1], mc, q)); });
  };

  // Pedra de penhasco e montanha nevada servem a mais de um mundo
  const pedra = (seed, tom = '#a85c3c') => { const f = new THREE.CylinderGeometry(.7, 1, 1, 26, 13), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), tampa = Math.abs(y) > .49 && Math.hypot(x, z) < .01, e = smooth(-.5, -.1, y), k = tampa ? 1 : .86 + (ruido(x * 1.8 + seed + 9, z * 1.8 + 7) - .5) * .7 + (ruido(x * 6 + seed, z * 6 + y * 3 + 20) - .5) * .26 + (ruido(y * 9 + seed * 3 + 20, 4) - .5) * .16 + (1 - e) * .22; q.setXYZ(i, x * k, y + .5 + (y > .49 ? (ruido(x * 3 + seed + 5, z * 3 + 5) - .6) * .16 : 0), z * k); } f.computeVertexNormals(); const c = []; for (let i = 0; i < q.count; i++) { cor.set(tom).multiplyScalar(.85 + ruido(i * .3, seed) * .35); c.push(cor.r, cor.g, cor.b); } f.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return f; }, penhasco = (o = {}) => pbr({ vertexColors: true, ...o }, { tipo: 'rocha', escala: .085, forca: 1.5, camadas: 1 });
  const montanha = (base = '#4a525a', topo = '#eef5fa', neve = 1) => { const f = new THREE.ConeGeometry(1, 1, 40, 22).translate(0, .5, 0), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x), cr = 1 - Math.abs(ruido(Math.cos(a) * 3 + 20, Math.sin(a) * 3 + y * 2 + 20) * 2 - 1), k = 1 + (cr - .5) * .55 + (ruido(x * 11 + 30, z * 11 + y * 9 + 30) - .5) * .22; q.setXYZ(i, x * k, y * (.9 + cr * .16), z * k); } f.computeVertexNormals(); const c = [], n = f.attributes.normal; for (let i = 0; i < q.count; i++) { const v = smooth(.42, .72, n.getY(i) + (ruido(q.getX(i) * 14 + 9, q.getZ(i) * 14 + 9) - .5) * .5 + q.getY(i) * .25) * neve; cor.set(base).lerp(cor2.set(topo), v); c.push(cor.r, cor.g, cor.b); } f.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return f; };
  const TEMAS = {
    praia() {
      const mar = add(new THREE.PlaneGeometry(3000, 3000, 1, 1).rotateX(-Math.PI / 2), pbr({ color: '#0f7f9e', roughness: .16, metalness: .2 }, { tipo: 'areia', escala: .045, forca: .35 })); mar.position.y = -.6;
      const beira = []; for (let s = 0; s < t.comp; s += 23) for (const l of [-1, 1]) { const o = t.em(s, l * (MURO + 3)); if (t.perto(o.x, o.z)[0] > MURO + 2) beira.push({ x: o.x, y: o.y - 1.9, z: o.z, ry: R() * 6.28, e: .95 + R() * .4 }); }
      plantar([1, 2, 3].map(Arvores.palmeira), beira.concat(espalhar(120, 16, 130, o => o.y > .8 && { ...o, e: .8 + R() * .6 })), Arvores.TEX.palma, ['#ffffff', '#e6f2cf', '#fff3cc', '#d5e8c4']);
      plantar([11, 12].map(k => Arvores.frondosa(k)), espalhar(90, 19, 130, o => o.y > 1.2 && { ...o, e: .8 + R() * .6 }, 6), Arvores.TEX.copa(['#2f6326', '#437d30', '#5b9a3c', '#7db54c']), ['#ffffff', '#e9f5d0', '#d2e6c4', '#fff0c2']);
      const gs = []; for (let i = 0; i < 8; i++) gs.push([new THREE.ConeGeometry(1.9, .8, 1, 1, true, i * Math.PI / 4, Math.PI / 4), i % 2 ? '#ffffff' : '#e5392b', [0, 2.5, 0]]); gs.push([Cil(.05, .05, 2.6), '#eee', [0, 1.3, 0]], [Cx(.7, .15, 1.9), '#23b5c9', [1.4, .35, 0]]);
      repetir(juntar(gs), lam({ side: THREE.DoubleSide }), espalhar(80, 18, 60, o => o.y > .1 && o.y < 5 && { ...o, e: 1.2 }));
      for (const est of [0, 1, 2]) { const [cor1, orm] = fachada(est, R); repetir(Cx(1, 1, 1).translate(0, .5, 0), pbr({ map: cor1, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1 }, { ...solido, forca: .25 }), espalhar(24, 38, 130, o => o.y > 3.5 && { ...o, y: o.y - 3, ex: 15 + R() * 8, ez: 14 + R() * 7, ey: 24 + R() * 38, cor: ['#ffffff', '#f3e9da', '#dfe4e6', '#eadfce'][R() * 4 | 0] }, 15)); }
      const perfil = [[60, 0], [56, 30], [46, 75], [36, 110], [22, 135], [8, 145], [0, 146]].map(q => new THREE.Vector2(...q));
      const morro = (() => { const f = new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(20), 40), q = f.attributes.position, c = []; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = 1 + (ruido(x / 16 + 20, z / 16 + y / 30 + 20) - .5) * .5; q.setXYZ(i, x * k, y * (.94 + ruido(x / 20 + 9, z / 20 + 9) * .12), z * k); } f.computeVertexNormals(); const n = f.attributes.normal; for (let i = 0; i < q.count; i++) { cor.set('#6b675e').lerp(cor2.set('#46562f'), smooth(.12, .4, n.getY(i) + (ruido(q.getX(i) / 9 + 9, q.getY(i) / 9 + 9) - .5) * .5)); c.push(cor.r, cor.g, cor.b); } f.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return f; })();
      repetir(morro, pbr({ vertexColors: true }, { tipo: 'grama', escala: .03, forca: 1.2 }), [{ x: 760, z: -160, e: 1.5 }, { x: 860, z: -330, e: 1, ey: .8, ex: 1.7, ez: 1.4 }, { x: 620, z: 560, e: 1.1 }, ...anel(16, 700, 950, o => o.x < 300 && { ...o, e: 1 + R() * .9 })].map(o => ({ y: -8, ...o })));
      const barco = repetir(juntar([[Cone(1.6, 7, 4), '#ffffff', [0, 1, 0], [Math.PI / 2, 0, .78], [1, 1, .5]], [new THREE.ConeGeometry(3, 8, 3), '#f3c11b', [0, 6, 0], [0, 0, 0], [.1, 1, 1]]]), lam(), Array.from({ length: 16 }, () => ({ x: 400 + R() * 350, y: -.6, z: -500 + R() * 1000, ry: R() * 6, e: 1.6 })), 1);
      anim.push(q => { barco.position.y = Math.sin(q) * .25; });
    },
    canion() {
      for (const s of [1, 5]) { repetir(pedra(s), penhasco(), espalhar(34, 32, 170, o => { const r = 9 + R() * 17; return { ...o, y: o.y - 3, ex: r, ez: r * (.7 + R() * .5), ey: 18 + R() * 48 }; }, 26)); repetir(pedra(s + 2), penhasco(), anel(16, 560, 760, o => { const r = 50 + R() * 60; return { ...o, ex: r, ez: r, ey: 90 + R() * 110 }; })); }
      const arco = Tor(19, 4.6, 9, 22, Math.PI), q = arco.attributes.position; for (let i = 0; i < q.count; i++) { const k = 1 + (ruido(q.getX(i) / 3 + 30, q.getY(i) / 3 + q.getZ(i) / 3 + 20) - .5) * .16; q.setXYZ(i, q.getX(i) * k, q.getY(i) * k - 2, q.getZ(i) * (.8 + k * .5)); } const af = arco.toNonIndexed(); af.computeVertexNormals();
      arcos(juntar([[af, '#a85c3c']]), penhasco(), [.13, .16, .47, .78]);
      plantar([1, 2, 3].map(Arvores.cacto), espalhar(150, 14, 110, o => ({ ...o, e: .8 + R() * .8 })));
      plantar([21, 22].map(k => Arvores.frondosa(k, { alto: 2.6, tam: 1.9, achata: .5, abre: .95, sobe: .25, hex: '#7a5f48' })), espalhar(70, 16, 110, o => ({ ...o, e: .75 + R() * .5 }), 5), Arvores.TEX.copa(['#6e6a2c', '#8b8338', '#a89a48', '#bfa95a'], 1), ['#ffffff', '#ffe9c0', '#e8e6c0']);
      repetir(juntar([[new THREE.DodecahedronGeometry(1, 1), '#96553a']]), lam(), espalhar(240, 13, 120, o => ({ ...o, ex: .6 + R() * 2.4, ey: .5 + R() * 1.6, ez: .6 + R() * 2.2 }), 2));
    },
    doce() {
      const esp = telaTextura(128, 128, (c) => { for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(64, 64); for (let i = 0; i <= 20; i++) { const r = i / 20 * 64, a = k * Math.PI / 6 + r / 20; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } for (let i = 20; i >= 0; i--) { const r = i / 20 * 64, a = (k + 1) * Math.PI / 6 + r / 20; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fillStyle = k % 2 ? '#ffffff' : '#ff4f8f'; c.fill(); } });
      const pir = espalhar(150, 14, 100, o => ({ ...o, e: .8 + R() * 1.3 }));
      repetir(Cil(.16, .16, 7).translate(0, 3.5, 0), pbr({ color: '#ffffff' }), pir);
      repetir(Cil(2.3, 2.3, .5, 28).rotateX(Math.PI / 2).translate(0, 8, 0), pbr({ map: esp, shininess: 90 }), pir.map(o => ({ ...o, cor: ['#ffffff', '#ffe08a', '#b8f0ff', '#d2ffb8'][R() * 4 | 0] })));
      const bg = (geos) => new THREE.Mesh(), partes = [], N = 26; for (let i = 0; i < N; i++) partes.push([new THREE.TorusGeometry(12.5, .8, 10, 3, Math.PI / N), i % 2 ? '#ffffff' : '#ff3b6b', [0, 3, 0], [0, 0, i * Math.PI / N]]); for (const l of [-1, 1]) for (let i = 0; i < 6; i++) partes.push([Cil(.8, .8, 1, 12), i % 2 ? '#ff3b6b' : '#ffffff', [l * 12.5, 2.5 - i, 0]]);
      arcos(juntar(partes), pbr({ vertexColors: true, shininess: 80 }), [.1, .13, .16, .4, .43, .7, .73, .76]);
      plantar([31, 32].map(k => Arvores.frondosa(k, { hex: '#7b5048', tam: 2.8 })), espalhar(80, 18, 120, o => ({ ...o, e: .85 + R() * .6 }), 6), Arvores.TEX.copa(['#f27fae', '#ff9fc6', '#ffc0da', '#ffe3ee']), ['#ffffff', '#ffe6f2', '#ffd3e4']);
      const sorvete = juntar([[Cone(2.2, 6, 18), '#e0a458', [0, 3, 0], [Math.PI, 0, 0]], [Esf(2.4), '#ffd0e2', [0, 7, 0]], [Esf(2), '#fff3cf', [0, 9.7, 0]], [Esf(1.6), '#8a5236', [0, 12, 0]], [Esf(.5), '#e01f3d', [0, 13.8, 0]]]);
      repetir(sorvete, pbr({ vertexColors: true, shininess: 30 }), espalhar(60, 20, 120, o => { const e = 1 + R() * 1.6; return { ...o, y: o.y - 2 * e, e }; }, 6));
      const rq = [[Tor(4, 1.9, 14, 30), '#d99a54'], [Tor(4, 1.95, 14, 30), '#ff7fb2', [0, 0, .28], [0, 0, 0], [1, 1, .9]]]; for (let i = 0; i < 40; i++) { const a = R() * 6.28, r = 3 + R() * 2; rq.push([Cx(.5, .14, .14), ['#fff', '#59c8f0', '#ffe066', '#8ee06a'][i % 4], [Math.cos(a) * r, Math.sin(a) * r, 2.02], [0, 0, R() * 3]]); }
      repetir(juntar(rq), pbr({ vertexColors: true, shininess: 60 }), espalhar(42, 24, 120, o => { const e = 1.1 + R() * 1.7; return { ...o, y: o.y + 4 * e, e }; }, 12));
      repetir(new THREE.SphereGeometry(1, 16, 9, 0, 6.2832, 0, 1.6).scale(1, 1.3, 1), pbr({ shininess: 90 }), espalhar(220, 12.5, 90, o => ({ ...o, e: .7 + R() * 1.7, cor: ['#ff5f9e', '#59c8f0', '#ffd23f', '#8ee06a', '#b47bff', '#ff8a3d'][R() * 6 | 0] }), 2));
      const monte = juntar([[new THREE.LatheGeometry([[1, 0], [.86, .18], [.62, .44], [.36, .72], [.14, .9], [0, .95]].map(a => new THREE.Vector2(...a)), 26), '#8b5a3c'], [new THREE.LatheGeometry([[.6, .52], [.5, .62], [.37, .75], [.15, .92], [0, .98]].map(a => new THREE.Vector2(...a)), 26), '#fff6f0'], [Esf(.08), '#e01f3d', [0, 1.03, 0]]]);
      repetir(monte, lam({ side: THREE.DoubleSide }), anel(20, 560, 780, o => ({ ...o, ex: 110 + R() * 50, ez: 110 + R() * 50, ey: 130 + R() * 120 })));
      repetir(juntar([[Esf(5), '#fff'], [Esf(4), '#ffe6f1', [5, -1, 0]], [Esf(4), '#ffe6f1', [-5, -1, 1]], [Esf(3.4), '#fff', [2, 2.6, 1]]]), lam({ fog: false }), anel(30, 150, 700, o => ({ ...o, y: 90 + R() * 90, e: 1.5 + R() * 2 })));
    },
    gelo() {
      plantar([1, 2, 3].map(Arvores.pinheiro), espalhar(340, 14, 150, o => ({ ...o, e: .75 + R() * .75 }), 3.5), Arvores.TEX.pinho, ['#ffffff', '#e2eef2', '#cfe3dd']);
      const mont = montanha();
      repetir(mont, pbr({ vertexColors: true }, { tipo: 'rocha', escala: .02, forca: 1.3 }), anel(30, 560, 800, o => ({ ...o, y: 0, ex: 110 + R() * 90, ez: 110 + R() * 90, ey: 170 + R() * 190 })));
      repetir(new THREE.OctahedronGeometry(1).scale(.5, 1.8, .5), pbr({ color: '#7fd6f2', emissive: '#1c86b5', emissiveIntensity: .5, shininess: 120, flatShading: true }), espalhar(130, 13, 80, o => ({ ...o, e: .8 + R() * 2.4, rx: R() * .5, rz: R() * .5 }), 3));
      const bon = juntar([[Esf(1.3), '#fff', [0, 1.1, 0]], [Esf(.95), '#fff', [0, 2.8, 0]], [Esf(.65), '#fff', [0, 4.1, 0]], [Cone(.12, .8), '#f2790f', [0, 4.1, .9], [1.57, 0, 0]], [Esf(.09), '#111', [.24, 4.3, .57]], [Esf(.09), '#111', [-.24, 4.3, .57]], [Cil(.5, .5, .7, 14), '#1a1a22', [0, 5, 0]], [Cil(.85, .85, .1, 14), '#1a1a22', [0, 4.65, 0]], [Tor(.62, .16), '#d3121b', [0, 3.55, 0], [1.57, 0, 0]]]);
      repetir(bon, lam(), espalhar(26, 13, 34, o => ({ ...o, e: 1.1 }), 3));
      const pt = []; for (let i = 0; i < 13; i++) { const a = i * Math.PI / 12; pt.push([Cx(2.6, 3.1, 3.2), i % 2 ? '#bfe6f5' : '#e6f6fc', [Math.cos(a) * 12.4, Math.sin(a) * 11 - 1, 0], [0, 0, a]]); } arcos(juntar(pt), lam({ emissive: '#2a6f93', emissiveIntensity: .35 }), [.2, .55, .85]);
      const cols = ['#4dffb4', '#46d9ff', '#a77bff']; cols.forEach((c, k) => {
        const f = new THREE.PlaneGeometry(1500, 170, 60, 1), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setZ(i, Math.sin(x / 130 + k * 2) * 90 + Math.sin(x / 47 + k) * 24); }
        const m = add(f, basico({ color: c, transparent: true, opacity: .34, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false, map: telaTextura(4, 128, (x) => { const l = x.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, '#000'); l.addColorStop(.65, '#fff'); l.addColorStop(1, '#000'); x.fillStyle = l; x.fillRect(0, 0, 4, 128); }) }));
        m.position.set(0, 380 + k * 45, -650 + k * 480); m.rotation.y = k * .7; anim.push(q => { m.material.opacity = .26 + Math.sin(q * .6 + k * 2) * .1; m.position.x = Math.sin(q * .1 + k) * 60; });
      });
    },
    apocalipse() {
      const jan = telaTextura(128, 256, (c) => { c.fillStyle = '#8a7a6c'; c.fillRect(0, 0, 128, 256); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(30,18,12,${R() * .3})`; c.fillRect(R() * 128, R() * 256, R() * 22, R() * 26); } for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) { c.fillStyle = R() < .06 ? '#ff8a3a' : '#17100d'; c.fillRect(6 + i * 20, 6 + j * 18, 12, 11); } });
      const janLuz = telaTextura(128, 256, (c) => { const d = jan.image.getContext('2d').getImageData(0, 0, 128, 256), o = c.createImageData(128, 256); for (let i = 0; i < d.data.length; i += 4) { const q = d.data[i] > 225 && d.data[i + 2] < 90; o.data[i] = o.data[i + 1] = o.data[i + 2] = q ? 255 : 0; o.data[i + 3] = 255; } c.putImageData(o, 0, 0); });
      const mp = pbr({ map: jan, roughness: .9, emissive: '#ff7a2a', emissiveMap: janLuz, emissiveIntensity: 1.6 }, { tipo: 'concreto', escala: .22, forca: 1 }), topo = [];
      const l = espalhar(150, 26, 170, o => ({ ...o, y: o.y - 4, ex: 12 + R() * 13, ez: 12 + R() * 12, ey: 16 + R() * R() * 75, rx: (R() - .5) * .16, rz: (R() - .5) * .22, cor: ['#ffffff', '#d8c4b4', '#b9a99c'][R() * 3 | 0] }), 17);
      repetir(Cx(1, 1, 1).translate(0, .5, 0), mp, l);
      for (const o of l) for (let k = 0; k < 3; k++) { const a = R() * 6.28, m = new THREE.Vector3((R() - .5) * .6 * o.ex, o.ey, (R() - .5) * .6 * o.ez).applyEuler(new THREE.Euler(o.rx, o.ry, o.rz)); topo.push({ x: o.x + m.x, y: o.y + m.y - 1, z: o.z + m.z, ry: o.ry, rx: o.rx, rz: o.rz, ex: o.ex * (.15 + R() * .25), ez: o.ez * (.15 + R() * .25), ey: 3 + R() * 9, cor: '#8a786a' }); }
      repetir(Cx(1, 1, 1), pbr({}, solido), topo);
      const car = juntar([[Cx(1.9, .7, 4.3), '#6b3a26', [0, .6, 0]], [Cx(1.6, .6, 2), '#2a2320', [0, 1.2, -.2]], [Cx(1.62, .08, 1.7), '#7a4630', [0, 1.52, -.2]], ...[[1, 1.4], [-1, 1.4], [1, -1.4]].map(([a, b]) => [Cil(.36, .36, .25, 12), '#15110f', [a * .9, .34, b], [0, 0, 1.57]])]);
      repetir(car, lam(), espalhar(110, 13, 60, o => ({ ...o, y: o.y + .3, rx: (R() - .5) * .4, rz: R() < .25 ? 3.1 : (R() - .5) * .5, e: 1.05 }), 2));
      plantar([1, 2, 3].map(Arvores.morta), espalhar(140, 13, 110, o => ({ ...o, e: .85 + R() * .7 }), 3));
      repetir(new THREE.DodecahedronGeometry(1, 0), pbr({ color: '#6b5c50', flatShading: true }), espalhar(260, 13, 90, o => ({ ...o, ex: .5 + R() * 2.4, ey: .4 + R() * 1.4, ez: .5 + R() * 2 }), 2));
      const torre = []; for (const a of [-1, 1]) for (const b of [-1, 1]) torre.push([Cil(.14, .2, 24), '#4d3a30', [a * 1.3, 12, b * 1.3], [b * -.05, 0, a * .05]]); for (let i = 0; i < 6; i++) torre.push([Cx(3.4 - i * .3, .15, .15), '#4d3a30', [0, 2 + i * 4, 1.4], [0, 0, i % 2 ? .6 : -.6]]); torre.push([Cx(10, .3, .3), '#4d3a30', [0, 21, 0]], [Cx(7, .3, .3), '#4d3a30', [0, 24, 0]]);
      repetir(juntar(torre), lam(), espalhar(24, 18, 60, o => ({ ...o, rz: (R() - .5) * 1, rx: (R() - .5) * .5 }), 8));
      // Viaduto partido sobre a pista
      const via = []; for (const l of [-1, 1]) via.push([Cx(3, 13, 3), '#756a60', [l * 13.5, 5, 0]], [Cx(14, 1.6, 10), '#81756a', [l * 15, 12, 0], [0, 0, l * -.12]], [Cil(.07, .07, 4), '#4d3a30', [l * 7, 11, 2], [0, 0, 1.2 * l]], [Cil(.07, .07, 4), '#4d3a30', [l * 7, 10.6, -3], [0, 0, .9 * l]]); arcos(juntar(via), lam(), [.18, .52, .82]);
      const pts = espalhar(64, 13, 70, o => ({ ...o, e: 1 + R() * 1.4 }), 2), fg = juntar([0, 1, 2].map(i => [new THREE.PlaneGeometry(3, 4.6).translate(0, 2.1, 0), '#fff', [0, 0, 0], [0, i * 1.05, 0]])); { const pl = new THREE.PlaneGeometry(3, 4.6).toNonIndexed().attributes.uv.array; fg.setAttribute('uv', new THREE.Float32BufferAttribute([...pl, ...pl, ...pl], 2)); }
      const mFogo = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        vertexShader: 'varying vec2 v;varying float f;void main(){v=uv;f=instanceMatrix[3].x*.7+instanceMatrix[3].z*.3;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 v;varying float f;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
          void main(){vec2 p=v;float a=n(vec2(p.x*4.+f,p.y*3.-t*2.6+f))*.6+n(vec2(p.x*9.-f,p.y*7.-t*4.4))*.4;float x=abs(p.x-.5+(a-.5)*.28*p.y)*2.;float c=1.-smoothstep(.0,.72*(1.-p.y*.85),x);c*=smoothstep(0.,.1,p.y)*smoothstep(1.,.3,p.y+a*.45);
          gl_FragColor=vec4((vec3(1.,.2,.03)*c+vec3(1.,.55,.12)*c*c+vec3(.6,.5,.3)*pow(c,5.))*2.1,1.);}` });
      repetir(fg, mFogo, pts, 1); anim.push(q => { mFogo.uniforms.t.value = q; });
      const fum = [], mf = new THREE.SpriteMaterial({ map: texBrilho(), color: '#1d1310', transparent: true, opacity: .55, depthWrite: false }); for (const o of pts.slice(0, 16)) for (let k = 0; k < 6; k++) { const s = new THREE.Sprite(mf); s.userData = { o, k }; g.add(s); fum.push(s); }
      anim.push(q => { for (const s of fum) { const { o, k } = s.userData, a = mod(q * .09 + k / 6, 1); s.position.set(o.x + a * 22, o.y + 3 + a * 58, o.z + a * 8); s.scale.setScalar(4 + a * 24); } });
    },
    neon() {
      const jan = [0, 1, 2].map(k => telaTextura(64, 256, (c) => { c.fillStyle = '#080818'; c.fillRect(0, 0, 64, 256); const cs = [['#3df2ff', '#2b6bff'], ['#ff2fa0', '#ffb1e6'], ['#a56bff', '#ffe48a']][k]; for (let j = 0; j < 42; j++) for (let i = 0; i < 8; i++) if (R() < .42) { c.fillStyle = cs[R() * 2 | 0]; c.globalAlpha = .35 + R() * .65; c.fillRect(3 + i * 7.6, 3 + j * 6, 5, 3); } c.globalAlpha = 1; c.fillStyle = cs[0]; c.fillRect(0, 0, 2, 256); c.fillRect(62, 0, 2, 256); }));
      for (const m of jan) { const mat = pbr({ color: '#222244', emissive: '#fff', emissiveMap: m, emissiveIntensity: 1.7, roughness: .35, metalness: .3 }); repetir(Cx(1, 1, 1).translate(0, .5, 0), mat, espalhar(75, 26, 180, o => ({ ...o, y: o.y - 3, ex: 11 + R() * 12, ez: 11 + R() * 12, ey: 25 + R() * R() * 130 }), 17)); repetir(Cil(1, 1, 1, 6).translate(0, .5, 0), mat, anel(22, 480, 700, o => ({ ...o, ex: 14 + R() * 18, ez: 14 + R() * 18, ey: 120 + R() * 220 }))); }
      const aro = juntar([[Tor(12.5, .28, 8, 6), '#ff2fa0', [0, 5, 0]], [Tor(13.3, .16, 8, 6), '#3df2ff', [0, 5, 0]]]); arcos(aro, basico({ vertexColors: true, fog: false, color: new THREE.Color(2.4, 2.4, 2.4) }), [.08, .1, .12, .14, .16, .42, .44, .46, .48, .74, .76, .78, .8]);
      const nomes = ['NITRO', 'TURBO+', '未来', 'VOLT', '2099', '速度']; nomes.forEach((n, i) => {
        const tx = telaTextura(256, 128, (c) => { c.fillStyle = '#0b0820'; c.fillRect(0, 0, 256, 128); c.strokeStyle = c.fillStyle = ['#3df2ff', '#ff2fa0', '#ffe48a'][i % 3]; c.lineWidth = 8; c.strokeRect(8, 8, 240, 112); c.font = '800 66px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 128, 68); });
        for (const f of [0, .5]) { const o = t.em((i / 6 / 2 + f + .03) * t.comp, (i % 2 ? 1 : -1) * 17), pl = add(new THREE.PlaneGeometry(12, 6), basico({ map: tx, side: THREE.DoubleSide, color: new THREE.Color(2, 2, 2) })); pl.position.set(o.x, o.y + 9, o.z); pl.rotation.y = o.rumo + Math.PI + (i % 2 ? .4 : -.4); const po = add(Cil(.2, .2, 14), pbr({ color: '#2a2850' })); po.position.set(o.x, o.y, o.z); }
      });
      const nave = repetir(juntar([[Cx(2, .7, 5), '#c9c6ff'], [Cx(1.5, .6, 2.2), '#1a1a3a', [0, .55, 0]], [Cx(1.9, .25, .2), '#ff2fa0', [0, 0, -2.6]], [Cx(1.9, .25, .2), '#ffffff', [0, 0, 2.6]]]), basico({ vertexColors: true }), Array.from({ length: 70 }, () => ({ x: 0, y: 0, z: 0 })), 1), dn = Array.from({ length: 70 }, (_, i) => ({ r: 110 + (i % 7) * 48, y: 32 + (i % 5) * 13, a: R() * 6.28, v: (i % 2 ? 1 : -1) * (.05 + R() * .05) }));
      anim.push(q => { dn.forEach((o, i) => { const a = o.a + q * o.v; _m.compose(new THREE.Vector3(Math.cos(a) * o.r, o.y, Math.sin(a) * o.r), _q.setFromEuler(_e.set(0, -a + (o.v > 0 ? 0 : Math.PI), 0)), new THREE.Vector3(1.4, 1.4, 1.4)); nave.setMatrixAt(i, _m); }); nave.instanceMatrix.needsUpdate = true; });
      const pla = add(Esf(150, 32, 24), basico({ color: '#6b2f9c', fog: false })); pla.position.set(-700, 430, -900); const an = add(new THREE.RingGeometry(190, 270, 64), basico({ color: '#ff9bd8', side: THREE.DoubleSide, transparent: true, opacity: .5, fog: false })); an.position.copy(pla.position); an.rotation.set(1.2, .4, 0);
    },
  };
  if (TEMAS[p.id]) TEMAS[p.id](); else MUNDOS[p.id].montar({ p, t, mec, R, g, add, anim, lam, basico, solido, chao, fita, tira, pose, naPista, repetir, lote, espalhar, anel, arcos, plantar, pedra, penhasco, montanha, cor, cor2, Cil, Esf, Cx, Cone, Tor, mVia, zero: new THREE.Matrix4().makeScale(0, 0, 0), curvaLivre: (x, z, m) => t.perto(x, z)[0] > m });

  // Largada
  const xad = telaTextura(256, 32, (c) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#111'; c.fillRect(i * 8, j * 8, 8, 8); } }), o0 = t.em(0);
  const lg = add(new THREE.PlaneGeometry(MEIA * 2, 2.4).rotateX(-Math.PI / 2), pbr({ map: xad })); lg.position.set(o0.x, o0.y + .07, o0.z); lg.rotation.y = o0.rumo;
  const faixa = telaTextura(1024, 128, (c) => { c.fillStyle = '#d92b1c'; c.fillRect(0, 0, 1024, 128); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) for (const x of [0, 896]) { c.fillStyle = (i + j) % 2 ? '#fff' : '#111'; c.fillRect(x + i * 16, j * 16, 16, 16); } c.fillStyle = '#fff'; c.font = 'italic 800 100px "Barlow Condensed",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LARGADA', 512, 70); });
  const portico = new THREE.Group(), pb = new THREE.Mesh(Cx(22, 2.6, .5), [0, 1, 2, 3].map(() => pbr({ color: '#d92b1c' })).concat([0, 1].map(() => basico({ map: faixa })))); pb.position.y = 7.4; portico.add(pb);
  for (const l of [-1, 1]) { const q = new THREE.Mesh(Cx(.7, 9.6, .7), pbr({ color: '#e9ecee' })); q.position.set(l * 10.6, 3.9, 0); portico.add(q); } portico.position.set(o0.x, o0.y, o0.z); portico.rotation.y = o0.rumo; g.add(portico);

  // Nitros e moedas: os espalhados pela pista e os que fazem parte de cada mecânica
  const itens = criarNitros(t, R).concat(mec ? mec.itens : []), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  // Itens nunca somem no cenário: cor própria acima do limiar do brilho, sem neblina, um clarão atrás e um pouco maiores de longe.
  // O brilho compensa a exposição de cada mundo, para ficar igual nos claros e nos escuros.
  const forteB = 1 / Math.sqrt(vis.cor.exp), aceso = (cor2, k) => ({ vertexColors: true, fog: false, emissive: cor2, emissiveIntensity: k * forteB });
  const deLonge = (n, cam) => cam ? clamp(Math.hypot(n.pos.x - cam.x, n.pos.z - cam.z) / 55, 1, 1.9) : 1;
  // Posição do item já com a altura dele e a vertical da pista naquele ponto; os que viajam no trem mudam a cada quadro
  const _p = {}, noAlto = n => { if (n.carro) t.em(n.s, n.d, n.pos); const q = n.pos; if (!t.d3) return q; const h = n.h || 0, e = q.uy < .3 ? 1 : 0; _p.x = q.x + q.ux * (h + e); _p.y = q.y + q.uy * (h + e) - e; _p.z = q.z + q.uz * (h + e); return _p; };
  const clarao = (l, rgb, tam, alto) => {
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { cor: { value: new THREE.Vector3(...rgb).multiplyScalar(forteB) }, tam: { value: tam } },
      vertexShader: 'varying vec2 v;varying float a;uniform float tam;void main(){v=uv*2.-1.;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float d=-c.z,e=length(instanceMatrix[0].xyz);c.xy+=position.xy*tam*e*(1.+d*.007);c.z+=.4;a=smoothstep(2.,9.,d)*smoothstep(420.,240.,d);gl_Position=projectionMatrix*c;}',
      fragmentShader: 'varying vec2 v;varying float a;uniform vec3 cor;void main(){float r=length(v);if(r>1.)discard;float n=pow(1.-r,2.6),e=max(0.,1.-abs(v.x)*14.)*max(0.,1.-abs(v.y))+max(0.,1.-abs(v.y)*14.)*max(0.,1.-abs(v.x));gl_FragColor=vec4(cor*(n+e*.35*(1.-r))*a,1.);}' }), l.length);
    m.frustumCulled = false; m.renderOrder = 4; g.add(m);
    return { m, por: (i, n) => m.setMatrixAt(i, n ? _m.makeTranslation((n = noAlto(n)).x, n.y + alto, n.z) : zero) };
  };
  // Nitro simples: um cilindro azul. Duplo: dois cilindros laranja lado a lado.
  const garrafa = (c, x) => [[Cil(.34, .34, 1.1, 16), c, [x, 0, 0]], [Cil(.35, .35, .22, 16), '#ffffff', [x, .1, 0]], [Esf(.34, 16, 8), c, [x, .55, 0], [0, 0, 0], [1, .6, 1]], [Cil(.1, .1, .3), '#dfe6ea', [x, .85, 0]], [Cx(.4, .08, .12), '#d92b1c', [x, 1, 0]]];
  for (const [vale, geo, brilho, halo] of [[1, juntar(garrafa('#12a9e8', 0)), '#0a8fd8', [.05, 1.1, 2.2]], [2, juntar([...garrafa('#ff8a14', -.42), ...garrafa('#ff8a14', .42)]), '#e06400', [2.6, .95, .08]]]) {
    const l = itens.filter(n => n.vale === vale), mi = new THREE.InstancedMesh(geo, pbr({ ...aceso(brilho, 2.4), shininess: 100 }), l.length), cl = clarao(l, vale > 1 ? [1.5, .6, .06] : [.05, .75, 1.6], vale > 1 ? 5.4 : 4.4, 1.2), ha = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2), basico({ map: texBrilho(), color: new THREE.Color(...halo), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), l.length);
    mi.frustumCulled = ha.frustumCulled = false; g.add(mi, ha);
    anim.push((q, dt, cam) => { l.forEach((n, i) => { if (n.volta > q || n.fora) { mi.setMatrixAt(i, zero); ha.setMatrixAt(i, zero); cl.por(i); return; } const { x, y, z } = noAlto(n), e = 1.2 * deLonge(n, cam); cl.por(i, n); _m.compose(new THREE.Vector3(x, y + 1.05 * e / 1.2 + Math.sin(q * 3 + i) * .14, z), _q.setFromEuler(_e.set(.25, vale > 1 ? n.pos.rumo + Math.sin(q * 2 + i) * .5 : q * 2.4 + i, 0)), new THREE.Vector3(e, e, e)); mi.setMatrixAt(i, _m); ha.setMatrixAt(i, _m.makeTranslation(x, y + .12, z)); }); mi.instanceMatrix.needsUpdate = ha.instanceMatrix.needsUpdate = cl.m.instanceMatrix.needsUpdate = true; });
  }

  // Moedas em filas que serpenteiam
  const moedas = criarMoedas(t, R).filter(m => !itens.some(n => Math.abs(mod(n.s - m.s + t.comp / 2, t.comp) - t.comp / 2) < 3.5 && Math.abs(n.d - m.d) < 2.4)).concat(mec ? mec.moedas : []);
  const mm2 = new THREE.InstancedMesh(juntar([[Cil(.5, .5, .1, 22).rotateX(Math.PI / 2), '#f0b429'], [Cil(.36, .36, .13, 22).rotateX(Math.PI / 2), '#ffd668']]), pbr({ ...aceso('#ffa310', .72), metalness: .55, roughness: .25 }), moedas.length), clM = clarao(moedas, [1.25, .72, .1], 2.7, .9); mm2.frustumCulled = false; g.add(mm2);
  anim.push((q, dt, cam) => { moedas.forEach((n, i) => { if (n.volta > q || n.fora) { clM.por(i); return mm2.setMatrixAt(i, zero); } const { x, y, z } = noAlto(n), e = 1.12 * deLonge(n, cam); clM.por(i, n); _m.compose(new THREE.Vector3(x, y + .3 + .6 * e, z), _q.setFromEuler(_e.set(0, q * 4 + i * .4, 0)), new THREE.Vector3(e, e, e)); mm2.setMatrixAt(i, _m); }); mm2.instanceMatrix.needsUpdate = clM.m.instanceMatrix.needsUpdate = true; });
  // Quem dá a largada, num pódio ao lado da pista
  const moca = criarLargadora(p.id), om = t.em(6, -(MURO + 1.35)); moca.g.position.set(om.x, om.y + .75, om.z); moca.g.rotation.y = om.rumo + Math.PI + .55; g.add(moca.g);

  // Clima: partículas em volta da câmera
  if (p.clima) {
    const n = 900, C = [70, 34, 70], f = new THREE.BufferGeometry(), q = new Float32Array(n * 3), c = new Float32Array(n * 3), cs = { neve: ['#ffffff'], cinza: ['#ff8a3a', '#a08f83', '#a08f83'], chuva: ['#7fa8ff', '#ff8fd8'], confete: ['#ff5f9e', '#ffd23f', '#59c8f0', '#ffffff'], polen: ['#fff3a8', '#e6ffb0'] }[p.clima], vy = { neve: 5, cinza: 2.4, chuva: 34, confete: 3, polen: .3 }[p.clima];
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) q[i * 3 + k] = R() * C[k]; cor.set(cs[i % cs.length]).toArray(c, i * 3); }
    f.setAttribute('position', new THREE.BufferAttribute(q, 3)); f.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const pts = new THREE.Points(f, new THREE.PointsMaterial({ color: new THREE.Color().setScalar({ cinza: 2.2, chuva: 1.3, polen: 2 }[p.clima] || 1), size: p.clima === 'chuva' ? .12 : p.clima === 'confete' ? .13 : .2, vertexColors: true, transparent: true, opacity: .85, depthWrite: false, map: p.clima === 'confete' ? null : texBrilho() })); g.add(pts); pts.frustumCulled = false;
    anim.push((tq2, dt, cam) => { for (let i = 0; i < n; i++) { q[i * 3 + 1] -= vy * dt; q[i * 3] += Math.sin(tq2 + i) * dt * 1.5; for (let k = 0; k < 3; k++) { const b = cam.getComponent(k) - C[k] / 2; q[i * 3 + k] = b + mod(q[i * 3 + k] - b, C[k]); } } f.attributes.position.needsUpdate = true; });
  }
  const dirLuz = dirSol.clone(); dirLuz.y = Math.max(dirLuz.y, .42); dirLuz.normalize();
  const sol = new THREE.DirectionalLight(p.luz[0], p.luz[1] * ({ praia: 1.9, canion: 1.8, doce: 1.35, gelo: 1.3, apocalipse: 1.25, trem: 1.7, floresta: 1.6, vulcao: 1.3, carnaval: 1.9, orbital: 1.7, geleira: 1.5, submerso: 1.8, fabrica: 1.5, ilhas: 1.3 }[p.id] || 1.15)), sc = sol.shadow.camera; sc.left = sc.bottom = -52; sc.right = sc.top = 52; sc.near = 20; sc.far = 420; sc.updateProjectionMatrix(); sol.shadow.bias = -.0003; sol.shadow.normalBias = .07; g.add(sol, sol.target);
  const ex = new THREE.Vector3(0, 1, 0).cross(dirLuz).normalize(), ey = dirLuz.clone().cross(ex), pa = new THREE.Vector3();
  const seguir = (x, y, z, res) => { // a sombra acompanha o carro em passos de um texel, sem tremer
    const tx = 104 / (res || 1024); pa.set(x, y, z); const a = pa.dot(ex), b = pa.dot(ey); pa.addScaledVector(ex, Math.round(a / tx) * tx - a).addScaledVector(ey, Math.round(b / tx) * tx - b); sol.target.position.copy(pa); sol.position.copy(pa).addScaledVector(dirLuz, 220);
  };
  g.add(new THREE.HemisphereLight(p.amb[0], p.amb[1], p.amb[2] * .22));

  // Instanciamento procedural: vegetação e pedrinhas geradas em células ao redor do carro.
  // A mesma célula sempre dá o mesmo resultado, então nada precisa ficar guardado.
  const campo = (() => {
    const CEL = 18, LADO = 9, POR = 44, tufo = (n, alt2, larg, inc) => { const v = [], no = []; for (let i = 0; i < n; i++) { const a = i * 2.4, r = .12 * (i % 3), cx = Math.cos(a) * r, cz = Math.sin(a) * r, dx = Math.cos(a + 1.57) * larg, dz = Math.sin(a + 1.57) * larg, h = alt2 * (.65 + .35 * ((i * 7) % 5) / 4); v.push(cx - dx, 0, cz - dz, cx + dx, 0, cz + dz, cx + Math.cos(a) * inc, h, cz + Math.sin(a) * inc); for (let k = 0; k < 3; k++) no.push(Math.cos(a) * .3, .95, Math.sin(a) * .3); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)); return q; };
    const C = { praia: [tufo(9, .62, .045, .24), ['#66803a', '#7f9248', '#4f6a30'], 1, 3.6], canion: [tufo(8, .6, .03, .3), ['#c79a55', '#a8803f', '#8f8a45'], 1], doce: [tufo(7, .55, .06, .16), ['#ff9cc8', '#9fe6d0', '#ffe08a', '#c9a6ff'], 1], gelo: [tufo(7, .5, .03, .16), ['#e4f1f8', '#b9d6e4', '#8fb4a8'], 1], apocalipse: [new THREE.DodecahedronGeometry(.2, 0), ['#5e5046', '#453a33', '#77675a'], 0], neon: [new THREE.OctahedronGeometry(.16).scale(.6, 1.9, .6), ['#3df2ff', '#ff2fa0', '#a56bff'], 0] }[p.id] || MUNDOS[p.id].campo?.(tufo);
    if (!C) return { m: new THREE.Object3D(), densidade: 0, atualizar() {} };
    const mat = p.neon ? basico({ color: new THREE.Color(1.8, 1.8, 1.8) }) : pbr({ side: THREE.DoubleSide, roughness: .85 }, { vento: C[2] }), N = LADO * LADO * POR, m = new THREE.InstancedMesh(C[0], mat, N); m.setColorAt(0, cor.set('#fff')); m.frustumCulled = false; m.receiveShadow = true; m.layers.set(1); g.add(m); const dono = new Array(LADO * LADO).fill(''), nada = new THREE.Matrix4().makeScale(0, 0, 0);
    return { m, densidade: 1, atualizar(x, z) {
      m.visible = this.densidade > 0; if (!m.visible) return; m.count = LADO * LADO * Math.round(POR * this.densidade); const ci = Math.floor(x / CEL), cj = Math.floor(z / CEL), meio = LADO >> 1; let mudou = 0;
      for (let i = ci - meio; i <= ci + meio; i++) for (let j = cj - meio; j <= cj + meio; j++) {
        const vaga = mod(i, LADO) * LADO + mod(j, LADO), nome = i + ',' + j; if (dono[vaga] === nome) continue; if (mudou++ > 11 && dono[vaga]) continue; dono[vaga] = nome;
        for (let k = 0; k < POR; k++) { const n = k * LADO * LADO + vaga, a = hash2(i * 7.3 + k, j * 3.1 + k * 1.7), b = hash2(i * 2.9 + k * 3.3, j * 9.7 + k), px = (i + a) * CEL, pz = (j + b) * CEL; let ok = ruido(px / 22 + 50, pz / 22 + 50) > .33 && t.perto(px, pz)[0] > MURO + 1.1, py = 0; if (ok) { py = chao(px, pz); ok = !C[3] || py > C[3]; }
          if (!ok) { m.setMatrixAt(n, nada); continue; } const e = .6 + a * b * 1.5 + (k % 5) * .1; _m.compose(new THREE.Vector3(px, py - .03, pz), _q.setFromEuler(_e.set(0, a * 40, 0)), new THREE.Vector3(e, e, e)); m.setMatrixAt(n, _m); m.setColorAt(n, cor.set(C[1][k % C[1].length])); }
      }
      if (mudou) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    } };
  })();
  return { grupo: g, tracado: t, mec, itens, moedas, moca, matCeu, sol, dirSol, seguir, campo, arvores, animar: (q, dt, cam) => { for (const f of anim) f(q, dt, cam); } };
}
