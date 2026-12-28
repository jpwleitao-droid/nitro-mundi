// Regras da corrida. Cada carro vive em coordenadas da pista:
// p = distância percorrida, d = deslocamento lateral, psi = ângulo em relação à pista.
const PREMIOS = [1, .6, .4, .25, .15, .08];
const RIVAIS = ['Lia', 'Nico', 'Rafa', 'Yuki', 'Bruno'];

// Velocidade de base dos rivais: a do nível, puxada um pouco pelo carro de quem joga
const baseRival = (pista, carro, nivel) => pista.base + Math.max(0, carro.max * (1 + .04 * nivel.motor) - pista.base) * .6;
const maxRival = (pista, carro, nivel) => baseRival(pista, carro, nivel) * 1.07 * pista.ritmo;

class Corrida {
  constructor(pista, carro, visual, nivel, mapa, sorte = Math.random) {
    this.pista = pista; this.mapa = mapa || criarMapa(pista); for (const n of [...this.mapa.itens, ...this.mapa.moedas]) n.volta = 0; this.t = this.mapa.tracado; this.L = this.t.comp;
    this.tempo = 0; this.larga = 3.9; this.fator = pista.premio / 1500; this.estado = 'contagem'; this.eventos = []; this.cars = []; this.chegadas = [];
    const f = 1 + .04 * nivel.motor, base = baseRival(pista, carro, nivel), puxa = (x, meu) => x + Math.max(0, meu - x) * .75, ader = puxa(43 + base / 32, carro.ader * (1 + .04 * nivel.pneu)), ace = puxa(13 + base / 40, carro.ace * (1 + .06 * nivel.turbo));
    const outros = CARROS.filter(c => c.id !== carro.id && !c.real).sort(() => sorte() - .5).slice(0, 5);
    outros.forEach((c, i) => {
      const forca = [1.07, 1.035, 1, .97, .94][i] * pista.ritmo;
      this.por({ nome: RIVAIS[i], c, v: { ...visualPadrao(c), cor: CORES[(i * 4 + 1 + (sorte() * 3 | 0)) % CORES.length] }, max: base * forca / 3.6, ace: ace - i * .5, ader: ader * pista.ritmo ** 2 * (1 - i * .02), ia: { alvo: 0, pref: (i - 2) * 1.7, erro: sorte() * 9 } }, i);
    });
    this.eu = this.por({ nome: 'Você', c: carro, v: visual, max: carro.max * f / 3.6, ace: carro.ace * (1 + .06 * nivel.turbo), ader: carro.ader * (1 + .04 * nivel.pneu), rendeNitro: carro.nitro * (1 + .12 * nivel.nitro), ima: nivel.ima, forte: 0, bonus: 0, combo: 0, comboT: 0, conta: { moeda: 0, fino: 0, nitro: 0, duplo: 0, derrapa: 0, batida: 0 } }, 5);
    this.pos();
  }
  por(o, i) {
    const k = Object.assign({ p: -10 - i * 7.5, d: i % 2 ? 3.6 : -3.6, psi: 0, vel: 0, giro: 0, nitro: 35, usando: false, desliza: 0, rola: 0, volta: 1, rendeNitro: 1, i }, o);
    k.ader *= this.pista.ader; k.m = criarCarro(k.c, k.v, 1); this.mapa.grupo.add(k.m); this.cars.push(k); return k;
  }
  passo(dt, cmd) {
    this.tempo += dt;
    if (this.estado === 'contagem' && this.tempo >= this.larga) { this.estado = 'valendo'; this.eventos.push(['largada']); }
    const solto = this.estado !== 'contagem';
    for (const k of this.cars) this.mover(k, dt, k === this.eu && !k.fim ? this.ajudar(k, cmd) : this.pilotar(k, dt), solto);
    this.bater();
    for (const k of this.cars) this.regras(k);
    this.manobras(dt);
    this.pos();
  }
  // Dinheiro no meio da corrida: moedas, finos e derrapagens, com multiplicador
  premiar(tipo, valor, sobe) {
    const k = this.eu; k.combo = Math.min(4, k.combo + sobe); k.comboT = 4.5; k.conta[tipo]++; const v = Math.round(valor * this.fator * (1 + Math.floor(k.combo))); k.bonus += v; this.eventos.push(['bonus', tipo, v]);
  }
  manobras(dt) {
    const k = this.eu; if (k.fim || this.estado === 'contagem') return;
    if ((k.comboT -= dt) < 0) k.combo = 0;
    for (const n of this.mapa.moedas) if (n.volta <= this.tempo) { const s = mod(n.s - k.p + this.L / 2, this.L) - this.L / 2; if (Math.abs(s) < 2.6 + k.ima && Math.abs(n.d - k.d) < 2.1 + k.ima * .5) { n.volta = this.tempo + 12; k.moedaT = this.tempo; this.premiar('moeda', 3, .05); } }
    for (const o of this.cars) if (o !== k) { const s = mod(o.p - k.p + this.L / 2, this.L) - this.L / 2; if (o.frente > 0 && s <= 0 && s > -6 && k.vel > 25 && Math.abs(o.d - k.d) < 3.4) this.premiar('fino', 60, .5); o.frente = s; }
    if (Math.abs(k.desliza) > .165 && k.vel > 36) { k.arrasto = (k.arrasto || 0) + dt; if (k.arrasto > .8) { k.arrasto = 0; this.premiar('derrapa', 30, .25); } } else k.arrasto = 0;
  }
  // Velocidade segura para as curvas que vêm pela frente
  limite(k, folga = .93) {
    let lim = 1e9; for (let a = 0; a < 80; a += 16) { const c = Math.abs(this.t.em(k.p + a, 0, this.aux ||= {}).k); lim = Math.min(lim, Math.sqrt(k.ader * folga / Math.max(c, 1e-4)) + a * .22); } return lim;
  }
  // Sem ninguém virando, o carro segue as moedas até o fim da fileira. Um nitro quase na frente
  // tem a vez, menos no meio de uma fileira já começada.
  isca(k) {
    if (k.mira) { const s = mod(k.mira.s - k.p, this.L); if (s < 90 && k.mira.volta <= this.tempo) return { d: k.mira.d, falta: s }; k.mira = null; }
    let m = null, falta = 50 + k.vel * 1.1; const olhar = (l, perto) => { for (const n of l) if (n.volta <= this.tempo) { const s = mod(n.s - k.p, this.L); if (s > 1 && s < falta && Math.abs(n.d - k.d) < perto) { falta = s; m = n; } } };
    olhar(this.mapa.moedas, 20); if (falta > 35 + k.vel * .8 && this.tempo - (k.moedaT ?? -9) > .6) olhar(this.mapa.itens, 2.4);
    return m && { d: m.d, falta };
  }
  // Ajuda de direção: o carro acompanha a curva sozinho e os botões só levam para um lado ou outro.
  // Perto do muro o desvio diminui, e em curva fechada demais ele alivia um pouco a velocidade.
  ajudar(k, c) {
    const v = Math.max(k.vel, 1), curva = this.t.em(k.p + v * .12, 0, this.aux ||= {}).k * v * v / k.ader, sobra = MURO - k.c.W / 2 - .7;
    let quer = c.giro * lerp(.3, .2, smooth(20, 70, v));
    // Ao soltar o botão alinhado com um nitro, ele vira o alvo até ser pego
    if (c.giro) { k.virou = 1; k.mira = null; } else if (k.virou) { k.virou = 0; let p = 80; for (const n of this.mapa.itens) { const s = mod(n.s - k.p, this.L); if (n.volta <= this.tempo && s < p && Math.abs(n.d - k.d) < 3) { p = s; k.mira = n; } } }
    let calma = 1; if (!c.giro) { const n = this.isca(k); if (n && (n.d - k.d) * curva < -.6) calma = .9; if (n) quer = clamp((n.d - k.d) / Math.max(n.falta, v * .2, 8) * 1.7, -.24, .24); }
    const espaco = Math.max(0, sobra - Math.sign(quer || k.psi) * k.d), m = Math.sqrt(k.ader * Math.max(.05, 1 - (quer * curva < 0 ? Math.abs(curva) : 0)) * espaco) / v; quer = clamp(quer, -m, m);
    if (!quer && Math.abs(k.d) > sobra) quer = -Math.sign(k.d) * .04;
    const lim = this.limite(k) * calma; return { ...c, giro: clamp((quer - k.psi) * 5 + curva, -1, 1), gas: c.gas && v < lim, freio: c.freio || v > lim + 4 };
  }
  pilotar(k, dt) {
    const e = {}, ia = k.ia ||= { alvo: 0, pref: 0, erro: 0 }, ka = this.t.em(k.p + 22 + k.vel * .35, 0, e).k;
    let alvo = clamp(ka * 520, -5, 5) + ia.pref * .8 + Math.sin(this.tempo * .4 + ia.erro) * 1.2;
    for (const o of this.cars) if (o !== k) { const s = o.p - k.p; if (s > 0 && s < 16 && Math.abs(o.d - k.d) < 2.5 && o.vel < k.vel + 3) alvo = o.d > 0 ? o.d - 3.8 : o.d + 3.8; }
    if (k.nitro < 60) for (const n of this.mapa.itens) if (n.vale < 2 && n.volta <= this.tempo) { const s = mod(n.s - k.p, this.L); if (s > 5 && s < 45) alvo = lerp(alvo, n.d, .6); }
    ia.alvo = lerp(ia.alvo, clamp(alvo, -6.6, 6.6), 1 - Math.exp(-3 * dt));
    const lim = this.limite(k), quer = clamp((ia.alvo - k.d) * .045, -.35, .35);
    return { giro: clamp((quer - k.psi) * 5 + this.t.em(k.p, 0, e).k * k.vel * k.vel / k.ader, -1, 1), gas: k.fim ? k.vel < 32 : k.vel < lim, freio: k.vel > lim + 3 || (k.fim && k.vel > 36), nitro: !k.fim && k.nitro > (k.usando ? 1 : 45) && Math.abs(ka) < .004 && this.tempo > this.larga + 3 };
  }
  mover(k, dt, c, solto) {
    const o = this.t.em(k.p, k.d, k.o ||= {});
    k.giro += clamp(c.giro - k.giro, -dt * 6, dt * 6);
    k.usando = solto && c.nitro && k.nitro > 0 && k.vel > 6;
    if (k.usando) { const g = dt * 25 / k.rendeNitro; k.nitro = Math.max(0, k.nitro - g); if (k.forte) k.forte = Math.max(0, k.forte - g); }
    const max = k.max * (k.usando ? k.forte ? 1.36 : 1.24 : 1);
    let a = 0;
    if (solto) {
      if (c.freio) a = -38; else if (c.gas || k.usando) a = k.vel < max ? (k.ace + (k.usando ? k.forte ? 30 : 20 : 0)) * (1 - (k.vel / max) ** 2.4) + .4 : -9; else a = -7;
      a -= Math.sin(o.rampa) * 7;
    }
    k.gas = c.gas || k.usando; k.freia = c.freio;
    k.vel = Math.max(0, k.vel + a * dt);
    const v = k.vel, taxa = Math.min(v / 9, k.ader / Math.max(v, 1)), ds = v * Math.cos(k.psi) / Math.max(.4, 1 - k.d * o.k);
    k.psi += (k.giro * taxa - o.k * ds) * dt;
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
    if (this.estado !== 'contagem') for (const n of this.mapa.itens) if (n.volta <= this.tempo && (n.vale < 2 || k === this.eu)) {
      const s = mod(n.s - k.p + this.L / 2, this.L) - this.L / 2;
      if (Math.abs(s) < 2.8 && Math.abs(n.d - k.d) < (k === this.eu ? 2.4 : 1.75) + (k.ima || 0) * .4) { n.volta = this.tempo + 7; k.nitro = Math.min(100, k.nitro + 34 * n.vale); if (k === this.eu) { if (n.vale > 1) { k.forte = 68; k.conta.duplo++; } k.conta.nitro++; k.comboT = 4.5; this.eventos.push(['nitro', n]); } }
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
