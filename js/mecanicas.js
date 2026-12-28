// O que cada mundo novo faz com a pista e com os carros: loopings, pista girada, vãos, rotas alternativas,
// trem, rampas, esteiras, prensas, maré, vento, raios, gelo que racha e lava. Só regras: o desenho fica em mundos.js.
// Tudo é medido em coordenadas da pista: s = distância, d = lado (direita positiva), h = altura sobre o asfalto.
const q5 = x => { x = clamp(x, 0, 1); return x * x * x * (10 - 15 * x + 6 * x * x); }, q5a = x => x <= 0 || x >= 1 ? 0 : 30 * x * x * (1 - x) * (1 - x), q5b = x => x <= 0 || x >= 1 ? 0 : 60 * x * (1 - x) * (1 - 2 * x);

// Trechos especiais de cada mundo, do mais exigente ao mais simples. n = nível (0 a 7), len em metros.
// opc: pode faltar se o circuito não tiver espaço. lim: curva máxima aceita no trecho.
const TRECHOS = {
  trem: n => [{ tipo: 'trem', len: 400, lim: .0085 }, { tipo: 'trem', len: 400, lim: .0095, opc: 1 }],
  floresta: n => [{ tipo: 'tronco', len: 120, lim: .02 }, { tipo: 'folha', len: 130, lim: .008 }, { tipo: 'folha', len: 130, lim: .01 }, { tipo: 'orvalho', len: 70 + n * 4, lim: .03 }, { tipo: 'tronco', len: 90, lim: .02 }, { tipo: 'orvalho', len: 70, lim: .03 }, { tipo: 'folha', len: 130, lim: .011, opc: 1 }, { tipo: 'orvalho', len: 70, lim: .03, opc: 1 }, { tipo: 'tronco', len: 80, lim: .025, opc: 1 }],
  vulcao: n => [{ tipo: 'rota', len: 430, A: 30, Lt: 135, regra: 'ultima', alto: 3, lim: .0085, baixo: 1 }, { tipo: 'lava', len: 70 + n * 3, desde: 2, lim: .012 }, { tipo: 'lava', len: 70 + n * 3, desde: 3, lim: .014 }, { tipo: 'lava', len: 60, desde: 2, lim: .014, opc: 1 }],
  carnaval: n => [],
  orbital: n => [{ tipo: 'rolo', len: 330, lim: .009 }, { tipo: 'loop', len: 180, R: 27, off: 11.5, lim: .0095 }, { tipo: 'salto', len: 190, vao: 62 + n * 2, g: 9, lim: .008 }, { tipo: 'leve', len: 170, lim: .013 }, { tipo: 'salto', len: 190, vao: 56, g: 9, lim: .011, opc: 1 }, { tipo: 'pesada', len: 110, lim: .02, opc: 1 }],
  geleira: n => [{ tipo: 'rota', len: 450, A: 36, Lt: 140, regra: 'escolha', alto: 1.5, ripa: 4.5, lim: .008 }, { tipo: 'racha', len: 110 + n * 4, lim: .012 }, { tipo: 'racha', len: 110, lim: .016, opc: 1 }],
  submerso: n => [{ tipo: 'mare', len: 300, fase: 0, lim: .011 }, { tipo: 'mare', len: 280, fase: .5, lim: .014 }, { tipo: 'mare', len: 250, fase: .25, lim: .016, opc: 1 }],
  fabrica: n => [{ tipo: 'loop', len: 170, R: 19, off: 10.8, lim: .0095 }, { tipo: 'prensa', len: 90, lim: .009 }, { tipo: 'esteira', len: 90, lim: .012 }, { tipo: 'esteira', len: 90, lim: .014 }, { tipo: 'blocos', len: 100, lim: .011 }, { tipo: 'prensa', len: 90, lim: .012, opc: 1 }, { tipo: 'blocos', len: 100, lim: .013, opc: 1 }, { tipo: 'esteira', len: 90, lim: .016, opc: 1 }, ...(n > 4 ? [{ tipo: 'loop', len: 170, R: 19, off: 10.8, lim: .011, opc: 1 }] : [])],
  ilhas: n => [{ tipo: 'ponte', len: 150 + n * 6, lim: .01 }, { tipo: 'ponte', len: 140, lim: .013 }, { tipo: 'raio', len: 60, lim: .012 }, { tipo: 'raio', len: 60, lim: .014 }, { tipo: 'ponte', len: 120, lim: .015, opc: 1 }, { tipo: 'raio', len: 60, lim: .016, opc: 1 }, { tipo: 'raio', len: 60, lim: .016, opc: 1 }],
};

