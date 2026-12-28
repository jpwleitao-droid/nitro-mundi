// A ilustração da trilha: uma estrada só, que atravessa os seis mundos da esquerda para a direita.
// Tudo é desenhado aqui em formas vetoriais, com as cores de cada mundo.
const Trilha = (() => {
  const W = 960, H = 400, HOR = 118; // cada mundo ocupa W x H; HOR é a linha do horizonte
  const ALTURAS = [[318, 262, 188, 172, 236, 318, 300, 214], [186, 252, 326, 300, 214, 176, 236, 300], [330, 268, 190, 230, 316, 322, 236, 188], [240, 316, 318, 232, 174, 214, 300, 262], [186, 190, 262, 328, 290, 206, 184, 262], [326, 314, 232, 176, 206, 296, 322, 246]];
  const NOS = ALTURAS.map((l, m) => l.map((y, n) => [m * W + 68 + n * 117, y])), P = NOS.flat();
  // Caminho suave que passa por todos os níveis
  const tudo = [[-120, 300], ...P, [6 * W + 120, 220]], n1 = v => v.toFixed(1);
  let estrada = `M${tudo[0]}`; const amostra = [];
  for (let i = 0; i < tudo.length - 1; i++) { const a = tudo[Math.max(0, i - 1)], b = tudo[i], c = tudo[i + 1], d = tudo[Math.min(tudo.length - 1, i + 2)], u = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 5], v = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 5]; estrada += `C${[...u, ...v, ...c].map(n1).join(' ')}`; for (let k = 0; k < 10; k++) { const t = k / 10, s = 1 - t; amostra.push([0, 1].map(j => s * s * s * b[j] + 3 * s * s * t * u[j] + 3 * s * t * t * v[j] + t * t * t * c[j])); } }
  const longe = (x, y) => { let m = 1e9; for (const q of amostra) m = Math.min(m, Math.hypot(q[0] - x, (q[1] - y) * 1.25)); return m; };

  const f = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`, li = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`, ci = (x, y, r, c, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${e}/>`, el = (x, y, a, b, c, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${e}/>`, ret = (x, y, w, h, c, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${e}/>`;
  const som = (a, c = '#0002') => el(a * .25, 0, a, a * .28, c);
  // Peças de cada mundo, com a base em (0,0). Luz vindo da esquerda.
  const PECAS = {
    praia: [
      () => som(17) + li('M0 0C3 -16 -1 -30 7 -46', '#8a5a34', 5) + li('M-1 -2C2 -16 -2 -30 6 -45', '#b98350', 1.8) + [[-24, -8], [-20, 9], [22, -10], [24, 7], [2, -20], [8, 16]].map(([x, y], i) => f(`M7 -47Q${7 + x * .6} ${-62 + y * .4} ${7 + x} ${-44 + y}Q${7 + x * .5} ${-50 + y * .5} 7 -47Z`, i % 2 ? '#2f8a45' : '#4bab54')).join('') + ci(5, -44, 2.6, '#5d3c22') + ci(9.500, -43, 2.6, '#6f4a2b'),
      () => som(15) + li('M0 0L3 -28', '#f4efe2', 2.4) + f('M-15 -22Q-4 -42 9 -39Q22 -36 23 -16Q14 -22 4 -21Q-6 -26 -15 -22Z', '#e23b2c') + f('M-3 -24Q0 -36 9 -39Q12 -30 11 -20Q4 -22 -3 -24Z', '#fff') + ret(12, -5, 17, 4, '#1aa3bd', ' rx="2"'),
      () => som(12) + f('M-11 0L-7 -40H7L11 0Z', '#fff') + f('M-9.6 -14L-8.300 -27H8.300L9.600 -14Z', '#e23b2c') + f('M0 0L0 -40H7L11 0Z', '#0b1a2122') + ret(-8, -50, 16, 10, '#ffe08a') + f('M-10 -50L0 -59L10 -50Z', '#b52a1e'),
    ],
    canion: [
      () => som(32) + f('M-34 0L-27 -36L-19 -42L-14 -58L14 -60L20 -44L28 -38L35 0Z', '#c4633a') + f('M4 0L2 -59L14 -60L20 -44L28 -38L35 0Z', '#8f3f25') + li('M-30 -16H31M-26 -31H27M-17 -48H17', '#e79a63', 3, ' opacity=".7"'),
      () => som(9) + li('M0 0V-34', '#3f7a4a', 9) + li('M-12 -24V-17Q-12 -12 0 -12M12 -30V-23Q12 -18 0 -18', '#3f7a4a', 6) + li('M-2 -2V-33', '#6fa864', 2),
      () => som(34) + f('M-36 0C-36 -50 -18 -64 4 -62C28 -60 38 -38 36 0H20C20 -26 14 -40 0 -40C-14 -40 -20 -26 -19 0Z', '#cf7044') + f('M4 -62C28 -60 38 -38 36 0H20C20 -26 14 -40 0 -40Z', '#95452a'),
      () => som(12) + f('M-13 0L-9 -10L1 -14L12 -7L14 0Z', '#b9603a') + f('M1 -14L12 -7L14 0H3Z', '#85402a'),
    ],
    doce: [
      () => som(11) + ret(-1.700, -36, 3.4, 36, '#fff') + ci(0, -44, 15, '#ff5f9e') + li('M0 -44C4 -48 9 -42 4 -37C-3 -31 -12 -39 -9 -48C-5 -58 9 -57 12 -47', '#fff', 3.6),
      () => som(20) + `<path d="M0 -40A20 20 0 1 0 .1 -40ZM0 -27A7 7 0 1 1 -.1 -27Z" fill="#d9954d" fill-rule="evenodd"/><path d="M0 -39A18.500 18 0 1 0 .1 -39ZM0 -29A9 8.500 0 1 1 -.1 -29Z" fill="#8a4a2e" fill-rule="evenodd"/>` + li('M-11 -32L-8 -30M10 -33L13 -30M-14 -16L-11 -18M9 -11L12 -13M-2 -35L1 -37', '#ffe27a', 2.6) + li('M-15 -24L-13 -21M14 -21L15 -18M-3 -7L0 -6', '#6fdcf2', 2.6),
      () => som(12) + f('M-11 -24H11L0 4Z', '#dfa15c') + li('M-7 -17L4 -8M7 -17L-4 -8', '#b97b3c', 1.6) + ci(0, -30, 13, '#ffc4dc') + ci(-1, -45, 10, '#fff4d6') + ci(1, -56, 4, '#e0243f') + ci(-5, -34, 3, '#fff8'),
      () => som(17) + f('M-18 0Q-19 -26 0 -26T18 0Z', '#8ee0c0') + f('M4 -26Q19 -24 18 0H8Q10 -16 4 -26Z', '#5fbf9f') + ci(-7, -15, 3, '#fff9'),
    ],
    gelo: [
      () => som(15) + ret(-2.500, -7, 5, 8, '#6b4a35') + f('M-17 -5L0 -30L17 -5Z', '#1f5e5a') + f('M-14 -18L0 -42L14 -18Z', '#2a7269') + f('M-10 -32L0 -54L10 -32Z', '#378a7c') + f('M-10 -32L0 -54L4 -45L-2 -38ZM-14 -18L-8 -28L1 -26L-5 -19ZM-17 -5L-10 -16L0 -14L-7 -6Z', '#f3faff'),
      () => som(13, '#23507033') + ci(0, -9, 11, '#fff') + ci(0, -25, 8, '#fff') + f('M3 -33A8 8 0 0 1 3 -17A8 11 0 0 1 5 1A11 11 0 0 0 5 -19Z', '#c3dcea') + f('M1 -25L11 -23L1 -22Z', '#f28a2a') + ret(-8, -34, 16, 2.6, '#1c2933') + ret(-5, -43, 10, 10, '#1c2933') + li('M-7 -18H7', '#d92b1c', 3.6),
      () => som(22, '#23507033') + f('M-24 0A24 23 0 0 1 24 0Z', '#e9f6fd') + f('M4 -22.500A24 23 0 0 1 24 0H10Q12 -14 4 -22.500Z', '#b4d5e6') + li('M-22 -8H20M-16 -16H15M-9 -8V0M3 -16V-8M11 -8V0M-6 -22V-16', '#9cc4d8', 1.4) + f('M-11 0A7 9 0 0 1 3 0Z', '#25485c'),
      () => som(10, '#23507033') + f('M-9 0L-4 -30L1 -38L6 -26L10 0Z', '#8fe0f5') + f('M1 -38L6 -26L10 0H2Z', '#4fb3d6') + f('M-14 0L-13 -14L-9 -19L-5 0Z', '#b9ecf8'),
    ],
    apocalipse: [
      () => som(20, '#0004') + f('M-19 0V-62L-11 -54L-6 -70L2 -58L7 -64L10 -44L19 -38V0Z', '#6d6056') + f('M4 0V-60L7 -64L10 -44L19 -38V0Z', '#463b35') + [[-14, -48], [-6, -48], [-14, -36], [-6, -24], [-14, -12], [9, -28], [9, -14]].map(([x, y]) => ret(x, y, 5, 7, x === -6 && y === -24 ? '#ff9a3c' : '#241b17')).join(''),
      () => som(17, '#0004') + f('M-20 -4L-17 -11L-8 -13L-3 -20H9L14 -12L20 -10V-3Z', '#8a4327') + f('M-1 -18H8L12 -12H-5Z', '#241b17') + ci(-11, -3, 4.500, '#1c1512') + ci(12, -3, 4.500, '#1c1512'),
      () => som(8, '#0004') + li('M0 0C-2 -14 3 -24 0 -44M0 -20L-14 -34M1 -28L14 -42M-8 -28L-8 -38M9 -37L16 -36', '#2b201b', 3.6),
      () => el(0, 0, 18, 5, '#ff7a2a66') + f('M-10 0C-14 -14 -4 -18 -5 -32C4 -26 5 -20 6 -16C8 -18 9 -21 9 -24C15 -14 14 -4 9 0Z', '#ff6a1f') + f('M-5 0C-7 -9 0 -11 0 -20C6 -13 8 -6 4 0Z', '#ffd35a'),
    ],
    neon: [
      () => som(15, '#3df2ff33') + ret(-14, -78, 28, 78, '#1b1b45') + ret(2, -78, 12, 78, '#12122f') + li('M-14 -78H14M-14 -78V0', '#3df2ff', 1.8) + [0, 1, 2, 3, 4, 5].map(i => ret(-10, -70 + i * 11, i % 2 ? 8 : 5, 4, i % 3 ? '#ff5fbb' : '#ffe48a') + ret(5, -66 + i * 11, 6, 3, '#6d7bff')).join(''),
      () => som(12, '#ff2fa033') + f('M-10 0V-54L0 -96L10 -54V0Z', '#241c54') + f('M0 -96L10 -54V0H1Z', '#171238') + li('M0 -96L-10 -54V0', '#ff2fa0', 1.8) + li('M-6 -46H6M-6 -36H6M-6 -26H6M-6 -16H6', '#3df2ff', 1.8, ' opacity=".8"') + ci(0, -97, 2.6, '#fff'),
      () => el(0, 0, 18, 5, '#3df2ff44') + `<ellipse cx="0" cy="-24" rx="19" ry="21" fill="none" stroke="#ff2fa0" stroke-width="3.6"/><ellipse cx="0" cy="-24" rx="14" ry="16" fill="#3df2ff1c" stroke="#3df2ff" stroke-width="1.6"/>`,
      () => som(12, '#a56bff33') + ret(-1.500, -30, 3, 30, '#3a3870') + ret(-17, -44, 34, 18, '#0c0a24', ' rx="2" stroke="#ffe48a" stroke-width="1.800"') + li('M-10 -35L-4 -31L2 -39L10 -34', '#ffe48a', 2),
    ],
  };
  // Cores: chão claro, chão escuro, serra de longe, serra de perto
  const COR = { praia: ['#efd394', '#7dbb5b', '#8cc3c9', '#5f9e79'], canion: ['#dd8a52', '#c4683b', '#c98a72', '#a8553a'], doce: ['#ffc3da', '#ffaecb', '#ffd9e8', '#f59bc0'], gelo: ['#eef7fc', '#cbe2ee', '#7fa9c4', '#a9cbdd'], apocalipse: ['#5c4b40', '#46382f', '#6b3a28', '#3a2a23'], neon: ['#1b1740', '#262063', '#2b1a5c', '#171238'] };
  const FUNDO = { // o que aparece no céu de cada mundo
    praia: () => ci(640, 64, 27, '#fff3c4') + ci(640, 64, 40, '#fff3c455') + el(330, 48, 46, 9, '#fff9') + el(365, 40, 27, 10, '#fffb') + ret(0, HOR - 14, W, 34, '#1c92b4') + li('M90 114H150M260 122H350M480 112H540M700 120H800', '#bfe9f2', 2) + [420, 760].map(x => f(`M${x} 110H${x + 26}L${x + 21} 116H${x + 5}Z`, '#fff') + f(`M${x + 12} 108V84L${x + 27} 108Z`, '#ffe08a')).join(''),
    canion: () => ci(250, 74, 22, '#fff0c9') + [[40, 60, 120], [420, 44, 170], [700, 66, 130]].map(([x, y, w]) => f(`M${x} ${HOR + 6}L${x + 12} ${y + 14}L${x + 26} ${y}H${x + w - 26}L${x + w - 12} ${y + 14}L${x + w} ${HOR + 6}Z`, '#b9674a') + f(`M${x + w * .6} ${HOR + 6}V${y}H${x + w - 26}L${x + w - 12} ${y + 14}L${x + w} ${HOR + 6}Z`, '#96492f')).join(''),
    doce: () => [[150, 42], [470, 62], [810, 38]].map(([x, y]) => el(x, y, 44, 14, '#fff') + ci(x - 14, y - 9, 15, '#fff') + ci(x + 12, y - 11, 18, '#ffeaf3')).join('') + [[230, 74, 110], [600, 58, 140], [880, 80, 90]].map(([x, y, w]) => f(`M${x - w} ${HOR + 8}Q${x - w * .4} ${y} ${x} ${y}T${x + w} ${HOR + 8}Z`, '#a26a49') + f(`M${x - w * .5} ${y + 17}Q${x - w * .3} ${y - 3} ${x} ${y - 4}T${x + w * .5} ${y + 17}Q${x + w * .34} ${y + 9} ${x + w * .2} ${y + 21}T${x - w * .12} ${y + 17}T${x - w * .5} ${y + 17}Z`, '#fff6f0')).join(''),
    gelo: () => `<g fill="none" stroke-width="15" opacity=".5" stroke-linecap="round"><path d="M20 52C180 6 280 86 440 40S720 14 900 50" stroke="#4dffb4"/><path d="M80 78C240 34 340 100 520 62S780 46 930 74" stroke="#7fb8ff"/></g>` + [[100, 52, 110], [300, 72, 90], [520, 44, 130], [760, 62, 110], [930, 74, 80]].map(([x, y, w]) => f(`M${x - w} ${HOR + 8}L${x} ${y}L${x + w} ${HOR + 8}Z`, '#5f8fae') + f(`M${x} ${y}L${x + w} ${HOR + 8}H${x + w * .1}Z`, '#40708f') + f(`M${x - w * .32} ${y + (HOR + 8 - y) * .32}L${x} ${y}L${x + w * .32} ${y + (HOR + 8 - y) * .32}L${x + w * .12} ${y + (HOR + 8 - y) * .24}L${x} ${y + (HOR + 8 - y) * .4}L${x - w * .14} ${y + (HOR + 8 - y) * .24}Z`, '#fff')).join(''),
    apocalipse: () => ci(560, 72, 38, '#ff5a2a') + ci(560, 72, 56, '#ff5a2a44') + Array.from({ length: 26 }, (_, i) => { const x = i * 38 - 10, h = 18 + hash2(i, 4) * 52; return f(`M${x} ${HOR + 8}V${HOR - h + 8}L${x + 9} ${HOR - h}L${x + 16} ${HOR - h + 12}L${x + 25} ${HOR - h + 5}V${HOR + 8}Z`, i % 2 ? '#3a241c' : '#4b2c20'); }).join('') + li('M200 100C190 70 220 60 208 20M760 100C750 74 778 62 764 24', '#1d1310', 15, ' opacity=".35"'),
    neon: () => ci(720, 50, 32, '#a85fd6') + `<ellipse cx="720" cy="50" rx="60" ry="11" fill="none" stroke="#ff9bd8" stroke-width="4" transform="rotate(-14 720 50)"/>` + Array.from({ length: 40 }, (_, i) => ci(n1(hash2(i, 1) * W), n1(hash2(i, 2) * 84), .8 + (i % 3) * .5, '#fff')).join('') + Array.from({ length: 34 }, (_, i) => { const x = i * 29, h = 20 + hash2(i, 9) * 58; return ret(x, HOR - h + 8, 23, h, i % 2 ? '#2a1d63' : '#1d1548') + li(`M${x + 5} ${HOR - h + 16}V${HOR}`, i % 3 ? '#ff2fa0' : '#3df2ff', 1.6, ' stroke-dasharray="2 5"'); }).join(''),
  };
  // Quantas de cada peça por mundo: as grandes são raras, para servirem de referência
  const QTD = { praia: [13, 8, 1], canion: [5, 11, 1, 9], doce: [8, 5, 5, 8], gelo: [17, 3, 2, 6], apocalipse: [8, 4, 8, 5], neon: [10, 6, 3, 3] };
  const borda = x => `C${x + 26} 160 ${x - 22} 200 ${x + 14} 250S${x - 20} 330 ${x + 16} ${H}`;

  function mundo(m) {
    const p = PISTAS[m], id = p.id, c = COR[id], R = sorteador(m * 97 + 5), x0 = m * W, ceu = i => PISTAS[clamp(i, 0, 5)].ceu;
    let s = `<defs><linearGradient id="ce${m}" x2="0" y2="1"><stop stop-color="${ceu(m)[0]}"/><stop offset=".6" stop-color="${ceu(m)[1]}"/><stop offset="1" stop-color="${ceu(m)[2]}"/></linearGradient><linearGradient id="cp${m}"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="ma${m}"><rect x="${W - 190}" width="191" height="${H}" fill="url(#cp${m})"/></mask>${m < 5 ? `<linearGradient id="cn${m}" x2="0" y2="1"><stop stop-color="${ceu(m + 1)[0]}"/><stop offset=".6" stop-color="${ceu(m + 1)[1]}"/><stop offset="1" stop-color="${ceu(m + 1)[2]}"/></linearGradient>` : ''}</defs>`;
    s += ret(0, 0, W + .6, HOR + 12, `url(#ce${m})`) + `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${FUNDO[id]()}</svg>` + (m < 5 ? ret(W - 190, 0, 191, HOR + 12, `url(#cn${m})`, ` mask="url(#ma${m})"`) : '');
    // Chão, com manchas de outro tom; o mundo seguinte entra pela direita em borda irregular
    s += ret(0, HOR, W + .6, H - HOR, c[0]); for (let i = 0; i < 9; i++) { const x = 135 + i * 86 + R() * 40, y = 150 + R() * 230; s += el(n1(x), n1(y), n1(60 + R() * 60), n1(14 + R() * 20), c[1], ' opacity=".6"'); }
    if (m < 5) s += f(`M${W - 40} ${HOR}${borda(W - 46)}H${W + 1}V${HOR}Z`, COR[PISTAS[m + 1].id][0]);
    // A estrada
    s += `<g transform="translate(${-x0} 0)">` + li(estrada, '#0003', 44, ' transform="translate(4 7)"') + li(estrada, p.muro[1] === '#ffffff' ? p.muro[0] : p.neon ? '#3df2ff' : '#f6f3ea', 40) + `<path d="${estrada}" fill="none" stroke="${p.neon ? '#ff2fa0' : '#d92b1c'}" stroke-width="40" stroke-dasharray="13 13"/>` + li(estrada, p.neon ? '#232447' : id === 'doce' ? '#6b4030' : id === 'gelo' ? '#5e6e7c' : id === 'canion' ? '#6e5046' : id === 'apocalipse' ? '#38322e' : '#565b61', 30) + `<path d="${estrada}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-dasharray="11 12"/></g>`;
    // Pórtico quadriculado na entrada do mundo
    const [gx, gy] = NOS[m][0]; { const x = gx - 52, y = gy + (m ? (ALTURAS[m - 1][7] - gy) * .42 : 0); s += `<g transform="translate(${n1(x)} ${n1(y)})">` + ret(-3, -72, 6, 50, '#e9eef0') + ret(-3, 20, 6, 24, '#e9eef0') + `<g transform="translate(-5 -72)">` + Array.from({ length: 24 }, (_, i) => ret((i % 2) * 6, (i >> 1) * 8, 6, 8, (i % 2 + (i >> 1)) % 2 ? '#fff' : '#14181b')).join('') + '</g></g>'; }
    // Peças do cenário, de trás para a frente, sem tocar na estrada
    const fila = QTD[id].flatMap((q, t) => Array(q).fill(t)).sort((a, b) => QTD[id][a] - QTD[id][b]), l = []; for (let k = 0; k < 1500 && l.length < fila.length; k++) { const x = 14 + R() * (W - 60), y = 132 + R() * 262, t = fila[l.length]; if (longe(x + x0, y) < 34 || longe(x + x0, y - 34) < 27 || longe(x + x0, y - 58) < 24 || (id === 'neon' && t < 2 && Math.min(longe(x + x0, y - 78), longe(x + x0, y - 100)) < 20) || (y > 345 && R() < .3) || l.some(q => Math.hypot(q[0] - x, (q[1] - y) * 1.7) < 50)) continue; l.push([x, y, t, .78 + (y - 130) / 270 * .42]); }
    s += l.sort((a, b) => a[1] - b[1]).map(([x, y, t, e]) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${e.toFixed(2)})">${PECAS[id][t]()}</g>`).join('');
    return `<svg data-m="${m}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  }
  const ESTRELA = 'M12 2.500l2.900 6.100 6.700.900-4.900 4.700 1.200 6.700L12 17.700l-5.900 3.200 1.200-6.700L2.400 9.500l6.700-.900z', estrelas = (n, de = n) => Array.from({ length: de }, (_, i) => `<svg class="es${i < n ? '' : ' no'}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ESTRELA}"/></svg>`).join('');
  const CADEADO = '<svg class="ic cad" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 11h13v9.500h-13zM8 11V7.500a4 4 0 0 1 8 0V11"/></svg>', TACA = '<svg class="ic tr" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.500h10V9a5 5 0 0 1-10 0zM7 5.500H3.500C3.500 9 5 10.500 7.300 10.500M17 5.500h3.500c0 3.500-1.500 5-3.800 5M12 14v3.500M8 20.500h8c0-2-1.500-3-4-3s-4 1-4 3z"/></svg>';
  return { estrelas, montar(alvo) {
    alvo.innerHTML = PISTAS.map((_, m) => mundo(m)).join('') + TODAS.map((k, i) => { const [x, y] = P[i], fim = i % NIVEIS === NIVEIS - 1; return `<button type="button" data-p="${k}" ${fim ? 'data-fim="1"' : ''} style="left:${(x / (6 * W) * 100).toFixed(3)}%;top:${(y / H * 100).toFixed(2)}%">${fim ? TACA : `<b>${i % NIVEIS + 1}</b>`}${CADEADO}<u></u></button>`; }).join('');
  } };
})();
