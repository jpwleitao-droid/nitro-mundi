// Carroceria: superfícies curvas geradas do perfil de cada carro (js/carros.js).
// A faixa lateral dá a volta no carro, o tampo cobre capô e traseira, e a cabine tem vãos de vidro.
const MOTOR_ATRAS = ['falcone', 'toro', 'imperador', 'vendaval', 'prototipo', 'orion', 'dragao'];
const _cascas = new Map();
function casca(c) {
  if (_cascas.has(c.id)) return _cascas.get(c.id);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), W = c.W, L = c.L, R = c.r + .042, Wc = W * (c.paralamas ? .9 : .84), solto = !!c.paralamas, meio = MOTOR_ATRAS.includes(c.id);
  const piso = c.cabine[0][1], teto = Math.max(...c.cabine.map(p => p[1])), n = c.cabine.length - 1;

  // ---- Perfil de cima, com cantos arredondados
  const arredondar = (pts, d) => { const o = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const [a, b, e] = [pts[i - 1], pts[i], pts[i + 1]], da = Math.min(d, .42 * a.distanceTo(b)), de = Math.min(d, .42 * b.distanceTo(e)), p = b.clone().lerp(a, da / a.distanceTo(b)), q = b.clone().lerp(e, de / b.distanceTo(e)); for (let k = 0; k <= 5; k++) { const t = k / 5; o.push(p.clone().lerp(b, t).lerp(b.clone().lerp(q, t), t)); } } o.push(pts.at(-1)); return o; };
  const v2 = c.topo.map(p => new THREE.Vector2(...p)), pts = c.liso ? new THREE.SplineCurve(v2).getPoints((v2.length - 1) * 8) : arredondar(v2, c.metal ? .02 : .13);
  let iF = 0, iR = pts.length - 1; while (Math.abs(pts[iF + 1].y - pts[iF].y) > Math.abs(pts[iF + 1].x - pts[iF].x)) iF++; while (Math.abs(pts[iR - 1].y - pts[iR].y) > Math.abs(pts[iR - 1].x - pts[iR].x)) iR--;
  const zA = pts[iF].x, zB = pts[iR].x, deckY = z => { if (z >= zA) return pts[iF].y; for (let i = iF; i < iR; i++) if (z >= pts[i + 1].x) return lerp(pts[i].y, pts[i + 1].y, (pts[i].x - z) / (pts[i].x - pts[i + 1].x || 1)); return pts[iR].y; };
  const ponta = (l, s) => y => { if (y <= l[0].y) return l[0].x - s * (l[0].y - y) * .3; for (let i = 0; i < l.length - 1; i++) if (y <= l[i + 1].y) return lerp(l[i].x, l[i + 1].x, (y - l[i].y) / (l[i + 1].y - l[i].y || 1)); return l.at(-1).x; };
  const fz = ponta(pts.slice(0, iF + 1), 1), tz = ponta(pts.slice(iR).reverse(), -1);

  // ---- Medidas: largura em planta, ombro, para-lamas e inclinação das laterais
  const sr = c.metal ? .03 : c.liso ? (meio ? .17 : .22) : meio ? .11 : .14, dr = sr * .75, folgaF = solto ? .6 : zA - c.ef - R - .05, folgaT = solto ? .6 : c.et - R - zB - .05;
  const nz = clamp(c.metal ? .1 : .12 + .34 * c.nariz, .04, Math.max(.05, folgaF)), nt = clamp(c.metal ? .06 : .1 + .3 * c.cauda, .04, Math.max(.05, folgaT)), curva = u => 1 - Math.pow(1 - Math.min(1, Math.pow(Math.abs(u), 2.5)), 1 / 2.5);
  const sino = (z, a, l) => Math.exp(-(((z - a) / l) ** 2)), alargado = solto || c.metal ? 0 : .04;
  const wz = z => solto ? W / 2 * (1 - .24 * smooth(.35, c.ef - .1, z) - .1 * smooth(c.ef, zA, z) - .24 * smooth(-.5, c.et + .1, z) - .1 * smooth(c.et, zB, z)) : (W / 2 - alargado) * (1 - (.03 + .12 * c.nariz) * smooth(c.ef, zA, z) - (.03 + .1 * c.cauda) * smooth(c.et, zB, z)) + alargado * (sino(z, c.ef, .5) + sino(z, c.et, .55));
  const inset = (h, z) => c.metal ? .02 + .07 * Math.max(0, h - .55) / .45 + .05 * Math.max(0, .4 - h) / .4 : .055 * Math.max(0, (.35 - h) / .35) ** 2 + .075 * Math.max(0, (h - .45) / .55) ** 2 + (c.liso ? 0 : .016 * Math.max(0, 1 - Math.abs(h - .68) / .16)) + (meio ? .06 * sino(z, c.et + R + .2, .22) * sino(h, .5, .26) : solto ? 0 : .022 * sino(z, (c.ef + c.et) / 2, .55) * sino(h, .36, .2));
  const bojo = z => { if (solto) return 0; let m = -1; for (const e of [c.ef, c.et]) m = Math.max(m, c.r + R + .03 + dr - ((z - e) / .62) ** 2 * .24 - deckY(z)); return .5 * (m + Math.sqrt(m * m + .0012)) * smooth(zB, zB + .3, z) * smooth(zA, zA - .3, z); };
  const meia = z => wz(z), Y = (u, z) => { u = Math.abs(u); const u0 = 1 - sr / meia(z), t = clamp((u - u0) / (1 - u0), 0, 1); return deckY(z) + c.coroa * (1 - u * u) + bojo(z) * smooth(.3, .88, u) - dr * (1 - Math.sqrt(1 - t * t)); };

  // ---- Montagem: quads com material, costurados e alisados juntos
  const tris = [], mats = [], n0 = V(), e1 = V(), e2 = V();
  const quad = (mat, a, b, d, e, dica) => { for (const [p, q, r] of [[a, b, d], [a, d, e]]) { n0.crossVectors(e1.subVectors(q, p), e2.subVectors(r, p)); if (n0.lengthSq() < 1e-13) continue; n0.dot(dica) < 0 ? tris.push(p, r, q) : tris.push(p, q, r); mats.push(mat); } };
  const grade = (l, mat, dica) => { for (let i = 0; i < l.length - 1; i++) for (let j = 0; j < l[i].length - 1; j++) { const a = l[i][j], b = l[i + 1][j], d = l[i + 1][j + 1], e = l[i][j + 1], m = typeof mat === 'function' ? mat(i, j, a, d) : mat; if (m) quad(m, a, b, d, e, dica(a, d, i, j)); } };
  const canto = 1 - sr / (W / 2), us = [0, .12, .25, .38, .5, .6, .7, .78].filter(x => x < canto - .03).concat(Array.from({ length: 8 }, (_, i) => canto + (1 - canto) * Math.sin(i / 7 * Math.PI / 2)));
  // Posições ao longo da lateral: mais densas no contorno das caixas de roda
  const z1 = zA - nz, z2 = zB + nt, a0 = Math.asin((c.gc - c.r) / R), zs = [], arco = new Map(), trecho = (a, b) => { const k = Math.max(1, Math.round(Math.abs(a - b) / .11)); for (let i = 0; i <= k; i++) { const z = lerp(a, b, i / k); if (!zs.length || Math.abs(zs.at(-1) - z) > 1e-6) zs.push(z); } };
  let zi = z1; if (!solto) for (const e of [c.ef, c.et]) { trecho(zi, e + R * Math.cos(a0)); for (let i = 0; i <= 18; i++) { const t = lerp(a0, Math.PI - a0, i / 18), z = e + R * Math.cos(t); if (i) zs.push(z); arco.set(zs.length - 1, c.r + R * Math.sin(t)); } zi = zs.at(-1); } trecho(zi, z2);
  const linhas = Array.from({ length: 14 }, (_, i) => i / 13), baixo = c.gc;
  for (const k of [1, -1]) {
    const col = [], tipo = [];
    const coluna = (f, yb, yt, t) => { col.push(linhas.map(h => f(lerp(yb, yt, h), yt))); tipo.push(t); }, H = (y, yt) => clamp((y - baixo) / (yt - baixo), 0, 1);
    for (const u of us) { const zt = zA - nz * curva(u); coluna((y, yt) => { const z = zt + fz(y) - fz(yt); return V(k * u * (meia(zt) - inset(H(y, yt), zt)), y, z); }, baixo, Y(u, zt), 'f'); }
    zs.forEach((z, i) => { if (i && i < zs.length - 1 || solto) coluna((y, yt) => V(k * (meia(z) - inset(H(y, yt), z)), y, z + (fz(y) - fz(yt)) * smooth(z1 - .3, z1, z) + (tz(y) - tz(yt)) * smooth(z2 + .3, z2, z)), arco.get(i) ?? baixo, Y(1, z), arco.has(i) ? 'a' : 's'); });
    for (const u of us.slice().reverse()) { const zt = zB + nt * curva(u); coluna((y, yt) => V(k * u * (meia(zt) - inset(H(y, yt), zt)), y, zt + tz(y) - tz(yt)), baixo, Y(u, zt), 't'); }
    grade(col, (i, j) => c.metal && (j < 2) ? 'sulco' : 'tinta', a => V(a.x * 2, 0, Math.abs(a.z) > L / 2 - .5 ? a.z : 0));
    // Espessura da chapa e fundo das caixas de roda
    for (let i = 0; i < col.length - 1; i++) { const dentro = (p, q) => tipo[i] === 'f' ? V(p.x * (1 - q * .1), p.y, p.z - q) : tipo[i] === 't' ? V(p.x * (1 - q * .1), p.y, p.z + q) : V(p.x - k * q, p.y, p.z), a = col[i][0], b = col[i + 1][0], ar = tipo[i] === 'a' && tipo[i + 1] === 'a', d = ar ? V(0, -1, 0) : V(0, -1, 0), g = ar ? V(0, c.r - a.y, (a.z > 0 ? c.ef : c.et) - a.z) : d; quad('tinta', a, b, dentro(b, .022), dentro(a, .022), g); quad('sulco', dentro(a, .022), dentro(b, .022), dentro(b, ar ? .46 : .14), dentro(a, ar ? .46 : .14), g); }
    // Tampo: capô, ombros e traseira
    const vao = (a, d) => [a, d].every(p => Math.abs(p.x) < Wc / 2 - .05 && p.z < c.cabine[0][0] - .28 && p.z > c.cabine.at(-1)[0] + .22);
    grade(us.map(u => zs.map(z => { const za = zA - nz * curva(u), zb = zB + nt * curva(u), q = za + (z - z1) * (zb - za) / (z2 - z1); return V(k * u * (meia(q) - inset(1, q)), Y(u, q), q); })), (i, j, a, d) => vao(a, d) ? 'fundo' : 'tinta', a => V(a.x * .5, 1, 0));
  }

  // ---- Cabine
  const sp = c.liso && new THREE.SplineCurve(c.cabine.map(p => new THREE.Vector2(...p))), reta = s => { s = clamp(s, 0, n); const i = Math.min(n - 1, Math.floor(s)), a = c.cabine[i], b = c.cabine[i + 1]; return new THREE.Vector2(lerp(a[0], b[0], s - i), lerp(a[1], b[1], s - i)); };
  const P = s => { if (sp) return sp.getPoint(clamp(s / n, 0, 1)); if (c.metal) return reta(s); const d = Math.min(.1, s, n - s); return reta(s - d).add(reta(s + d)).multiplyScalar(.5).lerp(reta(s), .5); };
  const cinta = z => Math.max(piso, Y(Math.min(.98, Wc / 2 / meia(z)), z) + .004), hw = y => Wc / 2 * (1 - (c.metal ? .3 : .25) * clamp((y - piso) / (teto - piso), 0, 1)), alturaV = s => { const p = P(s); return p.y - cinta(p.x); };
  const varrer = f => { for (let s = 0; s <= n; s += .01) if (f(s)) return s; return 0; }, H3 = (teto - piso) * .3, sA = varrer(s => alturaV(s) > H3), sC = n - (() => { for (let q = 0; q < n; q += .01) if (alturaV(n - q) > H3 * (c.metal ? .5 : 1)) return q; return 0; })(), zp = c.cabine[1][0] - (c.metal ? .75 : .66), sp0 = varrer(s => P(s).x < zp + .04), sp1 = varrer(s => P(s).x < zp - .04);
  const vF = [.17, .94], vT = [n - .88, n - (meio ? .6 : .26)], marcas = [0, .06, vF[0], vF[1], vF[1] + .035, sA - .04, sA, sp0, sp1, sC, sC + .04, vT[0] - .035, vT[0], vT[1], vT[1] + .04, n], ss = marcas.slice(); for (let s = 0; s <= n; s += .1) if (ss.every(q => Math.abs(q - s) > .035)) ss.push(s); ss.sort((a, b) => a - b); const S = ss.filter((s, i) => !i || s - ss[i - 1] > .004);
  const ug = .85, uc = [0, .2, .4, .58, .73, ug, ug + .025].concat(Array.from({ length: 6 }, (_, i) => .885 + .115 * Math.sin(i / 5 * Math.PI / 2))), ts = [-1, 0, .07, .1, .3, .5, .68, .8, .84, .93, 1], recuo = (u, s) => -.14 * u * u * (1 - smooth(.3, 1.4, s)) + .11 * u * u * smooth(n - 1.4, n - .2, s), quina = s => Math.min(c.metal ? .015 : .065, Math.max(0, alturaV(s)) * .4);
  const entre = (x, a, b) => x > a - .003 && x < b + .003;
  for (const k of [1, -1]) {
    grade(S.map(s => { const p = P(s), q = quina(s), h = clamp((p.y - piso) / (teto - piso), 0, 1); return uc.map(u => { const t = clamp((u - .885) / .115, 0, 1); return V(k * u * hw(p.y), p.y + .035 * (1 - u * u) * h - q * (1 - Math.sqrt(1 - t * t)), p.x + recuo(u, s)); }); }), (i, j) => {
      const s = (S[i] + S[i + 1]) / 2, u = (uc[j] + uc[j + 1]) / 2; if (u < ug) { if (entre(s, ...vF)) return 'vidro'; if (!c.metal && entre(s, ...vT)) return 'vidro'; } if (u < ug + .025 && (entre(s, .06, vF[1] + .035) || !c.metal && entre(s, vT[0] - .035, vT[1] + .04))) return 'sulco'; return 'tinta'; }, (a, d, i) => { const p = P(S[i]), q = P(S[i + 1]); return V(0, p.x - q.x, -(p.y - q.y)); });
    grade(S.map(s => { const p = P(s), z = p.x + recuo(1, s), yb = Math.min(cinta(p.x), p.y - quina(s)), yt = p.y - quina(s), xb = hw(yb), xt = hw(p.y); return ts.map(t => t < 0 ? V(k * Wc / 2, Math.min(yb, cinta(p.x)) - .09, z) : V(k * (lerp(xb, xt, t) + (c.metal ? 0 : .018 * Math.sin(Math.PI * t) * clamp((yt - yb) / .3, 0, 1))), lerp(yb, yt, t), z)); }), (i, j) => {
      const s = (S[i] + S[i + 1]) / 2, t = (ts[j] + ts[j + 1]) / 2; if (entre(s, sA - .04, sC + .04) && t > .07 && t < .84) return entre(s, sA, sC) && !entre(s, sp0, sp1) && t > .1 && t < .8 ? 'vidro' : 'sulco'; return 'tinta'; }, a => V(a.x, .1, 0));
  }

  // ---- Para-lamas soltos dos clássicos
  const lamas = []; if (solto) for (const e of [c.ef, c.et]) for (const k of [1, -1]) {
    const xi = meia(e) - .08, xo = W / 2 + .135, alt = c.id === 'besouro' ? .17 : .1, g = [], d = []; for (let i = 0; i <= 26; i++) { const t = lerp(-.12, Math.PI + .12, i / 26); g.push(Array.from({ length: 10 }, (_, j) => { const f = j / 9 * Math.PI / 2, rr = R + .012 + alt * Math.pow(Math.cos(f), .75); return V(k * (xi + (xo - xi) * Math.pow(Math.sin(f), .8)), c.r + rr * Math.sin(t), e + rr * Math.cos(t) * (1 + .06 * Math.cos(f))); })); d.push([V(k * xo, c.r + (R + .012) * Math.sin(t), e + (R + .012) * Math.cos(t)), V(k * (xi - .05), c.r + (R + .012) * Math.sin(t), e + (R + .012) * Math.cos(t))]); }
    grade(g, 'tinta', a => V(k * .6, a.y - c.r, a.z - e)); grade(d, 'sulco', a => V(0, c.r - a.y, e - a.z)); lamas.push({ xo, e, k, alt }); }

  const pos = new Float32Array(tris.length * 3); tris.forEach((p, i) => p.toArray(pos, i * 3)); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); suavizar(geo, c.metal ? 12 : 40); const nor = geo.attributes.normal.array;
  const partes = {}; mats.forEach((m, i) => { const o = partes[m] ||= { pos: [], nor: [] }; for (let k = i * 9; k < i * 9 + 9; k++) { o.pos.push(pos[k]); o.nor.push(nor[k]); } });

  // ---- Projeção rápida de detalhes sobre a chapa (triângulos separados em células)
  const CEL = .1, EIXO = { x: [2, 1, 0], y: [0, 2, 1], z: [0, 1, 2] }, celas = { x: new Map(), y: new Map(), z: new Map() };
  for (let i = 0; i < mats.length; i++) for (const e in EIXO) { const [a, b] = EIXO[e], q = [0, 3, 6].map(k => pos[i * 9 + k + a]), r = [0, 3, 6].map(k => pos[i * 9 + k + b]); for (let x = Math.floor(Math.min(...q) / CEL); x <= Math.floor(Math.max(...q) / CEL); x++) for (let y = Math.floor(Math.min(...r) / CEL); y <= Math.floor(Math.max(...r) / CEL); y++) { const k = x * 1000 + y; celas[e].has(k) ? celas[e].get(k).push(i) : celas[e].set(k, [i]); } }
  const FACES = { frente: ['z', 1], tras: ['z', -1], topo: ['y', 1], esq: ['x', 1], dir: ['x', -1] };
  const proj = (face, u, w, folga = 0) => {
    const [e, s] = FACES[face], [a, b, d] = EIXO[e]; let m = -1e9, i1 = -1, w1, w2;
    for (const i of celas[e].get(Math.floor(u / CEL) * 1000 + Math.floor(w / CEL)) || []) { const o = i * 9, ax = pos[o + a], ay = pos[o + b], bx = pos[o + 3 + a] - ax, by = pos[o + 3 + b] - ay, cx = pos[o + 6 + a] - ax, cy = pos[o + 6 + b] - ay, det = bx * cy - cx * by; if (Math.abs(det) < 1e-9) continue; const q = ((u - ax) * cy - cx * (w - ay)) / det, r = (bx * (w - ay) - (u - ax) * by) / det; if (q < -1e-4 || r < -1e-4 || q + r > 1.0002) continue; const h = pos[o + d] + q * (pos[o + 3 + d] - pos[o + d]) + r * (pos[o + 6 + d] - pos[o + d]); if (h * s > m) { m = h * s; i1 = o; w1 = q; w2 = r; } }
    if (i1 < 0) return null; const v = [0, 0, 0]; v[a] = u; v[b] = w; v[d] = m * s; const N = V(...[0, 1, 2].map(k => nor[i1 + k] * (1 - w1 - w2) + nor[i1 + 3 + k] * w1 + nor[i1 + 6 + k] * w2)).normalize(), p = V(...v).addScaledVector(N, folga); p.n = N; p.mat = mats[i1 / 9]; return p;
  };
  const r = { partes, proj, Y, wz: meia, P, hw, cinta, zA, zB, z1, z2, R, Wc, piso, teto, n, sA, sC, zp, meio, lamas, fz, tz }; _cascas.set(c.id, r); return r;
}