// Recebe a linha do circuito (pontos a cada ~3 m) e devolve o traçado com os trechos especiais já encaixados.
function moldarTracado(P, p) {
  const V = THREE.Vector3, R = sorteador(p.semente * 37 + p.n * 5 + 3), trechos = []; let N = P.length; P = P.map(q => q.clone());
  const plano = () => { const l = P.length, k = P.map((q, i) => { const a = P[mod(i - 1, l)], b = P[(i + 1) % l], u = [q.x - a.x, q.z - a.z], v = [b.x - q.x, b.z - q.z]; return Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]) / Math.hypot(...v); }); return k.map((_, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += k[mod(i + j, l)]; return Math.abs(s / 7); }); };
  const K0 = plano(), ocup = new Uint8Array(N), dx = P[0].distanceTo(P[1]) || 3, ym = Math.min(...P.map(q => q.y)), dirP = i => P[mod(i + 1, N)].clone().sub(P[mod(i - 1, N)]).setY(0).normalize(), longe = (x, z, i, m) => { for (let j = 0; j < N; j++) { const a = Math.abs(j - i); if (Math.min(a, N - a) > 48 && Math.hypot(P[j].x - x, P[j].z - z) < m) return false; } return true; };
  let faltou = 0;
  for (const o of (TRECHOS[p.id] || (() => []))(p.n)) {
    const n = Math.round(o.len / dx); let melhor = null;
    for (let i = 34; i < N - n - 22; i += 3) {
      let m = 0, livre = 1; for (let j = i - 5; j <= i + n + 5; j++) { if (ocup[j]) { livre = 0; break; } m = Math.max(m, K0[j]); } if (!livre || m > o.lim) continue;
      let nota = m + R() * .0012 + (o.baixo ? (P[i + (n >> 1)].y - ym) * .0006 : 0), lado = R() < .5 ? 1 : -1;
      if (o.tipo === 'rota' || o.tipo === 'trem') { // o que sai da pista não pode encostar em outro trecho
        const a = o.tipo === 'rota' ? o.A : 48, serve = l => { for (const f of o.tipo === 'rota' ? [.3, .4, .5, .6, .7] : [0, 1]) { const j = i + Math.round(n * f), t = dirP(j), s = o.tipo === 'trem' ? (f ? l : -l) : l, x = P[j].x - t.z * a * s, z = P[j].z + t.x * a * s; if (Math.hypot(x, z) > 430 || !longe(x, z, j, 34)) return false; } return true; };
        if (!serve(lado)) { lado = -lado; if (!serve(lado)) continue; }
      }
      if (!melhor || nota < melhor.nota) melhor = { nota, i, lado };
    }
    if (!melhor) { if (!o.opc) faltou++; continue; }
    for (let j = melhor.i - 6; j <= melhor.i + n + 6; j++) ocup[j] = 1; trechos.push({ ...o, i0: melhor.i, i1: melhor.i + n, lado: melhor.lado, acaso: R() });
  }
  trechos.sort((a, b) => a.i0 - b.i0);
  // Relevo próprio: mergulhos da maré e trechos planos
  const fundo = ym - 5.5; for (const o of trechos) {
    if (o.tipo === 'mare') { const b = Math.round(85 / dx); for (let i = o.i0; i <= o.i1; i++) P[i].y = lerp(P[i].y, fundo, Math.min(q5((i - o.i0) / b), q5((o.i1 - i) / b))); }
    if (o.tipo === 'loop') { const c = o.i0 + o.i1 >> 1, w = c - o.i0; for (let i = o.i0; i <= o.i1; i++) P[i].y = lerp(P[c].y, P[i].y, q5((Math.abs(i - c) - 8) / (w - 8))); }
  }
  // Pista girada em torno do próprio eixo
  const giro = new Float32Array(N), baseY = P.map(q => q.y); let U = null;
  for (const o of trechos) if (o.tipo === 'rolo') { const b = Math.round(95 / dx); for (let i = o.i0; i <= o.i1; i++) giro[i] = o.lado * Math.PI * (q5((i - o.i0) / b) + q5((i - o.i1 + b) / b)); }
  // Loopings entram no meio do trecho: a pista desvia para um lado, dá a volta no ar e sai do outro
  let g = [...giro], by = [...baseY], cima = new Array(N).fill(null);
  for (const o of [...trechos].reverse()) if (o.tipo === 'loop') {
    const c = o.i0 + o.i1 >> 1, w = c - o.i0, f = dirP(c), r = new V(-f.z, 0, f.x), l = o.lado, C = P[c].clone();
    for (let j = 0; j <= w; j++) { const q = o.off * l * q5(1 - j / w); if (j) P[c - j].addScaledVector(r, -q); P[c + j].addScaledVector(r, q); }
    const n = Math.round(Math.hypot(6.2832 * o.R, 2 * o.off) / dx), volta = [], vc = []; for (let k = 0; k < n; k++) { const t = k / n * 6.28319; volta.push(C.clone().addScaledVector(f, Math.sin(t) * o.R).addScaledVector(r, o.off * l * (2 * smooth(0, 1, k / n) - 1)).add(new V(0, o.R * (1 - Math.cos(t)), 0))); vc.push(new V(0, Math.cos(t), 0).addScaledVector(f, -Math.sin(t))); }
    P.splice(c, 0, ...volta); cima.splice(c, 0, ...vc); g.splice(c, 0, ...volta.map(() => 0)); by.splice(c, 0, ...volta.map(() => C.y));
    for (const q of trechos) { if (q === o) { q.c0 = c; q.c1 = c + n; q.i1 += n; } else if (q.i0 > c) { q.i0 += n; q.i1 += n; if (q.c0) { q.c0 += n; q.c1 += n; } } }
  }
  N = P.length; const T = P.map((q, i) => P[(i + 1) % N].clone().sub(P[mod(i - 1, N)]).normalize()), comp = P.reduce((a, q, i) => a + q.distanceTo(P[(i + 1) % N]), 0), ds = comp / N;
  U = T.map((t, i) => { const u = cima[i] ? cima[i].clone() : new V(0, 1, 0); u.addScaledVector(t, -u.dot(t)).normalize(); return g[i] ? u.applyAxisAngle(t, g[i]) : u; });
  const L = T.map((t, i) => new V().crossVectors(t, U[i])), k0 = T.map((_, i) => T[(i + 1) % N].clone().sub(T[mod(i - 1, N)]).dot(L[i]) / (2 * ds)), K = k0.map((_, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += k0[mod(i + j, N)]; return s / 7; });
  for (const o of trechos) { o.s0 = o.i0 * ds; o.s1 = o.i1 * ds; if (o.c0) { o.l0 = o.c0 * ds; o.l1 = o.c1 * ds; } }

  // Rota alternativa: sai da pista principal, corre ao lado e volta. desvio(s) = [lado, inclinação, curva, subida]
  const rota = trechos.find(o => o.tipo === 'rota') || null, nada = [0, 0, 0, 0], dv = [0, 0, 0, 0];
  const desvio = s => {
    if (!rota) return nada; s = mod(s, comp) - rota.s0; const len = rota.s1 - rota.s0; if (s <= 0 || s >= len) return nada; const e = rota.Lt, A = rota.A * rota.lado, fim = s > len / 2, x = (fim ? len - s : s) / e, z = fim ? -1 : 1;
    dv[0] = A * q5(x); dv[1] = A * q5a(x) / e * z; dv[2] = A * q5b(x) / (e * e); dv[3] = rota.alto * q5((x - .6) / .4);
    if (rota.ripa) { const a = clamp((s - e * .8) / 50, 0, 1) * clamp((len - e * .8 - s) / 50, 0, 1), w = 6.2832 / 118, j = q5(a); dv[0] += rota.ripa * j * Math.sin(s * w); dv[1] += rota.ripa * j * w * Math.cos(s * w); dv[2] -= rota.ripa * j * w * w * Math.sin(s * w); }
    return dv;
  };
  const em = (s, d = 0, o = {}, lado = 0) => {
    const f = mod(s, comp) / ds, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f), A = P[i], B = P[j], X = T[i], Y = T[j], M = U[i], W = U[j];
    let tx = lerp(X.x, Y.x, t), ty = lerp(X.y, Y.y, t), tz = lerp(X.z, Y.z, t), l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l;
    let ux = lerp(M.x, W.x, t), uy = lerp(M.y, W.y, t), uz = lerp(M.z, W.z, t); l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
    let rx = ty * uz - tz * uy, ry = tz * ux - tx * uz, rz = tx * uy - ty * ux; o.k = lerp(K[i], K[j], t); o.estica = 1; let alto = 0;
    if (lado && rota) { const v = desvio(s); if (v !== nada) { const a = 1 - v[0] * o.k, e = Math.hypot(a, v[1]); alto = v[3]; d += v[0]; o.estica = e; o.k = o.k / a + v[2] / (e * e); const nx = (tx * a + rx * v[1]) / e, ny = (ty * a + ry * v[1]) / e, nz = (tz * a + rz * v[1]) / e; d -= v[0]; const cx = rx * v[0], cy = ry * v[0], cz = rz * v[0]; tx = nx; ty = ny; tz = nz; rx = ty * uz - tz * uy; ry = tz * ux - tx * uz; rz = tx * uy - ty * ux; o.x = lerp(A.x, B.x, t) + cx + rx * d + ux * alto; o.y = lerp(A.y, B.y, t) + cy + ry * d + uy * alto; o.z = lerp(A.z, B.z, t) + cz + rz * d + uz * alto; return fim(); } }
    o.x = lerp(A.x, B.x, t) + rx * d; o.y = lerp(A.y, B.y, t) + ry * d; o.z = lerp(A.z, B.z, t) + rz * d; return fim();
    function fim() { o.rx = rx; o.ry = ry; o.rz = rz; o.ux = ux; o.uy = uy; o.uz = uz; o.tx = tx; o.ty = ty; o.tz = tz; o.rumo = Math.atan2(tx, tz); o.rampa = Math.asin(clamp(ty, -1, 1)); return o; }
  };
  // Pontos de apoio do terreno: a pista (sem a parte alta dos loopings) e a rota alternativa
  const solo = P.map((q, i) => ({ x: q.x, y: by[i], z: q.z, i })); if (rota) for (let s = rota.s0 + 20; s < rota.s1 - 20; s += 3) { const o = em(s, 0, {}, 1); solo.push({ x: o.x, y: o.y, z: o.z, i: Math.floor(s / ds) }); }
  for (const o of trechos) if (o.tipo === 'trem') { // o trilho entra por um lado, segue na faixa e sai pelo outro
    o.s0 = o.i0 * ds; o.s1 = o.i1 * ds; const f = o.lado * 4.3; o.dDe = s => { const u = s - o.s0, w = o.s1 - s; return u < TREM.vira ? lerp(-o.lado * TREM.sai, f, smooth(0, 1, u / TREM.vira)) : w < TREM.vira ? lerp(o.lado * TREM.sai, f, smooth(0, 1, w / TREM.vira)) : f; };
    for (let s = o.s0; s <= o.s1; s += 3) { const d = o.dDe(s); if (Math.abs(d) > 11) { const q = em(s, d); solo.push({ x: q.x, y: q.y + .45, z: q.z, i: Math.floor(s / ds) }); } }
  }
  const perto = (x, z) => { let m = 1e9, k = 0; for (let i = 0; i < solo.length; i++) { const a = x - solo[i].x, b = z - solo[i].z, d = a * a + b * b; if (d < m) { m = d; k = i; } } return [Math.sqrt(m), solo[k].i, solo[k].y]; };
  const t = { P, T, U, K, N, comp, ds, em, perto, trechos, rota, desvio, d3: 1, faltou, fundo, vaos: [] };
  for (const o of trechos) if (o.tipo === 'salto') { o.r0 = o.s0 + 34; o.r1 = o.r0 + 17; o.v1 = o.r1 + o.vao; t.vaos.push([o.r1, o.v1]); } else if (o.tipo === 'ponte') { o.p0 = o.s0 + 12; o.p1 = o.s1 - 12; }
  t.noVao = s => t.vaos.some(v => s > v[0] && s < v[1]);
  // Onde moedas e nitros comuns não entram
  t.livre = s => { s = mod(s, comp); return !trechos.some(o => ['trem', 'rota', 'salto', 'folha', 'loop', 'prensa', 'blocos', 'esteira', 'lava', 'raio', 'racha'].includes(o.tipo) && s > o.s0 - 12 && s < o.s1 + 8); };
  return t;
}

