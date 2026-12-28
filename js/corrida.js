// Regras da corrida. Cada carro vive em coordenadas da pista:
// p = distância percorrida, d = deslocamento lateral, psi = ângulo em relação à pista.
const PREMIOS = [1, .6, .4, .25, .15, .08];
const RIVAIS = ['Lia', 'Nico', 'Rafa', 'Yuki', 'Bruno'];

// Velocidade de base dos rivais: a do nível, puxada um pouco pelo carro de quem joga
const baseRival = (pista, carro, nivel) => pista.base + Math.max(0, carro.max * (1 + .04 * nivel.motor) - pista.base) * .6;
const maxRival = (pista, carro, nivel) => baseRival(pista, carro, nivel) * 1.07 * pista.ritmo;

class Corrida {
  constructor(pista, carro, visual, nivel, mapa, sorte = Math.random) {
    this.pista = pista; this.mapa = mapa || criarMapa(pista); for (const n of [...this.mapa.itens, ...this.mapa.moedas]) { n.volta = 0; n.marca = false; } this.t = this.mapa.tracado; this.L = this.t.comp;
    this.tempo = 0; this.larga = 3.9; this.fator = pista.premio / 1500; this.estado = 'contagem'; this.eventos = []; this.cars = []; this.chegadas = [];
    const f = 1 + .04 * nivel.motor, base = baseRival(pista, carro, nivel), puxa = (x, meu) => x + Math.max(0, meu - x) * .75, ader = puxa(43 + base / 32, carro.ader * (1 + .04 * nivel.pneu)), ace = puxa(13 + base / 40, carro.ace * (1 + .06 * nivel.turbo));
    const outros = CARROS.filter(c => c.id !== carro.id && !c.real).sort(() => sorte() - .5).slice(0, 5);
    outros.forEach((c, i) => {
      const forca = [1.07, 1.035, 1, .97, .94][i] * pista.ritmo;
      this.por({ nome: RIVAIS[i], c, v: { ...visualPadrao(c), cor: CORES[(i * 4 + 1 + (sorte() * 3 | 0)) % CORES.length] }, max: base * forca / 3.6, ace: ace - i * .5, ader: ader * (1 - i * .012), ia: { alvo: 0, pref: (i - 2) * 1.7, erro: sorte() * 9 } }, i);
    });
    this.eu = this.por({ nome: 'Você', c: carro, v: visual, max: carro.max * f / 3.6, ace: carro.ace * (1 + .06 * nivel.turbo), ader: carro.ader * (1 + .04 * nivel.pneu), rendeNitro: carro.nitro * (1 + .12 * nivel.nitro), ima: nivel.ima, bonus: 0, combo: 0, comboT: 0, nitro: 0, forte: 0, lado: null, vez: 0, conta: { moeda: 0, fino: 0, nitro: 0, duplo: 0, perdido: 0, batida: 0 } }, 5);
    this.pos();
  }
  por(o, i) {
    const k = Object.assign({ p: -10 - i * 7.5, d: i % 2 ? 3.6 : -3.6, psi: 0, vel: 0, giro: 0, nitro: 35, usando: false, desliza: 0, rola: 0, volta: 1, rendeNitro: 1, i }, o);
    k.ader *= this.pista.ader; k.m = criarCarro(k.c, k.v, 1); this.mapa.grupo.add(k.m); this.cars.push(k); return k;
  }
  // A próxima porta de nitro e quantos metros faltam para ela
  get porta() { const l = this.mapa.portas; return l[this.eu.vez % l.length]; }
  falta() { return this.porta.s + Math.floor(this.eu.vez / this.mapa.portas.length) * this.L - this.eu.p; }
  // Única decisão de quem joga: -1 esquerda, 0 duplo, 1 direita. Vale para a próxima porta e pode mudar até chegar nela.
  escolher(lado) {
    const n = this.porta.itens.find(x => x.lado === lado); if (this.eu.fim || !n || n.volta > this.tempo) return false;
    for (const x of this.porta.itens) x.marca = x === n; this.eu.lado = lado; return true;
  }
  passo(dt) {
    this.tempo += dt;
    if (this.estado === 'contagem' && this.tempo >= this.larga) { this.estado = 'valendo'; this.eventos.push(['largada']); }
    const solto = this.estado !== 'contagem';
    for (const k of this.cars) this.mover(k, dt, this.pilotar(k, dt), solto);
    this.bater();
    for (const k of this.cars) this.regras(k);
    this.passarPorta();
    this.manobras(dt);
    this.pos();
  }
  // Dinheiro no meio da corrida: nitros, moedas e finos, com multiplicador que zera ao perder um nitro
  premiar(tipo, valor, sobe) {
    const k = this.eu; k.combo = Math.min(4, k.combo + sobe); k.comboT = 4.5; k.conta[tipo]++; const v = Math.round(valor * this.fator * (1 + Math.floor(k.combo))); k.bonus += v; this.eventos.push(['bonus', tipo, v]);
  }
  passarPorta() {
    const k = this.eu; if (k.fim || this.falta() > -3.2) return;
    if (!k.pegou && this.porta.itens.some(n => n.volta <= this.tempo)) { k.combo = 0; k.conta.perdido++; this.eventos.push(['perdeu']); }
    for (const n of this.porta.itens) n.marca = false; k.lado = null; k.pegou = false; k.vez++;
  }
  manobras(dt) {
    const k = this.eu; if (k.fim || this.estado === 'contagem') return;
    if ((k.comboT -= dt) < 0) k.combo = 0;
    for (const n of this.mapa.moedas) if (n.volta <= this.tempo) { const s = mod(n.s - k.p + this.L / 2, this.L) - this.L / 2; if (Math.abs(s) < 2.6 + k.ima && Math.abs(n.d - k.d) < 1.6 + k.ima * .55) { n.volta = this.tempo + 12; this.premiar('moeda', 10, .1); } }
    for (const o of this.cars) if (o !== k) { const s = mod(o.p - k.p + this.L / 2, this.L) - this.L / 2; if (o.frente > 0 && s <= 0 && s > -6 && k.vel > 25 && Math.abs(o.d - k.d) < 3.4) this.premiar('fino', 60, .5); o.frente = s; }
  }
  pilotar(k, dt) {
    const eu = k === this.eu && !k.fim, falta = eu ? this.falta() : 1e9, e = {}, ia = k.ia ||= { alvo: 0, pref: 0, erro: 0 }, ka = this.t.em(k.p + 22 + k.vel * .35, 0, e).k;
    let alvo = clamp(ka * 520, -5, 5) + ia.pref * .8 + Math.sin(this.tempo * .4 + ia.erro) * 1.2;
    const rumo = alvo; for (const o of this.cars) if (o !== k) { const s = o.p - k.p; if (s > 0 && s < 16 && (!eu || falta > 45 || k.lado === null && falta > 20) && Math.abs(o.d - k.d) < 2.5 && o.vel < k.vel + 3) alvo = o.d > 0 ? o.d - 3.8 : o.d + 3.8; }
    if (eu) { // sem escolha, passa entre os caminhos e não pega nada
      if (k.lado !== null) { if (alvo === rumo || falta < 45) alvo = k.lado * FAIXA; } else if (falta < 70) alvo = (k.d < 0 ? -1 : 1) * FAIXA / 2;
    } else if (k.nitro < 60) for (const n of this.mapa.itens) if (n.disputado && !n.marca && n.volta <= this.tempo) { const s = mod(n.s - k.p, this.L); if (s > 0 && s < 60 && (k.i + k.volta) % 2) alvo = n.d; }
    ia.alvo = lerp(ia.alvo, clamp(alvo, -6.6, 6.6), 1 - Math.exp(-(eu ? 8 : 3) * dt));
    let lim = 1e9; for (let a = 0; a < 80; a += 16) { const c = Math.abs(this.t.em(k.p + a, 0, e).k); lim = Math.min(lim, Math.sqrt(k.ader * .93 / Math.max(c, 1e-4)) + a * .22); }
    if (eu) for (let a = 80; a < 340; a += 20) lim = Math.min(lim, Math.sqrt(k.ader * .9 / Math.max(Math.abs(this.t.em(k.p + a, 0, e).k), 1e-4) + 52 * (a - 25)));
    let quer = clamp((ia.alvo - k.d) * .045, -.35, .35);
    if (eu) { // indo para fora da curva, só o tanto que a aderência que sobra consegue parar
      const curva = this.t.em(k.p + k.vel * .25, 0, e).k * k.vel * k.vel / k.ader; if (quer * curva < 0) { const m = Math.sqrt(k.ader * Math.max(.04, 1 - Math.abs(curva)) * Math.abs(ia.alvo - k.d)) / Math.max(k.vel, 1); quer = clamp(quer, -m, m); }
    }
    return { giro: clamp((quer - k.psi) * 5 + this.t.em(k.p, 0, e).k * k.vel * k.vel / k.ader, -1, 1), gas: k.fim ? k.vel < 32 : k.vel < lim, freio: k.vel > lim + 3 || (k.fim && k.vel > 36), nitro: eu ? k.nitro > 0 && k.vel < lim : !k.fim && k.nitro > (k.usando ? 1 : 45) && Math.abs(ka) < .004 && this.tempo > this.larga + 3 };
  }
  mover(k, dt, c, solto) {
    const o = this.t.em(k.p, k.d, k.o ||= {});
    k.giro += clamp(c.giro - k.giro, -dt * 6, dt * 6);
    k.usando = solto && c.nitro && k.nitro > 0 && k.vel > 6;
    if (k.usando) k.nitro = Math.max(0, k.nitro - dt * 25 / k.rendeNitro);
    if (k.forte && !k.nitro) k.forte = 0;
    const max = k.max * (k.usando ? k.forte ? 1.36 : 1.24 : 1);
    let a = 0;
    if (solto) {
      if (c.freio) a = -38; else if (c.gas || k.usando) a = k.vel < max ? (k.ace + (k.usando ? k.forte ? 30 : 20 : 0)) * (1 - (k.vel / max) ** 2.4) + .4 : -9; else a = -7;
      a -= Math.sin(o.rampa) * 7;
    }
    k.gas = c.gas || k.usando; k.freia = c.freio;
    k.vel = Math.max(0, k.vel + a * dt);
    const v = k.vel, taxa = Math.min(v / 9, k.ader / Math.max(v, 1)), ds = v * Math.cos(k.psi) / Math.max(.4, 1 - k.d * o.k);
    // Ajuda leve de direção: a pista "leva" um pouco o carro nas curvas
    const ajuda = k.ia ? 0 : .3;
    k.psi += (k.giro * taxa - o.k * ds * (1 - ajuda)) * dt;
    if (Math.abs(c.giro) < .1) k.psi *= Math.exp(-1.6 * dt);
    k.psi = clamp(k.psi, -1.1, 1.1);
    const forca = Math.abs(k.giro) * smooth(25, 55, v); k.vel -= forca * v * .07 * dt;
    k.p += ds * dt; k.d += v * Math.sin(k.psi) * dt;
    const lim = MURO - k.c.W / 2 - .1;
    if (Math.abs(k.d) > lim) {
      const lado = Math.sign(k.d), imp = Math.max(0, lado * Math.sin(k.psi)); k.d = lado * lim;
      if (imp > 0) { k.vel *= 1 - Math.min(.45, imp * .9); k.psi = -lado * Math.min(.14, imp * .4); if (k === this.eu && imp > .12) { k.combo = 0; k.conta.batida++; } if (v > 8) this.eventos.push(['muro', k, lado, imp]); }
      k.vel *= Math.exp(-.35 * dt);
    }
    k.desliza = lerp(k.desliza, k.giro * smooth(18, 60, v) * .24, 1 - Math.exp(-7 * dt)); k.rola = lerp(k.rola, k.giro * smooth(5, 50, v) * .055, 1 - Math.exp(-6 * dt)); k.arf = lerp(k.arf || 0, clamp(a, -30, 25) * -.0011, 1 - Math.exp(-6 * dt));
    k.roda = (k.roda || 0) + v * dt / k.m.userData.raio;
  }
  bater() {
    for (let i = 0; i < this.cars.length; i++) for (let j = i + 1; j < this.cars.length; j++) {
      const a = this.cars[i], b = this.cars[j], s = b.p - a.p, d = b.d - a.d, ls = (a.c.L + b.c.L) / 2, ld = (a.c.W + b.c.W) / 2 + .05;
      // carros em voltas diferentes também se tocam
      const sr = mod(s + this.L / 2, this.L) - this.L / 2; if (Math.abs(sr) > ls || Math.abs(d) > ld) continue;
      const forca = Math.abs(a.vel - b.vel);
      if ((ls - Math.abs(sr)) / ls < (ld - Math.abs(d)) / ld) {
        const e = (ls - Math.abs(sr)) / 2 * Math.sign(sr || 1); a.p -= e; b.p += e; const tras = sr > 0 ? a : b, fr = tras === a ? b : a;
        if (tras.vel > fr.vel) { const m = (a.vel + b.vel) / 2; tras.vel = m - 1; fr.vel = m + 1; }
      } else { const e = (ld - Math.abs(d)) / 2 * Math.sign(d || 1); a.d -= e; b.d += e; a.psi -= Math.sign(d) * .02; b.psi += Math.sign(d) * .02; }
      if (forca > 2 && (a === this.eu || b === this.eu)) this.eventos.push(['toque', a, b, forca]);
    }
  }
  regras(k) {
    if (this.estado !== 'contagem') for (const n of this.mapa.itens) if (n.volta <= this.tempo && (k === this.eu ? n.marca : n.disputado && !n.marca)) {
      const s = mod(n.s - k.p + this.L / 2, this.L) - this.L / 2; if (Math.abs(s) > 2.8 || Math.abs(n.d - k.d) > (k === this.eu ? 2.7 : 1.9)) continue;
      n.volta = this.tempo + 7; k.nitro = Math.min(100, k.nitro + (k === this.eu ? 40 * n.vale : 34));
      if (k === this.eu) { k.pegou = true; if (n.vale > 1) { k.forte = 1; k.conta.duplo++; } this.premiar('nitro', 15 * n.vale, .3); k.comboT = 7; this.eventos.push(['nitro', n]); }
    }
    const v = clamp(Math.floor(k.p / this.L) + 1, 1, 99);
    if (v > k.volta) { k.volta = v; if (k === this.eu && !k.fim) { const q = this.tempo - (k.ini ?? this.larga); k.melhor = Math.min(k.melhor ?? 1e9, q); k.ini = this.tempo; if (v <= this.pista.voltas) this.eventos.push(['volta', v, q]); } }
    if (!k.fim && k.p >= this.pista.voltas * this.L) { k.fim = this.tempo - this.larga; this.chegadas.push(k); if (k === this.eu) { this.estado = 'fim'; this.eventos.push(['fim']); } }
  }
  ordem() { return [...this.cars].sort((a, b) => (a.fim || 1e9) - (b.fim || 1e9) || b.p - a.p); }
  lugar() { return this.ordem().indexOf(this.eu) + 1; }
  pos() {
    for (const k of this.cars) {
      const o = this.t.em(k.p, k.d, k.o ||= {}), u = k.m.userData;
      k.m.position.set(o.x, o.y + .02, o.z); k.m.rotation.set(-o.rampa * Math.cos(k.psi), o.rumo - k.psi - k.desliza, 0, 'YXZ');
      u.corpo.rotation.set(k.arf || 0, 0, k.rola); for (const r of u.rodas) { r.gira.rotation.x = k.roda || 0; if (r.frente) r.eixo.rotation.y = -k.giro * .38 + k.desliza; }
      u.chamas.visible = k.usando; if (k.usando) u.chamas.scale.set(k.forte ? 1.35 : 1, k.forte ? 1.35 : 1, (k.forte ? 1.4 : .75) + Math.random() * .5);
      u.mats.lanterna.emissiveIntensity = k.freia ? 6 : 1.4;
    }
  }
}
