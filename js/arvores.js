// Árvores geradas: tronco e galhos em tubos curvos, copa em folhas recortadas por textura.
const Arvores = (() => {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cor = new THREE.Color();
  const malha = () => ({ pos: [], nor: [], uv: [], cor: [], idx: [] });
  const ponto = (m, p, n, u, v, hex, luz = 1) => { cor.set(hex); m.pos.push(p.x, p.y, p.z); m.nor.push(n.x, n.y, n.z); m.uv.push(u, v); m.cor.push(cor.r * luz, cor.g * luz, cor.b * luz); return m.pos.length / 3 - 1; };
  const fechar = m => { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', m.pos, 3], ['normal', m.nor, 3], ['uv', m.uv, 2], ['color', m.cor, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(m.idx); return g; };
  const eixos = d => { const a = V(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(); return [a, d.clone().cross(a)]; };

  // Tubo por uma linha de pontos; raio(k) de 0 a 1 e gomos(ângulo) para troncos caneludos
  function tubo(m, pts, raio, lados, hex, gomos) {
    let ant = 0; let [a, b] = eixos(pts[1].clone().sub(pts[0]).normalize());
    pts.forEach((p, i) => {
      const k = i / (pts.length - 1), d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(); a.addScaledVector(d, -a.dot(d)).normalize(); b = d.clone().cross(a); const ini = m.pos.length / 3, r = raio(k);
      for (let j = 0; j <= lados; j++) { const t = j / lados * 6.28319, n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)), g = gomos ? gomos(t) : 1; ponto(m, p.clone().addScaledVector(n, r * g), n, j / lados, k, typeof hex === 'function' ? hex(k) : hex, gomos ? .45 + .6 * g : 1); }
      if (i) for (let j = 0; j < lados; j++) m.idx.push(ant + j, ant + j + 1, ini + j, ini + j, ant + j + 1, ini + j + 1); ant = ini;
    });
  }
  // Fita dobrada ao meio que cai com o peso: folha de palmeira ou galho de pinheiro
  function fita(m, base, dir, comp, larg, queda, dobra, seg, hex, luz0, luz1, giro = 0) {
    const lado = V(-dir.z, 0, dir.x).normalize(), cima = lado.clone().cross(dir).multiplyScalar(-1); if (cima.y < 0) cima.negate(); lado.applyAxisAngle(dir, giro); cima.applyAxisAngle(dir, giro); let ant = 0;
    for (let i = 0; i <= seg; i++) { const k = i / seg, c = base.clone().addScaledVector(dir, comp * k); c.y -= queda * k * k; const ini = m.pos.length / 3, n = cima.clone().addScaledVector(dir, k * queda / comp).normalize();
      for (const s of [-1, 0, 1]) ponto(m, c.clone().addScaledVector(lado, s * larg / 2).addScaledVector(cima, -Math.abs(s) * dobra), n.clone().addScaledVector(lado, s * .35).normalize(), .5 + s * .5, k, hex, lerp(luz0, luz1, k));
      if (i) for (const s of [0, 1]) m.idx.push(ant + s, ant + s + 1, ini + s, ini + s, ant + s + 1, ini + s + 1); ant = ini; }
  }

  // Textura de folhas com fundo transparente já pintado da cor da folha, para não criar borda escura
  function textura(w, h, fundo, pintar) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); pintar(x, w, h); const d = x.getImageData(0, 0, w, h).data, o = new Uint8Array(d); cor.set(fundo).convertLinearToSRGB(); const f = [cor.r * 255, cor.g * 255, cor.b * 255];
    for (let i = 0; i < o.length; i += 4) { const a = o[i + 3] / 255; for (let k = 0; k < 3; k++) o[i + k] = a > .02 ? lerp(f[k], o[i + k], a) : f[k]; }
    const t = new THREE.DataTexture(o, w, h); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  const folha = (x, px, py, a, c, l, tom, nervura) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = tom; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(c * .45, -l, c, 0); x.quadraticCurveTo(c * .45, l, 0, 0); x.fill(); if (nervura) { x.strokeStyle = nervura; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(c * .9, 0); x.stroke(); } x.restore(); };
  const TEX = {
    palma: () => textura(128, 512, '#4f8f35', (x, w, h) => { const r = sorteador(3), t = ['#3f7d2c', '#5a9c3a', '#6fae45', '#4a8a33', '#87b04c']; for (let y = 8; y < h - 8; y += 5.5) { const k = y / h, c = w * .5 * Math.min(1, .35 + k * 4) * (k > .6 ? 1 - (k - .6) * 1.7 : 1); for (const s of [-1, 1]) folha(x, w / 2, y, s > 0 ? .5 + r() * .22 : Math.PI - .5 - r() * .22, c * (.9 + r() * .22), 3.6, r() < .05 ? '#b09a4a' : t[r() * 5 | 0]); } x.fillStyle = '#a3a55a'; x.beginPath(); x.moveTo(w / 2 - 3.5, 0); x.lineTo(w / 2 + 3.5, 0); x.lineTo(w / 2, h); x.fill(); }),
    pinho: () => Arvores.pino(1), pinhoVerde: () => Arvores.pino(0),
    pino_: neve => textura(256, 256, '#2f5a44', (x, w, h) => { const r = sorteador(5), t = ['#1f4a38', '#2b5d45', '#377050', '#26523f'];
      const ramo = (px, py, a, c, ag) => { x.strokeStyle = '#4d3a2b'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * c, py + Math.sin(a) * c); x.stroke(); for (let d = 0; d < c; d += 1.7) for (const s of [-1, 1]) { const q = a + s * (.55 + r() * .5), l = ag * (.7 + r() * .5) * (1 - d / c * .45), ix = px + Math.cos(a) * d, iy = py + Math.sin(a) * d; x.strokeStyle = t[r() * 4 | 0]; x.lineWidth = 1.8; x.beginPath(); x.moveTo(ix, iy); x.lineTo(ix + Math.cos(q) * l, iy + Math.sin(q) * l); x.stroke(); } };
      for (let y = 8; y < h - 45; y += 21) { const c = (w / 2 - 14) * (1 - y / h * .75); for (const s of [-1, 1]) ramo(w / 2, y, Math.PI / 2 - s * (.85 + r() * .2), c, 17); } ramo(w / 2, 0, Math.PI / 2, h - 18, 18);
      x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 150 * neve; i++) { const px = r() * w, py = r() * h, q = 4 + r() * 13; x.fillStyle = `rgba(238,246,251,${.35 + r() * .6})`; x.beginPath(); x.ellipse(px, py, q, q * .55, r() * 3, 0, 7); x.fill(); } }),
    copa: (tons, seca) => () => textura(256, 256, tons[1], (x, w, h) => { const r = sorteador(9); x.strokeStyle = '#5b4632'; for (let i = 0; i < 9; i++) { const a = i * .7 + r() * .4; x.lineWidth = 2.5; x.beginPath(); x.moveTo(w / 2, h / 2); x.quadraticCurveTo(w / 2 + Math.cos(a) * 50, h / 2 + Math.sin(a) * 40, w / 2 + Math.cos(a + .3) * 92, h / 2 + Math.sin(a + .3) * 92); x.stroke(); }
      for (let i = 0, n = seca ? 150 : 250; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 98, k = i / n; folha(x, w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, a + (r() - .5) * 1.8, seca ? 13 + r() * 7 : 19 + r() * 9, seca ? 5 : 8.5, tons[Math.min(tons.length - 1, (k * .7 + r() * .5) * tons.length | 0)], 'rgba(255,255,255,.18)'); } }),
  };

  const casca = () => pbr({ vertexColors: true, roughness: .95 }, { tipo: 'casca', escala: .8, forca: 1.5, vento: 'arvore' });
  const copado = (tex, o) => pbr({ vertexColors: true, map: tex(), alphaTest: .5, side: THREE.DoubleSide, roughness: .62, ...o }, { folhagem: true, vento: 'arvore' });

  function palmeira(seed) {
    const r = sorteador(seed), t = malha(), f = malha(), H = 8.2 + r() * 1.2, inc = .9 + r() * 1.1, pts = Array.from({ length: 23 }, (_, i) => { const k = i / 22; return V(inc * k * k, -.7 + (H + .7) * k, Math.sin(k * 3) * .16); });
    tubo(t, pts, k => .2 + .17 * Math.exp(-k * 9) - .055 * k + (Math.round(k * 22) % 2 ? .022 : 0), 9, k => Math.round(k * 22) % 2 ? '#a08b6c' : '#75614a'); const c = pts[22];
    for (let i = 0; i < 7; i++) { const a = i * .9 + r(), g = new THREE.IcosahedronGeometry(.17, 1), q = g.attributes.position, b = t.pos.length / 3; for (let j = 0; j < q.count; j++) { const n = V().fromBufferAttribute(q, j).normalize(); t.idx.push(b + j); ponto(t, n.clone().multiplyScalar(.17).add(V(c.x + Math.cos(a) * .3, c.y - .22 - (i % 2) * .16, c.z + Math.sin(a) * .3)), n, 0, 0, i % 3 ? '#7a5a2e' : '#7c8c3a'); } }
    for (let i = 0; i < 21; i++) { const k = i / 20, a = i * 2.39996 + r() * .3, e = lerp(-.45, 1.05, k) + (r() - .5) * .15, L = lerp(3.5, 4.4, Math.sin(k * 3)) * (.9 + r() * .2); fita(f, c.clone().add(V(Math.cos(a) * .1, k * .22 - .05, Math.sin(a) * .1)), V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), L, 1.5, lerp(1.4, 2.7, k), .22, 7, i < 3 ? '#d9b36a' : '#ffffff', .55, 1.1, (r() - .5) * .5); }
    return [fechar(t), fechar(f)];
  }
  function pinheiro(seed) {
    const r = sorteador(seed), t = malha(), f = malha(), H = 9.2 + r() * 1.6; tubo(t, [V(0, -.6), V(.04, H * .35, .03), V(-.03, H * .7), V(0, H * .97)], k => .33 * (1 - k * .93), 7, '#6a5340');
    const N = 19; for (let i = 0; i < N; i++) { const k = i / (N - 1), y = lerp(1.35, H * .93, k), L = lerp(3, .6, Math.pow(k, .95)) * (.92 + r() * .16), n = k < .5 ? 6 : k < .85 ? 5 : 4; for (let j = 0; j < n; j++) { const a = j / n * 6.283 + i * 2.4 + (r() - .5) * .5, e = lerp(-.12, .6, k) + (r() - .5) * .3; fita(f, V(0, y + (r() - .5) * .5, 0), V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), L * (.88 + r() * .24), L * .95, L * .38, L * .2, 2, '#ffffff', .5, 1.15, (r() - .5) * .9); } }
    for (let j = 0; j < 3; j++) fita(f, V(0, H * .84, 0), V(Math.cos(j * 2.1) * .12, .99, Math.sin(j * 2.1) * .12).normalize(), H * .19, .55, 0, .03, 1, '#ffffff', .8, 1.15);
    return [fechar(t), fechar(f)];
  }
  // Tronco que se ramifica; devolve as pontas dos galhos
  function ramificar(t, r, { alto, grosso, niveis, filhos, abre, sobe, torto, hex }) {
    const pontas = [], galho = (p, d, c, g, n) => {
      const q = n === niveis ? 5 : 3, pts = [p.clone()], u = p.clone(), v = d.clone(); for (let i = 0; i < q; i++) { v.add(V((r() - .5) * torto, sobe * .25, (r() - .5) * torto)).normalize(); u.addScaledVector(v, c / q); pts.push(u.clone()); }
      const fim = n ? .62 : .25; tubo(t, pts, k => g * lerp(1, fim, k) * (n === niveis ? 1 + .55 * Math.exp(-k * 12) : 1), n === niveis ? 9 : n ? 5 : 3, hex); if (!n) return pontas.push(u.clone());
      const m = filhos[niveis - n], [a, b] = eixos(v), g0 = r() * 6.28; for (let i = 0; i < m; i++) { const w = g0 + i / m * 6.283 + (r() - .5) * .6, s = abre * (.75 + r() * .5), dir = v.clone().multiplyScalar(Math.cos(s)).addScaledVector(a, Math.cos(w) * Math.sin(s)).addScaledVector(b, Math.sin(w) * Math.sin(s)).normalize(), de = i ? pts[Math.max(1, q - (i % 2))] : u; galho(de, dir, c * (.55 + r() * .22), g * fim * .72, n - 1); }
    }; galho(V(0, -.6, 0), V(0, 1, 0), alto, grosso, niveis); return pontas;
  }
  function frondosa(seed, { alto = 3.6, tam = 2.7, achata = .8, hex = '#6f5a45', abre = .75, sobe = .5 } = {}) {
    const r = sorteador(seed), t = malha(), f = malha(), P = ramificar(t, r, { alto, grosso: .34, niveis: 3, filhos: [4, 3, 2], abre, sobe, torto: .35, hex }), c = V(); for (const p of P) c.add(p); c.divideScalar(P.length); const maxD = Math.max(...P.map(p => p.distanceTo(c)));
    for (const p of P) for (let j = 0; j < 3; j++) { // três folhas cruzadas por ponta, com normais de copa arredondada
      const s = tam * (.8 + r() * .45), n = V(r() - .5, (r() - .5) * 1.3 + (j ? 0 : .9), r() - .5).normalize(), [a, b] = eixos(n), o = p.clone().add(V(r() - .5, r() - .4, r() - .5).multiplyScalar(tam * .35)), g = r() * 6.28, i0 = f.pos.length / 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const e = a.clone().multiplyScalar(u * Math.cos(g) - v * Math.sin(g)).addScaledVector(b, u * Math.sin(g) + v * Math.cos(g)), q = o.clone().addScaledVector(e, s / 2); q.y = c.y + (q.y - c.y) * achata; const w = q.clone().sub(c), k = clamp(w.length() / (maxD + tam * .5), 0, 1); ponto(f, q, w.setY(w.y + maxD * .35).normalize(), u * .5 + .5, v * .5 + .5, '#ffffff', lerp(.42, 1.12, k) * (q.y < c.y ? .82 : 1)); }
      f.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); }
    return [fechar(t), fechar(f)];
  }
  function morta(seed) { const t = malha(); ramificar(t, sorteador(seed), { alto: 3.4, grosso: .36, niveis: 4, filhos: [3, 3, 2, 2], abre: .7, sobe: .28, torto: .75, hex: k => k > .7 ? '#241b17' : '#3a2d26' }); return [fechar(t)]; }
  function cacto(seed) {
    const r = sorteador(seed), t = malha(), gomo = n => a => .84 + .16 * Math.abs(Math.cos(a * n / 2)), ponta = k => k > .86 ? Math.sqrt(Math.max(0, 1 - ((k - .86) / .14) ** 2)) : 1, tom = k => k < .1 ? '#8a8258' : '#5f9352', H = 4.4 + r() * 1.2;
    const corpo = (pts, g, l) => tubo(t, new THREE.CatmullRomCurve3(pts).getPoints(18), k => Math.max(.01, g * ponta(k)), l * 2, tom, gomo(l)); corpo([V(0, -.5), V(.03, H * .5, 0), V(0, H)], .42, 11);
    const n = 2 + (r() * 2 | 0); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r(), y = H * (.36 + r() * .22), d = V(Math.cos(a), 0, Math.sin(a)), s = .95 + r() * .3, h = 1.1 + r() * 1.3; corpo([V(d.x * .2, y, d.z * .2), V(d.x * s * .75, y + .08, d.z * s * .75), V(d.x * s, y + .5, d.z * s), V(d.x * s, y + h, d.z * s)], .25, 8); }
    return [fechar(t)];
  }
  return { TEX, pino: TEX.pino_, casca, copado, palmeira, pinheiro, frondosa, morta, cacto };
})();