const TREM = { vel: 27, vagao: 12.6, n: 8, alto: 3.3, larg: 4.4, rampa: 12, sai: 48, vira: 92 };

// Estado vivo das mecânicas de uma corrida
function criarMecanica(p, t) {
  if (!t.d3) return null;
  const R = sorteador(p.semente * 91 + p.n * 13 + 1), L = t.comp, m = { zonas: [], solidos: [], pisos: [], moedas: [], itens: [], trens: [], celulas: [], alegorias: [], prensas: [], blocos: [], raios: [], folhas: [], gotas: [], mares: [], tempo: 0, dt: 1 / 60, volta: 1, voltas: p.voltas, g: 24, mare: 0 };
  const rel = (a, b) => mod(a - b + L / 2, L) - L / 2, zona = (tipo, s0, s1, d0, d1, o = {}) => { const z = { tipo, s0, s1, d0, d1, ativa: true, ...o }; m.zonas.push(z); return z; }, moeda = (s, d, h = 0, rota = 0, o = {}) => { const n = { s: mod(s, L), d, h, rota, volta: 0, ...o }; m.moedas.push(n); return n; }, nitro = (s, d, vale, h = 0, rota = 0) => { const n = { s: mod(s, L), d, h, rota, vale, volta: 0 }; m.itens.push(n); return n; };
  m.rel = rel; m.ladeira = p.id === 'carnaval' ? 15 : 7;
  for (const o of t.trechos) {
    const { s0, s1, lado, tipo } = o, meio = (s0 + s1) / 2;
    if (tipo === 'trem') { // entra por um lado, corre na faixa por um tempo e sai cruzando a pista
      const per = 19 - p.n * .3, tr = { o, s0, s1, lado, faixa: lado * 4.3, per, atraso: m.trens.length * 7 + 5 + o.acaso * 4, carros: [], moedas: [], cabeca: -1e9 };
      tr.dDe = o.dDe;
      tr.total = TREM.n * TREM.vagao + TREM.rampa; for (let i = 0; i <= TREM.n; i++) { const ramp = i === TREM.n, c = { i, l: ramp ? TREM.rampa : TREM.vagao, w: TREM.larg, s: 0, d: 0, dentro: false, solido: !ramp, vs: TREM.vel, tipo: 'trem', topo: ramp ? x => TREM.alto * clamp(x * 1.06, 0, 1) : () => TREM.alto }; tr.carros.push(c); m.pisos.push(c); if (!ramp && i) { const n = moeda(0, 0, TREM.alto, 0, { fora: 1 }); n.carro = c; tr.moedas.push(n); } } m.trens.push(tr);
      for (let i = 0; i < 6; i++) moeda(s0 + 130 + i * 20, -tr.faixa); nitro(meio, -tr.faixa, 1);
    } else if (tipo === 'folha') { // rampa em meia pista, com prêmio no ar
      const d = lado * 4.3, f = { s: s0 + 30, d, l: 19, w: 7.4, vs: 0, solido: false, tipo: 'folha', dentro: true, topo: x => 3.4 * x * x * (3 - 2 * x) * .55 + 3.4 * x * .45 }; m.pisos.push(f); m.folhas.push(f); for (let i = 0; i < 5; i++) moeda(s0 + 48 + i * 11, d, 4.2 + 2.2 * Math.sin((i + 1) / 6 * 3.14)); nitro(s0 + 76, d, 2, 5.4);
    } else if (tipo === 'orvalho') { let d = (R() - .5) * 8; for (let s = s0 + 8; s < s1 - 6; s += 11 + R() * 7) { const r = 2.1 + R() * 1.1; m.gotas.push({ s, d, r }); zona('liso', s - r, s + r, d - r, d + r); d = clamp(d + (R() < .5 ? -1 : 1) * (4 + R() * 5), -6.4, 6.4); } }
    else if (tipo === 'tronco') for (let i = 0; i < 6; i++) moeda(s0 + 18 + i * 8, Math.sin(i * .7) * 3);
    else if (tipo === 'lava') zona('lava', s0 + 12, s1 - 12, lado > 0 ? .6 : -MURO, lado > 0 ? MURO : -.6, { desde: o.desde, ativa: false });
    else if (tipo === 'rota') {
      if (o.regra === 'ultima') { m.fecho = o; for (let i = 0; i < 6; i++) moeda(s0 + 165 + i * 9, Math.sin(i * .8) * 2.5, 0, 1); nitro(meio + 30, 0, 2, 0, 1); for (let i = 0; i < 6; i++) moeda(s0 + 165 + i * 9, Math.sin(i * .8) * 3, 0, 0); }
      else { rachar(o.s0 + 95, o.s1 - 95, 1); for (let i = 0; i < 8; i++) moeda(s0 + 150 + i * 14, Math.sin(i) * 3.4, 0, 0); nitro(meio, 0, 2, 0, 0); for (let i = 0; i < 6; i++) moeda(s0 + 170 + i * 12, 0, 0, 1); nitro(meio + 40, 2, 1, 0, 1); }
    } else if (tipo === 'racha') rachar(s0 + 6, s1 - 6, .7);
    else if (tipo === 'salto') { m.pisos.push({ s: (o.r0 + o.r1) / 2, d: 0, l: o.r1 - o.r0, w: 21, vs: 0, solido: false, tipo: 'rampa', dentro: true, vao: o, topo: x => 3.2 * x * x * .5 + 3.2 * x * .5 }); zona('turbo', o.r0 - 22, o.r0, -MURO, MURO, { forte: .6 }); for (let i = 0; i < 6; i++) moeda(o.r1 + 8 + i * (o.vao - 6) / 6, 0, 3.4 + 2.6 * Math.sin((i + 1) / 7 * 3.14)); }
    else if (tipo === 'loop') for (let i = 0; i < 6; i++) moeda(lerp(o.l0, o.l1, .2 + i * .12), 0);
    else if (tipo === 'leve') { zona('leve', s0, s1, -MURO, MURO); for (let i = 0; i < 4; i++) { const s = s0 + 26 + i * 36; m.pisos.push({ s, d: 0, l: 13, w: 21, vs: 0, solido: false, tipo: 'lombada', dentro: true, topo: x => 1.25 * Math.sin(Math.min(x, .62) / .62 * 1.5708) ** 2 }); moeda(s + 16, (i % 2 ? 1 : -1) * 2.5, 1.6); } }
    else if (tipo === 'pesada') zona('pesada', s0, s1, -MURO, MURO);
    else if (tipo === 'mare') { const c = zona('corrente', s0 + 66, s1 - 66, -7.5, 7.5, { ativa: false }); m.mares.push({ o, c, s0: s0 + 40, s1: s1 - 40 }); }
    else if (tipo === 'esteira') { const troca = p.n > 2 && R() < .5, a = zona(lado > 0 ? 'turbo' : 'freio', s0 + 8, s1 - 8, .5, 8.3, { esteira: 1, troca }), b = zona(lado > 0 ? 'freio' : 'turbo', s0 + 8, s1 - 8, -8.3, -.5, { esteira: 1, troca }); for (let i = 0; i < 6; i++) moeda(s0 + 12 + i * 12, lado * 4.4); m.esteiras = (m.esteiras || []).concat([[a, b]]); }
    else if (tipo === 'prensa') for (let i = 0; i < 2; i++) { const pr = { s: s0 + 28 + i * 40, d: (i ? -1 : 1) * lado * 4.4, l: 7, w: 7.6, vs: 0, solido: true, tipo: 'prensa', dentro: true, fase: i * .5 + o.acaso, per: 3.1 - p.n * .08, baixa: 0, topo: () => 6 }; m.prensas.push(pr); m.solidos.push(pr); }
    else if (tipo === 'blocos') { let d = lado * 4.6; for (let s = s0 + 16; s < s1 - 8; s += 24) { const b = { s, d, l: 3.6, w: 5.4, vs: 0, solido: true, tipo: 'bloco', dentro: true, volta: 0, cai: -99, topo: () => 5 }; m.blocos.push(b); m.solidos.push(b); d = -d * (.8 + R() * .3); } }
    else if (tipo === 'raio') { const r = { s0: s0 + 14, s1: s0 + 44, d: lado * 3.6, per: 8.5, fase: o.acaso * 8.5, acende: -99, z: null }; r.z = zona('turbo', r.s0, r.s1, r.d - 3, r.d + 3, { ativa: false, raio: 1 }); m.raios.push(r); }
  }
  function rachar(a, b, pressa) { const c = [], nl = 6, len = 8; for (let s = a; s < b - len; s += len) for (let j = 0; j < nl; j++) c.push({ s: s + len / 2, d: (j - (nl - 1) / 2) * 2.95, l: len, w: 2.95, dano: 0, ini: R() * .34, pressa, buraco: false }); m.celulas.push(...c); }
  if (p.id === 'carnaval') { const n = 6 + (p.n >> 1); for (let i = 0; i < n; i++) { const a = { i, s: 0, ini: 190 + i * (L - 260) / n, d: 0, l: 10.5, w: 4.3, vs: 8.5 + p.n * .3, solido: true, tipo: 'alegoria', dentro: true, fase: R() * 6.28, topo: () => 6 }; m.alegorias.push(a); m.solidos.push(a); } }
  if (p.id === 'ilhas') m.vento = (s, q) => { // rajadas: fortes nas pontes, fracas nas ilhas
    const r = Math.sin(q * .55 + 1) * .6 + Math.sin(q * .23) * .4, f = smooth(.12, .7, Math.abs(r)) * Math.sign(r); return f * (t.trechos.some(o => o.tipo === 'ponte' && s > o.s0 && s < o.s1) ? 3.1 + p.n * .1 : 1.1); };
  // As pontes balançam: altura e inclinação extras em cada ponto
  if (p.id === 'ilhas') m.balanco = (s, d, q) => { s = mod(s, L); for (const o of t.trechos) if (o.tipo === 'ponte' && s > o.p0 && s < o.p1) { const e = Math.min(1, (s - o.p0) / 26, (o.p1 - s) / 26); return e * (Math.sin(q * 1.7 + s * .055) * .55 + d * .05 * Math.sin(q * 1.15 + s * .03) - 1.1 * Math.sin((s - o.p0) / (o.p1 - o.p0) * 3.1416)); } return 0; };
  m.nivelMare = q => t.fundo + 2.6 + 4.4 * Math.sin(q / 34 * 6.2832 - .6);

  m.zerar = () => { m.tempo = 0; m.volta = 1; for (const c of m.celulas) { c.dano = c.ini; c.buraco = false; } for (const b of m.blocos) { b.volta = 0; b.cai = -99; b.dentro = true; } m.passo(0, null); };
  m.passo = (q, corrida) => {
    m.tempo = q; const eu = corrida?.eu, v = eu ? Math.min(m.voltas, eu.volta) : 1;
    if (v !== m.volta) { m.volta = v; for (const c of m.celulas) { c.dano += .2 * c.pressa; if (c.dano >= 1) c.buraco = true; } if (m.fecho && v === m.voltas) corrida.eventos.push(['aviso', 'A lava tomou a pista: siga pelo desvio']); else if (m.zonas.some(z => z.desde === v)) corrida.eventos.push(['aviso', 'A lava subiu e fechou uma faixa']); else if (m.celulas.length) corrida.eventos.push(['aviso', 'O gelo do atalho está mais fraco']); }
    for (const z of m.zonas) if (z.desde) z.ativa = v >= z.desde;
    for (const tr of m.trens) {
      const c = mod(q - tr.atraso, tr.per) , cab = tr.s0 + c * TREM.vel; tr.cabeca = cab; tr.vem = q > tr.atraso - 4 && (cab < tr.s1 + tr.total && (cab > tr.s0 - 5)) || mod(q - tr.atraso, tr.per) > tr.per - 4; let s = cab;
      for (const k of tr.carros) { k.s = s - k.l / 2; s -= k.l; k.dentro = q >= tr.atraso && k.s > tr.s0 && k.s < tr.s1; k.d = tr.dDe(clamp(k.s, tr.s0, tr.s1)); }
      for (const n of tr.moedas) { n.fora = !n.carro.dentro || Math.abs(n.carro.d) > 7; n.s = mod(n.carro.s, L); n.d = n.carro.d; }
    }
    for (const a of m.alegorias) { a.s = mod(a.ini + a.vs * q, L); a.d = Math.sin(q * .32 + a.fase) * 3.9; }
    for (const r of m.prensas) { const c = mod(q / r.per + r.fase, 1); r.baixa = c < .12 ? smooth(0, .12, c) ** 2 : c < .4 ? 1 : 1 - smooth(.4, .75, c); r.dentro = r.baixa > .55; r.vai = c > .78; }
    for (const b of m.blocos) if (b.volta && b.volta < q) { b.volta = 0; b.cai = -99; b.dentro = true; }
    for (const [a, b] of m.esteiras || []) if (a.troca && corrida && Math.floor(q / 9) % 2 !== (a.virou || 0)) { a.virou = 1 - (a.virou || 0); [a.tipo, b.tipo] = [b.tipo, a.tipo]; }
    for (const r of m.raios) { const c = mod(q + r.fase, r.per); if (c < .1 && q - r.acende > 1) { r.acende = q; if (eu && Math.abs(rel(r.s0, eu.p)) < 260) corrida.eventos.push(['raio', r]); } r.z.ativa = q - r.acende < 5.2 && r.acende > -9; }
    if (m.mares.length) { m.mare = m.nivelMare(q); for (const x of m.mares) x.c.ativa = m.mare > t.fundo + 3; }
  };
  // Forças do lugar onde o carro está
  const z0 = { a: 0, max: 1, ader: 1, lento: 0, vento: 0, g: 24, tipo: null };
  m.sentir = (k, q) => {
    const z = z0; z.a = z.vento = z.lento = 0; z.max = z.ader = 1; z.g = m.g; z.tipo = null; const s = mod(k.p, L), h = k.h || 0;
    for (const o of m.zonas) if (o.ativa && s > o.s0 && s < o.s1 && k.d > o.d0 && k.d < o.d1 && !k.rota) {
      if (o.tipo === 'leve') { z.g = 7; continue; } if (o.tipo === 'pesada') { z.g = 60; z.ader = 1.35; z.max *= .95; continue; } if (h > .6) continue; z.tipo = o.tipo;
      if (o.tipo === 'turbo') { z.a = 30 * (o.forte || 1); z.max *= 1.22; } else if (o.tipo === 'corrente') { z.a = 24; z.max *= 1.18; } else if (o.tipo === 'freio') z.lento = .66; else if (o.tipo === 'liso') z.ader = .42; else if (o.tipo === 'lava') z.lento = .42;
    }
    for (const o of t.trechos) if (o.tipo === 'salto' && s > o.r0 && s < o.v1 + 20) z.g = o.g;
    if (m.vento && k.vel > 12) z.vento = m.vento(s, q);
    if (m.mares.length && !z.tipo) for (const x of m.mares) if (s > x.s0 && s < x.s1 && m.mare > t.fundo + 3) z.tipo = 'agua';
    return z;
  };
  const fila = [], perto = (k, o, folga = 0) => { const x = rel(o.s, k.p); return Math.abs(x) < o.l / 2 + folga ? x : null; };
  // Depois de andar: rota, altura, batidas e gelo
  m.depois = (k, dt, corrida, g) => {
    m.dt = dt;     const s = mod(k.p, L), r = t.rota;
    if (r) { // a rota do carro é a linha mais próxima enquanto as duas ainda estão juntas
      const v = t.desvio(s), dentro = s > r.s0 && s < r.s1, forca = r.regra === 'ultima' ? m.volta >= m.voltas ? 1 : 0 : -1;
      if (!dentro) { if (k.rota) k.rota = 0; } else if (s < r.s0 + 12 && forca >= 0) k.rota = forca; else if (forca < 0 && Math.abs(v[0]) < 13) { const x = k.d + (k.rota ? v[0] : 0), nova = Math.abs(v[0]) < .5 ? k.d * r.lado > 0 : Math.abs(x - v[0]) < Math.abs(x); if (!!k.rota !== nova && s < (r.s0 + r.s1) / 2) { k.d = nova ? x - v[0] : x; k.rota = nova ? 1 : 0; } }
    }
    k.h ||= 0; k.vh ||= 0; let piso = 0, rampa = null;
    if (!k.rota) for (const o of m.pisos) { if (!o.dentro) continue; const x = perto(k, o, .6); if (x === null || Math.abs(o.d - k.d) > o.w / 2 + .5) continue; const y = o.topo(clamp(.5 - x / o.l, 0, 1)); if (k.h >= y - 1) { if (y > piso) { piso = y; rampa = o; } } else if (o.solido || o.vs) m.colidir(k, o, x, corrida); }
    const antes = k.h, foi = k.noAr;
    if (!k.noAr) {
      if (piso >= k.h - .12) { const vh = clamp((piso - k.h) / dt, 0, 16); if (piso > 0) k.vh = lerp(k.vh, vh, .25); else k.vh = 0; k.h = piso; if (rampa) k.rampa = rampa; }
      else { k.noAr = true; k.voo = 0; if (k.rampa?.vao) { const o = k.rampa.vao; k.vel = Math.max(k.vel, 34); const falta = o.v1 + 7 - mod(k.p, L), tq = falta / k.vel; k.vh = Math.max(Math.min(k.vh, 13), (g * tq * tq / 2 - k.h) / tq); } else k.vh = Math.min(k.vh, k.rampa?.tipo === 'lombada' ? 6 : 10.5); }
    }
    if (k.noAr) { k.voo += dt; k.vh -= g * dt; k.h += k.vh * dt; if (k.h <= piso) { k.h = piso; if (k.vh < -5) corrida.eventos.push(['pouso', k, -k.vh]); if (k === corrida.eu && k.voo > .55) corrida.premiar('salto', 40, .3); k.noAr = false; k.vh = 0; k.rampa = rampa; } }
    k.inclina = lerp(k.inclina || 0, clamp(k.noAr ? k.vh * .02 : (k.h - antes) / Math.max(dt * k.vel, .05) * .9, -.34, .34), 1 - Math.exp(-(k.noAr ? 3 : 12) * dt));
    if (!k.rota) for (const o of m.solidos) if (o.dentro && k.h < 3) { const x = perto(k, o, k.c.L / 2); if (x !== null && Math.abs(o.d - k.d) < (o.w + k.c.W) / 2) m.colidir(k, o, x, corrida); }
    // Gelo: cada passagem enfraquece o pedaço; quebrado, o carro cai na água e perde embalo
    if (!k.rota && k.h < .3) for (const c of m.celulas) { const x = rel(c.s, k.p); if (Math.abs(x) > c.l / 2 || Math.abs(c.d - k.d) > c.w / 2) continue; if (k.cel === c) break; k.cel = c; if (c.buraco) { if ((k.mergulho || -9) < m.tempo - .7) { k.mergulho = m.tempo; k.vel *= .5; corrida.eventos.push(['agua', k]); } } else if (corrida.estado !== 'contagem') { c.dano += .17 * c.pressa; if (c.dano >= 1) { c.buraco = true; c.quebrou = m.tempo; } } break; }
  };
  // Batida em algo sólido: de frente perde velocidade, de lado é empurrado para fora
  m.colidir = (k, o, x, corrida) => {
    const e = k === corrida.eu; if (o.tipo === 'bloco') { if (o.cai > -50) return; o.cai = m.tempo; o.volta = m.tempo + 9; o.dentro = false; k.vel *= .74; o.quem = Math.sign(k.d - o.d) || 1; corrida.eventos.push(['bloco', k, o]); return; }
    if (o.tipo === 'prensa') { if ((k.amassa || -9) < m.tempo - 1.2) { k.amassa = m.tempo; k.vel = Math.min(k.vel, Math.max(13, k.vel * .35)); if (e) { k.combo = 0; k.conta.batida++; } corrida.eventos.push(['prensa', k, o]); } return; }
    const dd = k.d - o.d, sobraD = (o.w + k.c.W) / 2 + .05 - Math.abs(dd), lado = Math.sign(dd) || 1, livre = Math.abs(o.d + lado * ((o.w + k.c.W) / 2)) < MURO - k.c.W / 2 - .1, sobraS = (o.l + k.c.L) / 2 - Math.abs(x);
    if (sobraD <= 0) return; const forca = Math.max(0, k.vel - (o.vs || 0));
    if (sobraD < 1.3 && livre || sobraS > 5 && livre) { k.d += lado * Math.min(sobraD, 14 * m.dt); k.psi = Math.max(0, k.psi * lado) * lado; if ((k.raspa || -9) < m.tempo - .5) { k.raspa = m.tempo; k.vel -= forca * .1; if (e) corrida.eventos.push(['toque', k, o, 6]); } return; }
    if (x > 0 && forca > 0) { if ((k.choque || -9) < m.tempo - .6) { k.choque = m.tempo; if (forca > 6) corrida.eventos.push(['choque', k, o, forca]); if (e) { k.combo = 0; k.conta.batida++; } } k.vel = Math.min(k.vel, Math.max((o.vs || 0) * .92, k.vel * .3)); } if (livre) k.d += lado * 7 * m.dt; else if (!o.vs) k.d -= Math.sign(o.d || 1) * 7 * m.dt;
  };
  // Escolhe um lado livre: olha o que está à frente e devolve o d mais perto do desejado
  m.desviar = (k, alvo, alcance = 1.5) => {
    if (k.rota || k.h > 1.2) return alvo; fila.length = 0; const ate = 14 + k.vel * alcance, f = k.c.W / 2 + .75, s = mod(k.p, L);
    const olhar = (o, folga = 0) => { const x = rel(o.s, k.p); if (x < -o.l / 2 - 2 || x > ate + (o.vs || 0)) return; const dv = Math.max(4, k.vel - (o.vs || 0)); if (o.vs && x / dv > alcance + 1) return; fila.push([o.d - o.w / 2 - f - folga, o.d + o.w / 2 + f + folga]); };
    for (const o of m.solidos) { if (o.tipo === 'prensa') { const x = rel(o.s, k.p); if (x > -5 && x < ate) { const c = mod((m.tempo + Math.max(0, x - 3) / Math.max(k.vel, 10)) / o.per + o.fase, 1); if (c < .62 || c > .97) olhar(o); } } else if (o.dentro) olhar(o, o.tipo === 'alegoria' ? .4 : 0); }
    for (const tr of m.trens) for (const o of tr.carros) if (o.dentro && Math.abs(o.d) < 13) { if (o.solido || Math.abs(k.d - o.d) > 3) olhar(o); else return alvo = o.d; }
    for (const z of m.zonas) if (z.ativa && (z.tipo === 'freio' || z.tipo === 'lava' || z.tipo === 'liso')) { const x = mod(z.s0 - s, L); if (x < ate || s > z.s0 && s < z.s1) fila.push([z.d0 - f + (z.tipo === 'liso' ? .5 : 0), z.d1 + f - (z.tipo === 'liso' ? .5 : 0)]); }
    if (m.celulas.length) for (const c of m.celulas) if (c.buraco) { const x = rel(c.s, k.p); if (x > -2 && x < Math.min(ate, 70)) fila.push([c.d - c.w / 2 - .5, c.d + c.w / 2 + .5]); }
    if (!fila.length) return alvo; const max = MURO - k.c.W / 2 - .6, ok = d => Math.abs(d) <= max && !fila.some(b => d > b[0] && d < b[1]); if (ok(alvo)) return alvo;
    let melhor = null; for (const b of fila) for (const d of [b[0] - .05, b[1] + .05]) if (ok(d)) { const nota = Math.abs(d - alvo) + Math.abs(d - k.d) * .6; if (melhor === null || nota < melhor[0]) melhor = [nota, d]; }
    return melhor ? melhor[1] : alvo;
  };
  // Para onde os rivais puxam: turbos, rampas e a rota que cada um prefere
  m.atrair = (k, alvo) => {
    const s = mod(k.p, L), r = t.rota; if (r?.regra === 'escolha') { const x = mod(r.s0 - s, L); if (x < 110 || s > r.s0 && s < r.s0 + 30) { if (k.quer?.v !== k.volta) k.quer = { v: k.volta, r: Math.random() < [.25, .5, .72, .8][Math.min(3, k.volta - 1)] ? 1 : 0 }; return (k.quer.r ? 1 : -1) * r.lado * 3.4; } }
    if (k.rota) return clamp(alvo, -4, 4);
    for (const z of m.zonas) if (z.tipo === 'turbo' && z.d1 - z.d0 < 12 && z.ativa) { const x = mod(z.s0 - s, L); if (x < 70 || s > z.s0 && s < z.s1) alvo = lerp(alvo, (z.d0 + z.d1) / 2, .75); }
    if (k.i % 2) for (const f of m.folhas) { const x = rel(f.s, k.p); if (x > 0 && x < 80) alvo = f.d; }
    return alvo;
  };
  for (const n of [...m.moedas, ...m.itens]) if (!n.carro) n.pos = { ...t.em(n.s, n.d, {}, n.rota) }; else n.pos = {};
  m.zerar(); return m;
}
