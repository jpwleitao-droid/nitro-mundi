// Sons gerados na hora, sem arquivos.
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
  tocar(m) { this.musica = m; this.banda?.ligar(m); },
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

// Música calma composta na hora: acordes longos, piano elétrico e baixo suave a 72 bpm.
// A melodia é sorteada dentro da harmonia, então nunca se repete igual.
function Musica(c, saida) {
  const TEMPO = 60 / 72, BAR = TEMPO * 4, hz = n => 440 * 2 ** ((n - 69) / 12);
  // baixo e acorde de cada compasso (Ré maior), em duas partes que se alternam
  const A = [[38, [57, 61, 64, 66]], [35, [57, 59, 62, 66]], [43, [55, 59, 62, 66]], [45, [55, 59, 61, 64]]], B = [[40, [55, 59, 62, 66]], [42, [57, 61, 64, 66]], [43, [55, 59, 62, 69]], [45, [57, 59, 62, 64]]], FORMA = [...A, ...A, ...B, ...A], ESCALA = [66, 69, 71, 74, 76, 78, 81];
  const mestre = c.createGain(), seco = c.createGain(), eco = c.createConvolver(), molhado = c.createGain(); mestre.gain.value = 0; molhado.gain.value = .5; mestre.connect(saida); seco.connect(mestre); seco.connect(eco); eco.connect(molhado).connect(mestre);
  const n = c.sampleRate * 2.4 | 0, sala = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = sala.getChannelData(k); let s = 0; for (let i = 0; i < n; i++) { s += ((Math.random() * 2 - 1) - s) * .35; d[i] = s * (1 - i / n) ** 3; } } eco.buffer = sala;
  const voz = (t, dur, freq, tipo, vol, ataque, solta, corte, pan = 0) => {
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = tipo; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = corte; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.setTargetAtTime(0, t + Math.max(ataque, dur), solta);
    o.connect(f).connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(seco); } else g.connect(seco); o.start(t); o.stop(t + Math.max(ataque, dur) + solta * 6);
  };
  const tecla = (t, nota, v, pan) => { voz(t, .02, hz(nota), 'sine', .17 * v, .012, .55, 4000, pan); voz(t, .02, hz(nota) * 2, 'sine', .035 * v, .008, .22, 5000, pan); voz(t, .02, hz(nota) * 1.002, 'triangle', .05 * v, .015, .4, 1500, pan); };
  let i = 0, prox = 0, relogio = 0, onde = 3;
  const compasso = (t, k) => {
    const [b, ac] = FORMA[k % FORMA.length];
    ac.forEach((x, j) => { for (const d of [.997, 1.003]) voz(t, BAR * .8, hz(x) * d, 'triangle', .032, 1.1, .7, 850, (j - 1.5) * .35); });
    voz(t, TEMPO * 1.7, hz(b), 'sine', .2, .05, .25, 400); voz(t + TEMPO * 2.5, TEMPO, hz(b + (k % 2 ? 7 : 12)), 'sine', .11, .05, .25, 400);
    [0, 2, 3, 1, 2, 3].forEach((x, j) => { if (j === 0 || Math.random() < .72) tecla(t + TEMPO * (.5 + j * .5) + Math.random() * .015, ac[x], .5 + Math.random() * .2, -.3); });
    if (k % 8 > 1) for (const p of [[0, 1.5, 2.5], [1, 2, 3.5], [0, 3], [.5, 2]][Math.random() * 4 | 0]) { onde = clamp(onde + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0], 0, ESCALA.length - 1); let x = ESCALA[onde]; if (ac.some(y => Math.abs((x - y) % 12) === 1)) x = ac[3] + 12; tecla(t + TEMPO * p, x, .85, .3); }
  };
  const agendar = () => { if (c.state !== 'running') return; if (prox < c.currentTime) prox = c.currentTime + .1; while (prox < c.currentTime + 1.5) { compasso(prox, i++); prox += BAR; } };
  return { mestre, compasso, BAR, ligar(m) { mestre.gain.setTargetAtTime(m ? 1.2 : 0, c.currentTime, m ? 1 : .25); clearInterval(relogio); if (m) { agendar(); relogio = setInterval(agendar, 300); } } };
}
