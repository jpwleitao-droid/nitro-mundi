// Efeitos e música do menu são gerados na hora; o tema de cada mundo vem de som/*.mp3 (feitos por ferramentas/gravar.js).
// Cada tema: duração do laço em segundos (o arquivo traz meio segundo repetido em cada ponta) e volume para soar igual à música do menu.
const LACO = { praia: [66.2069, 0.92], gelo: [62.9508, 0.84], canion: [68.5714, 0.97], apocalipse: [76.8, 0.91], doce: [55.6522, 0.85], neon: [62.9508, 0.75], trem: [53.3333, 0.78], submerso: [73.8462, 1.00], carnaval: [58.1818, 0.76], floresta: [68.5714, 0.83], fabrica: [60, 0.85], ilhas: [49.6552, 0.79], orbital: [61.9355, 0.78], vulcao: [58.1818, 0.88], geleira: [60, 0.73] };
const Som = {
  mudo: false, musica: true,
  ligar() {
    if (this.c) return this.c.resume?.();
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      const c = this.c = new A(); this.geral = c.createGain(); this.geral.gain.value = this.mudo ? 0 : .5; this.geral.connect(c.destination);
      this.filtro = c.createBiquadFilter(); this.filtro.type = 'lowpass'; this.vm = c.createGain(); this.vm.gain.value = 0; this.filtro.connect(this.vm).connect(this.geral);
      this.o = [1, .5, 1.51].map((k, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = i === 1 ? 'square' : 'sawtooth'; g.gain.value = [.3, .22, .1][i]; o.connect(g).connect(this.filtro); o.start(); o.k = k; return o; });
      const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.ruido = b; const r = c.createBufferSource(); r.buffer = b; r.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = .6; this.vn = c.createGain(); this.vn.gain.value = 0; r.connect(f).connect(this.vn).connect(this.geral); r.start();
      this.banda = Musica(c, this.geral); this.tocar(this.musica);
    } catch { this.c = null; }
  },
  tocar(m) { this.musica = m; this.tema(this.mundo); },
  // Música do lugar: `null` é o menu (a banda de guitarras); com um mundo, toca o tema dele assim que a gravação ficar pronta
  tema(mundo) {
    this.mundo = mundo; if (!this.c) return; const c = this.c, vez = this.vezTema = (this.vezTema || 0) + 1;
    if (this.faixa) { const { s, g } = this.faixa; g.gain.setTargetAtTime(0, c.currentTime, .15); s.stop(c.currentTime + 1); this.faixa = null; }
    this.banda.ligar(this.musica && !mundo); if (!mundo || !this.musica) return;
    if (this.gravado?.mundo !== mundo) { this.gravado = { mundo }; this.gravado.pronto = fetch(`som/${mundo}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(a => c.decodeAudioData(a)); } // só a última fica na memória
    const alvo = this.gravado; alvo.pronto.then(b => {
      if (vez !== this.vezTema) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = .4; s.loopEnd = .4 + LACO[mundo][0]; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(LACO[mundo][1], c.currentTime + .25); s.connect(g).connect(this.geral); s.start(0, s.loopStart); this.faixa = { s, g };
    }).catch(() => { if (this.gravado === alvo) this.gravado = null; if (vez === this.vezTema) this.banda.ligar(this.musica); });
  },
  esconder(f) { this.c?.[f ? 'suspend' : 'resume'](); }, // aba em segundo plano fica em silêncio
  mudar(m) { this.mudo = m; if (this.c) this.geral.gain.value = m ? 0 : .5; },
  motor(giros, m, kmh, gas, nitro, derrapa) {
    if (!this.c) return; const t = this.c.currentTime, hz = 34 + m * 5 + giros * 13 + (nitro ? 18 : 0);
    for (const o of this.o) o.frequency.setTargetAtTime(hz * o.k, t, .05);
    this.filtro.frequency.setTargetAtTime(260 + hz * (gas ? 9 : 4), t, .06); this.vm.gain.setTargetAtTime(gas ? .2 : .11, t, .08); this.vn.gain.setTargetAtTime(nitro ? .24 : derrapa ? .09 : kmh / 7000, t, .05);
  },
  parar() { if (this.c) { this.vm.gain.setTargetAtTime(0, this.c.currentTime, .15); this.vn.gain.setTargetAtTime(0, this.c.currentTime, .15); } },
  bipe(hz, dur = .15, tipo = 'square', vol = .2, atraso = 0) {
    if (!this.c) return; const c = this.c, t = c.currentTime + atraso, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(this.geral); o.start(t); o.stop(t + dur);
  },
  nitro() { [660, 880, 1320].forEach((h, i) => this.bipe(h, .12, 'triangle', .35, i * .05)); },
  moeda() { [988, 1319].forEach((h, i) => this.bipe(h, .25, 'square', .12, i * .08)); },
  vitoria() { [523, 659, 784, 1047].forEach((h, i) => this.bipe(h, .4, 'triangle', .4, i * .13)); },
  batida(f) { if (!this.c) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = this.ruido; q.type = 'lowpass'; q.frequency.value = 500; g.gain.setValueAtTime(Math.min(.9, f), c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .25); s.connect(q).connect(g).connect(this.geral); s.start(); s.stop(c.currentTime + .25); },
};

// Música original tocada na hora por uma banda sintetizada: guitarras, baixo e bateria leve, 104 bpm, Mi menor.
// As cordas são simuladas (Karplus-Strong): um sopro de ruído preso num laço do tamanho da nota.
function Musica(c, saida) {
  const TEMPO = 60 / 104, BAR = TEMPO * 4, hz = n => 440 * 2 ** ((n - 69) / 12), TX = 24000, cordas = {};
  const mestre = c.createGain(), no = (tipo, o = {}) => { const x = c[tipo](); for (const k in o) x[k]?.setValueAtTime ? x[k].value = o[k] : x[k] = o[k]; return x; }, liga = (...l) => { l.reduce((a, b) => (a.connect(b), b)); return l[0]; };
  mestre.gain.value = 0; mestre.connect(saida);
  // Sala curta e eco da guitarra solo
  const sala = c.createConvolver(), n = c.sampleRate * 1.3 | 0, bs = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = bs.getChannelData(k); let s = 0; for (let i = 0; i < n; i++) { s += ((Math.random() * 2 - 1) - s) * .4; d[i] = s * (1 - i / n) ** 3; } } sala.buffer = bs; liga(sala, no('createGain', { gain: .3 }), mestre);
  const curva = k => { const a = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; a[i] = Math.tanh(x * k) / Math.tanh(k); } return a; };
  // Amplificadores: um quase limpo para dedilhado e batida, outro com leve distorção para a solo e a base
  const amp = (ganho, dist, corte, vol, eco) => { const e = no('createGain', { gain: ganho }), w = no('createWaveShaper', { curve: curva(dist), oversample: '2x' }), v = no('createGain', { gain: vol }); liga(e, no('createBiquadFilter', { type: 'highpass', frequency: 110 }), w, no('createBiquadFilter', { type: 'peaking', frequency: 1500, Q: .8, gain: 4 }), no('createBiquadFilter', { type: 'lowpass', frequency: corte }), v, mestre); liga(v, no('createGain', { gain: eco }), sala); return e; };
  const limpa = amp(.9, 1.1, 4600, .5, .5), solo = amp(1.6, 3.2, 3300, .3, .7), base = amp(1.5, 3.6, 2400, .17, .15);
  { const d = no('createDelay', { delayTime: TEMPO * .75 }), r = no('createGain', { gain: .28 }); solo.connect(d); d.connect(r); r.connect(d); liga(d, no('createBiquadFilter', { type: 'lowpass', frequency: 1800 }), no('createGain', { gain: .16 }), mestre); }
  const corda = (nota, brilho, dura) => cordas[nota + '|' + brilho + '|' + dura] ||= (() => {
    const f = hz(nota), N = Math.round(TX / f - .5), tam = TX * Math.min(2.6, dura + .3) | 0, b = c.createBuffer(1, tam, TX), d = b.getChannelData(0), g = Math.pow(.001, 1 / (f * dura)), r = sorteador(nota * 31 + 7), s0 = new Float32Array(N); let s = 0, media = 0;
    for (let i = 0; i < N; i++) { s += ((r() * 2 - 1) - s) * brilho; s0[i] = s; media += s / N; } const palheta = Math.max(1, N * .17 | 0); let pico = 0;
    for (let i = 0; i < tam; i++) { d[i] = i < N ? (s0[i] - media) - (s0[mod(i - palheta, N)] - media) * .85 : g * .5 * (d[i - N] + (i > N ? d[i - N - 1] : 0)); pico = Math.max(pico, Math.abs(d[i])); }
    for (let i = 0; i < tam; i++) d[i] *= Math.min(1, i / 20, (tam - i) / 800) / pico; b.afina = f / (TX / (N + .5)); return b;
  })();
  // jeito: vib = vibrato, de = semitons de onde a nota é puxada
  const toca = (amp, t, nota, dur, vol, { brilho = .5, dura = 2.2, vib = 0, de = 0, pan = 0 } = {}) => {
    const s = c.createBufferSource(), g = c.createGain(), b = corda(nota, brilho, dura); s.buffer = b; const p = s.playbackRate; p.setValueAtTime(b.afina * 2 ** (de / 12), t); if (de) p.linearRampToValueAtTime(b.afina, t + .11);
    if (vib) { const o = no('createOscillator', { frequency: 5.4 }), v = c.createGain(); v.gain.setValueAtTime(0, t + .22); v.gain.linearRampToValueAtTime(b.afina * .007 * vib, t + .55); liga(o, v, p); o.start(t); o.stop(t + dur + .3); }
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur); g.gain.setTargetAtTime(0, t + dur, .035); s.connect(g); if (pan && c.createStereoPanner) { const q = no('createStereoPanner', { pan }); g.connect(q).connect(amp); } else g.connect(amp); s.start(t); s.stop(t + dur + .3);
  };
  // Bateria e baixo
  const ruido = c.createBuffer(1, c.sampleRate * .4 | 0, c.sampleRate); { const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const chia = (t, vol, dur, tipo, freq) => { const s = no('createBufferSource', { buffer: ruido }), g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); liga(s, no('createBiquadFilter', { type: tipo, frequency: freq, Q: .7 }), g, mestre); s.start(t, Math.random() * .1); s.stop(t + dur); };
  const tom = (t, de, ate, vol, dur) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + .07); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); liga(o, g, mestre); o.start(t); o.stop(t + dur); };
  const bumbo = (t, v = 1) => tom(t, 130, 48, .5 * v, .24), caixaR = (t, v = 1) => { chia(t, .17 * v, .16, 'bandpass', 2100); tom(t, 230, 165, .13 * v, .1); }, prato = (t, v = 1, d = .045) => chia(t, .06 * v, d, 'highpass', 7600);
  const baixo = (t, nota, dur) => { const o = no('createOscillator', { type: 'triangle', frequency: hz(nota) }), g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.27, t + .012); g.gain.setTargetAtTime(.17, t + .03, .12); g.gain.setTargetAtTime(0, t + dur, .03); liga(o, no('createBiquadFilter', { type: 'lowpass', frequency: 620 }), g, mestre); o.start(t); o.stop(t + dur + .25); };
  // Acordes: nota do baixo e as cordas do dedilhado, da grave à aguda
  const AC = { Em: [28, [52, 59, 64, 67, 71]], G: [31, [55, 59, 62, 67, 71]], D: [26, [50, 57, 62, 66, 69]], A: [33, [57, 61, 64, 69, 73]], C: [24, [48, 55, 60, 64, 67]], Am: [33, [57, 60, 64, 69, 72]], B: [35, [47, 54, 59, 63, 66]] };
  // Melodias escritas: [tempo, nota, duração, jeito]. Um trecho de 4 compassos por item.
  const RIFF = [[0, 64, .5], [.5, 67, .5], [1, 69, .9, 'p'], [2, 67, .5], [2.5, 64, 1.3, 'v'], [4, 67, .5], [4.5, 69, .5], [5, 71, .9], [6, 69, .5], [6.5, 67, 1.3, 'v'], [8, 69, .5], [8.5, 66, .5], [9, 62, .9], [10, 66, .5], [10.5, 69, 1.3, 'v'], [12, 73, .9, 'p'], [13, 71, .5], [13.5, 69, .5], [14, 64, 1.7, 'v']];
  const REFRAO = [[0, 76, 1.4, 'p'], [1.5, 74, .5], [2, 72, .9], [3, 71, .9], [4, 71, 1.4, 'v'], [5.5, 67, .5], [6, 69, .5], [6.5, 71, 1.2], [8, 74, 1.4, 'p'], [9.5, 72, .5], [10, 71, .9], [11, 69, .9], [12, 71, .5], [12.5, 67, .5], [13, 64, 2.6, 'v']];
  const PONTE = [[1, 72, .5], [1.5, 71, .5], [2, 69, 1.6, 'v'], [5, 71, .5], [5.5, 69, .5], [6, 67, 1.6, 'v'], [9, 72, .5], [9.5, 74, .5], [10, 76, 1.6, 'p'], [12, 75, .9], [13, 71, .9], [14, 75, 1.7, 'v']];
  // Forma da música: acordes, energia (0 a 2) e melodia
  const FORMA = [[['Em', 'G', 'D', 'A'], 0], [['Em', 'G', 'D', 'A'], 1, RIFF], [['Em', 'G', 'D', 'A'], 1, RIFF], [['C', 'G', 'D', 'Em'], 2, REFRAO], [['C', 'G', 'D', 'Em'], 2, REFRAO], [['Em', 'G', 'D', 'A'], 1], [['Em', 'G', 'D', 'A'], 1, RIFF], [['Am', 'Em', 'C', 'B'], 1, PONTE], [['C', 'G', 'D', 'Em'], 2, REFRAO], [['C', 'G', 'D', 'Em'], 2, REFRAO]];
  const DEDO = [0, 2, 3, 4, 2, 3, 1, 3], humano = () => Math.random() * .008;
  let i = 0, prox = 0, relogio = 0;
  const compasso = (t, k) => {
    const [ac, forca, mel] = FORMA[(k >> 2) % FORMA.length], b = k & 3, [grave, notas] = AC[ac[b]], q = x => t + x * TEMPO;
    if (forca < 2) DEDO.forEach((x, j) => toca(limpa, q(j * .5) + humano(), notas[x], TEMPO * 1.1, (j % 4 ? .34 : .46) * (forca && mel ? .8 : 1), { pan: -.35 }));
    else for (const [x, v, sobe] of [[0, 1], [1, .75], [1.5, .55, 1], [2.5, .7, 1], [3, .85], [3.5, .5, 1]]) (sobe ? [...notas].reverse().slice(0, 3) : notas).forEach((y, j) => toca(limpa, q(x) + j * .011 + humano(), y, TEMPO * .6, .2 * v, { pan: -.35, brilho: .6 }));
    if (forca) for (const x of forca > 1 ? [0, 1.5, 2, 3.5] : [0, .5, 1, 1.5, 2, 2.5, 3, 3.5]) for (const y of [notas[0], notas[0] + 7]) toca(base, q(x) + humano(), y, forca > 1 ? TEMPO * 1.2 : TEMPO * .22, forca > 1 ? .42 : .3, { brilho: .35, pan: .4 });
    if (mel) for (const [x, nota, d, jeito] of mel) if (x >= b * 4 && x < b * 4 + 4) toca(solo, q(x - b * 4) + humano(), nota, d * TEMPO, .46, { brilho: .45, dura: 3, vib: jeito === 'v' ? 1 : 0, de: jeito === 'p' ? -2 : 0, pan: .1 });
    const g = grave < 28 ? grave + 12 : grave; for (const [x, d, y] of forca ? [[0, .9, 0], [1, .4, 0], [1.5, .9, 0], [2.5, .4, 12], [3, .9, 7]] : [[0, 1.8, 0], [2.5, 1.2, 0]]) baixo(q(x), g + y, d * TEMPO);
    if (!forca) { if (b > 1) for (let x = 0; x < 4; x++) prato(q(x), .7); return; }
    bumbo(q(0)); bumbo(q(2.5), .8); if (forca > 1) bumbo(q(1.5), .6); caixaR(q(1)); caixaR(q(3)); for (let x = 0; x < 8; x++) prato(q(x / 2), x % 2 ? .6 : 1, forca > 1 && x === 7 ? .2 : .045);
    if (b === 3) { caixaR(q(3.5), .6); caixaR(q(3.75), .7); } if (b === 0 && k % 8 === 4) chia(q(0), .09, 1.1, 'highpass', 5200);
  };
  const agendar = () => { if (c.state !== 'running') return; if (prox < c.currentTime) prox = c.currentTime + .1; while (prox < c.currentTime + 1.5) { compasso(prox, i++); prox += BAR; } };
  return { mestre, compasso, BAR, ligar(m) { mestre.gain.setTargetAtTime(m ? .9 : 0, c.currentTime, m ? .5 : .25); clearInterval(relogio); if (m) { agendar(); relogio = setInterval(agendar, 300); } } };
}
