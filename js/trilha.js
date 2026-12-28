// A ilustração da trilha: uma estrada só, que atravessa os quinze mundos da esquerda para a direita.
// Tudo é desenhado aqui em formas vetoriais, com as cores de cada mundo.
const Trilha = (() => {
  const W = 960, H = 400, HOR = 118; // cada mundo ocupa W x H; HOR é a linha do horizonte
  const ALTURAS = [[318, 262, 188, 172, 236, 318, 300, 214], [186, 252, 326, 300, 214, 176, 236, 300], [330, 268, 190, 230, 316, 322, 236, 188], [240, 316, 318, 232, 174, 214, 300, 262], [186, 190, 262, 328, 290, 206, 184, 262], [326, 314, 232, 176, 206, 296, 322, 246]], M = PISTAS.length;
  const NOS = PISTAS.map((_, m) => ALTURAS[m % 6].map((y, n) => [m * W + 68 + n * 117, y])), P = NOS.flat();
  // Caminho suave que passa por todos os níveis
  const tudo = [[-120, 300], ...P, [M * W + 120, 220]], n1 = v => v.toFixed(1);
  const trechos = [], amostra = [];
  for (let i = 0; i < tudo.length - 1; i++) { const a = tudo[Math.max(0, i - 1)], b = tudo[i], c = tudo[i + 1], d = tudo[Math.min(tudo.length - 1, i + 2)], u = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 5], v = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 5]; trechos.push([b.map(n1).join(' '), `C${[...u, ...v, ...c].map(n1).join(' ')}`]); for (let k = 0; k < 10; k++) { const t = k / 10, s = 1 - t; amostra.push([0, 1].map(j => s * s * s * b[j] + 3 * s * s * t * u[j] + 3 * s * t * t * v[j] + t * t * t * c[j])); } }
  // Cada mundo desenha só o seu pedaço da estrada; o tracejado continua de onde o vizinho parou
  const pedaco = m => { const a = Math.max(0, m * NIVEIS), b = Math.min(trechos.length, (m + 1) * NIVEIS + 1); let c = 0; for (let i = 1; i <= a * 10; i++) c += Math.hypot(amostra[i][0] - amostra[i - 1][0], amostra[i][1] - amostra[i - 1][1]); return [`M${trechos[a][0]}` + trechos.slice(a, b).map(q => q[1]).join(''), n1(c)]; };
  const longe = (x, y) => { let m = 1e9; for (let i = Math.max(0, (x / W | 0) * NIVEIS * 10 - 20); i < amostra.length && amostra[i][0] < x + 200; i++) { const q = amostra[i]; m = Math.min(m, Math.hypot(q[0] - x, (q[1] - y) * 1.25)); } return m; };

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
    trem: [
      () => som(46) + [0, 1].map(i => ret(-52 + i * 34, -24, 31, 19, '#3c4a4e', ' rx="2"') + ret(-48 + i * 34, -19, 9, 7, '#8dffdc') + ret(-35 + i * 34, -19, 9, 7, '#8dffdc')).join('') + f('M16 -5V-32H30V-22H50L56 -5Z', '#262b30') + ret(20, -28, 7, 7, '#8dffdc') + ret(40, -32, 7, 11, '#1b1d20') + ci(53, -17, 3.5, '#eaffd8') + [-44, -28, -10, 6, 24, 38, 49].map(x => ci(x, -3, 4.6, '#17181a')).join('') + ci(44, -42, 6, '#cfeee2', ' opacity=".7"') + ci(36, -52, 9, '#cfeee2', ' opacity=".45"'),
      () => som(9) + li('M0 0V-34', '#3f7a4a', 9) + li('M-12 -24V-17Q-12 -12 0 -12M12 -30V-23Q12 -18 0 -18', '#3f7a4a', 6),
      () => som(20) + f('M-18 0V-26H18V0Z', '#8a6f54') + f('M-20 -26V-37H20V-26Z', '#75604a') + ret(-4, -15, 8, 15, '#2a1f18') + ret(-14, -18, 7, 8, '#2a1f18') + ret(8, -18, 7, 8, '#2a1f18') + ret(-21, -13, 42, 2.5, '#5a4636'),
      () => som(8) + li('M0 0V-32', '#e8e4d8', 3) + li('M-9 -38L9 -26M9 -38L-9 -26', '#fff', 4.5) + ci(-6, -20, 3, '#ff3a1e') + ci(6, -20, 3, '#5a1f18'),
    ],
    floresta: [
      () => li('M0 0Q-2 -24 -14 -40M0 0Q0 -30 4 -52M0 0Q4 -22 18 -34M0 0Q8 -12 22 -16', '#4c7a26', 5) + li('M0 0Q-1 -28 -4 -46M0 0Q3 -24 11 -42', '#86b048', 4),
      () => som(14) + f('M-5 0Q-3 -14 -4 -24H4Q3 -14 6 0Z', '#efe6d2') + f('M-19 -20Q-17 -42 0 -42T19 -20Q0 -15 -19 -20Z', '#c22a1c') + ci(-8, -29, 3.4, '#fff4e6') + ci(3, -35, 3, '#fff4e6') + ci(10, -25, 2.8, '#fff4e6'),
      () => som(6) + li('M0 0Q-3 -20 0 -40', '#4f7f2c', 3) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse cx="0" cy="-51" rx="3.6" ry="7" fill="#fff" transform="rotate(${a} 0 -41)"/>`).join('') + ci(0, -41, 5.5, '#f3b81c'),
      () => som(34) + ret(-32, -30, 56, 30, '#7a5a3c', ' rx="4"') + li('M-28 -22H16M-28 -13H16', '#5f4630', 2.4) + el(24, -15, 11, 15, '#c79a62') + el(24, -15, 7.5, 11, '#2c1d12'),
    ],
    vulcao: [
      () => som(62, '#0005') + f('M-70 0L-22 -78L-8 -74L4 -78L20 -74L66 0Z', '#5a4642') + f('M4 -78L20 -74L66 0H18Z', '#3f302f') + f('M-22 -78L-8 -74L4 -78L20 -74L14 -66H-14Z', '#ff8a2a') + li('M-6 -70L-12 -46L-2 -28L-10 0M10 -70L18 -44L12 -20', '#ff6a1f', 5) + ci(0, -94, 13, '#2a1f20', ' opacity=".7"') + ci(16, -108, 18, '#2a1f20', ' opacity=".5"'),
      () => som(14, '#0004') + [-12, -5, 2, 9].map((x, i) => f(`M${x - 4} 0V${-18 - i * 7 % 17}L${x} ${-22 - i * 7 % 17}L${x + 4} ${-18 - i * 7 % 17}V0Z`, i % 2 ? '#5f5552' : '#4a4240')).join(''),
      () => el(0, 0, 24, 8, '#8a2a10') + el(0, -1, 20, 6, '#ff6a1f') + el(-4, -2, 9, 2.6, '#ffd35a'),
      () => som(8, '#0004') + li('M0 0C-2 -14 3 -24 0 -44M0 -20L-14 -34M1 -28L14 -42M-8 -28L-8 -38', '#1d1615', 3.6),
    ],
    carnaval: [
      () => { const c = ['#ffd84f', '#ff8a6b', '#7fd0f0', '#8fe0a0', '#ffb0cf'], i = casaN++ % 5; return som(17) + ret(-16, -28, 32, 28, c[i]) + f('M-19 -27L0 -41L19 -27Z', '#b5552c') + ret(-4, -14, 8, 14, '#2a5fae') + ret(-13, -20, 6, 8, '#fff') + ret(7, -20, 6, 8, '#fff') + ret(-11.5, -18.5, 3, 5, '#2a3a44') + ret(8.5, -18.5, 3, 5, '#2a3a44'); },
      () => som(26) + ret(-14, -38, 28, 38, '#fbf7ee') + f('M-14 -38L0 -52L14 -38Z', '#fbf7ee') + [-1, 1].map(k => ret(k * 19 - 6, -52, 12, 52, '#f4eedf') + f(`M${k * 19 - 7} -52Q${k * 19} -68 ${k * 19 + 7} -52Z`, '#2f6fb0') + ret(k * 19 - 2.5, -46, 5, 8, '#2a3a44')).join('') + ret(-5, -17, 10, 17, '#5a3a22') + ci(0, -29, 4, '#3a6a9a') + li('M0 -52V-61M-3 -58H3', '#e8c04a', 2),
      () => som(26) + ret(-26, -15, 52, 13, '#8a2ac0', ' rx="3"') + ret(-28, -18, 56, 4, '#ffd23f', ' rx="2"') + [-22, -11, 0, 11, 22].map(x => ci(x, -8, 2.2, '#fff6c9')).join('') + [-60, -36, -12, 12, 36, 60].map((a, i) => `<ellipse cx="0" cy="-44" rx="4" ry="13" fill="${['#ff3b7c', '#23b5e8', '#ffcf24', '#2fc46a', '#ff8a1e', '#a45cff'][i]}" transform="rotate(${a} 0 -24)"/>`).join('') + ci(0, -28, 9, '#ffc21c'),
      () => som(7) + [[-7, '#ff3b5c'], [0, '#23b5e8'], [7, '#ffd23f']].map(([x, c], i) => li(`M${x} -8L${x - 4} -17M${x} -8L${x + 4} -17`, '#8a5a3c', 1.6) + ret(x - 2.5, -9, 5, 9, c) + ci(x, -13 - i % 2, 3, '#8a5a3c')).join(''),
    ],
    orbital: [
      () => `<ellipse cx="0" cy="-34" rx="46" ry="15" fill="none" stroke="#c9d2dc" stroke-width="7"/><ellipse cx="0" cy="-34" rx="46" ry="15" fill="none" stroke="#fff0b8" stroke-width="2" stroke-dasharray="3 5"/>` + ret(-7, -68, 14, 66, '#dfe4ea', ' rx="5"') + ret(1, -68, 6, 66, '#9aa6b4', ' rx="3"') + `<path d="M-46 -34A46 15 0 0 0 46 -34" fill="none" stroke="#e8edf2" stroke-width="7"/><path d="M-46 -34A46 15 0 0 0 46 -34" fill="none" stroke="#ff8a1e" stroke-width="1.600"/>`,
      () => f('M-12 -4L-9 -15L2 -19L12 -11L10 0L-2 4Z', '#8a7f76') + f('M2 -19L12 -11L10 0L4 -8Z', '#5f5750') + ci(-3, -8, 2.6, '#6a605a'),
      () => [-1, 1].map(k => ret(k * 22 - 13, -20, 26, 16, '#1f3f8a') + li(`M${k * 22 - 4} -20V-4M${k * 22 + 5} -20V-4M${k * 22 - 13} -12H${k * 22 + 13}`, '#8fb0e8', 1)).join('') + ret(-8, -24, 16, 24, '#dfe4ea', ' rx="4"') + ret(-8, -9, 16, 3, '#ff8a1e'),
      () => `<ellipse cx="0" cy="-24" rx="17" ry="21" fill="#3d8bff22" stroke="#4aa8ff" stroke-width="4"/><ellipse cx="0" cy="-24" rx="11" ry="15" fill="none" stroke="#bfe4ff" stroke-width="1.500"/>`,
    ],
    geleira: [
      () => som(17, '#23507033') + f('M-18 0L-15 -20L-4 -34L8 -26L18 -8L16 0Z', '#a6dcf0') + f('M-4 -34L8 -26L18 -8L16 0H2Z', '#5fb2d4') + f('M-15 -20L-4 -34L8 -26L-3 -20Z', '#f2fafd'),
      () => som(12) + ret(-2.5, -7, 5, 8, '#6b4a35') + f('M-14 -5L0 -28L14 -5Z', '#1f5e5a') + f('M-11 -17L0 -42L11 -17Z', '#2a7269') + f('M-11 -17L0 -42L4 -32L-3 -24Z', '#f3faff'),
      () => el(0, 0, 26, 9, '#0f4a68') + el(0, -1, 21, 6.5, '#04263a') + li('M-24 -2L-38 -9M22 3L38 9M8 -8L14 -18M-8 8L-15 16', '#4a94b4', 2),
      () => som(8, '#23507033') + [-9, 5].map((x, i) => el(x, -11 - i * 2, 6, 10, '#20262e') + el(x, -9 - i * 2, 4, 7.5, '#fff') + ci(x, -22 - i * 2, 4.4, '#20262e') + f(`M${x + 2} ${-23 - i * 2}L${x + 9} ${-21 - i * 2}L${x + 2} ${-20 - i * 2}Z`, '#ff9a1e')).join(''),
    ],
    submerso: [
      () => som(10) + ret(-9, -4, 18, 4, '#a89c7c') + ret(-6, -40, 12, 36, '#e2d7b6') + ret(1, -40, 5, 36, '#b8ad8c') + li('M-3 -38V-6M0 -38V-6', '#b8ad8c', 1.2) + ret(-9, -45, 18, 5, '#cfc3a0'),
      () => som(10) + ret(-9, -4, 18, 4, '#a89c7c') + f('M-6 -4V-22L-1 -18L3 -25L6 -20V-4Z', '#cfc3a0'),
      () => li('M0 0V-14M0 -8L-9 -20M0 -10L9 -24M-6 -16L-13 -18M6 -18L13 -20M0 -14L-1 -28', ['#ff6f8a', '#ff9a4a', '#c86aff'][casaN++ % 3], 4.2),
      () => som(48) + ret(-46, -8, 92, 8, '#a89c7c') + ret(-41, -15, 82, 7, '#bdb18e') + ret(-30, -46, 60, 31, '#6f8f6a') + [-35, -21, -7, 7, 21, 35].map(x => ret(x - 4, -47, 8, 32, '#e2d7b6')).join('') + ret(-42, -54, 84, 8, '#cfc3a0') + f('M-44 -54L0 -76L44 -54Z', '#bdb18e'),
    ],
    fabrica: [
      () => { const c = ['#e8372c', '#ffcf24', '#2f7be0', '#2fb45a'][casaN++ % 4]; return som(16) + [-9, 1, 11].map(x => ret(x - 4, -23, 7, 5, c)).join('') + ret(-16, -19, 32, 19, c) + ret(-16, -5, 32, 5, '#0002'); },
      () => { const i = casaN++; return som(14) + ret(-13, -26, 26, 26, '#f3dcae') + `<rect x="-10.500" y="-23.500" width="21" height="21" fill="none" stroke="${['#e8372c', '#2f7be0', '#2fb45a'][i % 3]}" stroke-width="3"/><text x="0" y="-7" text-anchor="middle" font-size="17" font-weight="800" fill="${['#e8372c', '#2f7be0', '#2fb45a'][i % 3]}">${'NITRO'[i % 5]}</text>`; },
      () => som(17) + el(-2, -11, 17, 11, '#ffd21c') + ci(9, -27, 9, '#ffd21c') + f('M16 -29L27 -26L16 -22Z', '#ff7a1e') + ci(12, -30, 1.8, '#1a1a1a') + el(-4, -12, 8, 5, '#f0b80c'),
      () => som(13) + ci(0, -13, 13, '#fff') + f('M0 -26A13 13 0 0 1 11 -20L0 -13ZM11 -6A13 13 0 0 1 0 0V-13ZM-11 -6A13 13 0 0 1 -11 -20L0 -13Z', '#e8372c'),
    ],
    ilhas: [
      () => som(12) + ret(-2, -7, 4, 8, '#5a4030') + f('M-14 -5L0 -28L14 -5Z', '#2a5a44') + f('M-11 -17L0 -42L11 -17Z', '#3a7052'),
      () => som(12) + f('M-13 0L-9 -10L1 -14L12 -7L14 0Z', '#8f8a92') + f('M1 -14L12 -7L14 0H3Z', '#66626c'),
      () => som(7) + li('M0 0V-40', '#aab0bc', 3) + ci(0, -42, 4, '#ffd84a') + f('M8 -74L-6 -54H1L-3 -42L12 -60H4L12 -74Z', '#fff2a0'),
      () => som(6) + li('M0 0V-36', '#e8edf2', 2.6) + f('M0 -36L26 -31V-26L0 -26Z', '#ff5a1e') + f('M9 -34.300L17 -32.700V-26H9Z', '#fff'),
    ],
  }; let casaN = 0;
  // Cores: chão claro, chão escuro, serra de longe, serra de perto
  const COR = { praia: ['#efd394', '#7dbb5b', '#8cc3c9', '#5f9e79'], canion: ['#dd8a52', '#c4683b', '#c98a72', '#a8553a'], doce: ['#ffc3da', '#ffaecb', '#ffd9e8', '#f59bc0'], gelo: ['#eef7fc', '#cbe2ee', '#7fa9c4', '#a9cbdd'], apocalipse: ['#5c4b40', '#46382f', '#6b3a28', '#3a2a23'], neon: ['#1b1740', '#262063', '#2b1a5c', '#171238'], trem: ['#cf9058', '#b0703f'], floresta: ['#7d8f42', '#5f7a32'], vulcao: ['#453735', '#33292a'], carnaval: ['#a9bd62', '#86a04c'], orbital: ['#141a36', '#1d2650'], geleira: ['#e4f2f9', '#b5d8ea'], submerso: ['#d6c792', '#7fbfb4'], fabrica: ['#e6bb80', '#d6a460'], ilhas: ['#6f9a58', '#557f48'] };
  const FUNDO = { // o que aparece no céu de cada mundo
    praia: () => ci(640, 64, 27, '#fff3c4') + ci(640, 64, 40, '#fff3c455') + el(330, 48, 46, 9, '#fff9') + el(365, 40, 27, 10, '#fffb') + ret(0, HOR - 14, W, 34, '#1c92b4') + li('M90 114H150M260 122H350M480 112H540M700 120H800', '#bfe9f2', 2) + [420, 760].map(x => f(`M${x} 110H${x + 26}L${x + 21} 116H${x + 5}Z`, '#fff') + f(`M${x + 12} 108V84L${x + 27} 108Z`, '#ffe08a')).join(''),
    canion: () => ci(250, 74, 22, '#fff0c9') + [[40, 60, 120], [420, 44, 170], [700, 66, 130]].map(([x, y, w]) => f(`M${x} ${HOR + 6}L${x + 12} ${y + 14}L${x + 26} ${y}H${x + w - 26}L${x + w - 12} ${y + 14}L${x + w} ${HOR + 6}Z`, '#b9674a') + f(`M${x + w * .6} ${HOR + 6}V${y}H${x + w - 26}L${x + w - 12} ${y + 14}L${x + w} ${HOR + 6}Z`, '#96492f')).join(''),
    doce: () => [[150, 42], [470, 62], [810, 38]].map(([x, y]) => el(x, y, 44, 14, '#fff') + ci(x - 14, y - 9, 15, '#fff') + ci(x + 12, y - 11, 18, '#ffeaf3')).join('') + [[230, 74, 110], [600, 58, 140], [880, 80, 90]].map(([x, y, w]) => f(`M${x - w} ${HOR + 8}Q${x - w * .4} ${y} ${x} ${y}T${x + w} ${HOR + 8}Z`, '#a26a49') + f(`M${x - w * .5} ${y + 17}Q${x - w * .3} ${y - 3} ${x} ${y - 4}T${x + w * .5} ${y + 17}Q${x + w * .34} ${y + 9} ${x + w * .2} ${y + 21}T${x - w * .12} ${y + 17}T${x - w * .5} ${y + 17}Z`, '#fff6f0')).join(''),
    gelo: () => `<g fill="none" stroke-width="15" opacity=".5" stroke-linecap="round"><path d="M20 52C180 6 280 86 440 40S720 14 900 50" stroke="#4dffb4"/><path d="M80 78C240 34 340 100 520 62S780 46 930 74" stroke="#7fb8ff"/></g>` + [[100, 52, 110], [300, 72, 90], [520, 44, 130], [760, 62, 110], [930, 74, 80]].map(([x, y, w]) => f(`M${x - w} ${HOR + 8}L${x} ${y}L${x + w} ${HOR + 8}Z`, '#5f8fae') + f(`M${x} ${y}L${x + w} ${HOR + 8}H${x + w * .1}Z`, '#40708f') + f(`M${x - w * .32} ${y + (HOR + 8 - y) * .32}L${x} ${y}L${x + w * .32} ${y + (HOR + 8 - y) * .32}L${x + w * .12} ${y + (HOR + 8 - y) * .24}L${x} ${y + (HOR + 8 - y) * .4}L${x - w * .14} ${y + (HOR + 8 - y) * .24}Z`, '#fff')).join(''),
    apocalipse: () => ci(560, 72, 38, '#ff5a2a') + ci(560, 72, 56, '#ff5a2a44') + Array.from({ length: 26 }, (_, i) => { const x = i * 38 - 10, h = 18 + hash2(i, 4) * 52; return f(`M${x} ${HOR + 8}V${HOR - h + 8}L${x + 9} ${HOR - h}L${x + 16} ${HOR - h + 12}L${x + 25} ${HOR - h + 5}V${HOR + 8}Z`, i % 2 ? '#3a241c' : '#4b2c20'); }).join('') + li('M200 100C190 70 220 60 208 20M760 100C750 74 778 62 764 24', '#1d1310', 15, ' opacity=".35"'),
    neon: () => ci(720, 50, 32, '#a85fd6') + `<ellipse cx="720" cy="50" rx="60" ry="11" fill="none" stroke="#ff9bd8" stroke-width="4" transform="rotate(-14 720 50)"/>` + Array.from({ length: 40 }, (_, i) => ci(n1(hash2(i, 1) * W), n1(hash2(i, 2) * 84), .8 + (i % 3) * .5, '#fff')).join('') + Array.from({ length: 34 }, (_, i) => { const x = i * 29, h = 20 + hash2(i, 9) * 58; return ret(x, HOR - h + 8, 23, h, i % 2 ? '#2a1d63' : '#1d1548') + li(`M${x + 5} ${HOR - h + 16}V${HOR}`, i % 3 ? '#ff2fa0' : '#3df2ff', 1.6, ' stroke-dasharray="2 5"'); }).join(''),
    trem: () => ci(610, 82, 30, '#ffe3a8') + ci(610, 82, 46, '#ffe3a855') + [[30, 40, 90], [170, 64, 70], [330, 34, 120], [560, 56, 90], [720, 38, 130], [890, 60, 80]].map(([x, y, w]) => f(`M${x} ${HOR + 8}L${x + 10} ${y + 16}L${x + 20} ${y}H${x + w - 20}L${x + w - 8} ${y + 18}L${x + w} ${HOR + 8}Z`, '#b0603a') + f(`M${x + w * .6} ${HOR + 8}V${y}H${x + w - 20}L${x + w - 8} ${y + 18}L${x + w} ${HOR + 8}Z`, '#8a4529')).join(''),
    floresta: () => Array.from({ length: 17 }, (_, i) => { const x = i * 60 - 20 + hash2(i, 3) * 20, w = 20 + hash2(i, 5) * 26; return f(`M${n1(x - 8)} ${HOR + 10}Q${n1(x)} ${HOR - 10} ${n1(x)} 0H${n1(x + w)}Q${n1(x + w)} ${HOR - 10} ${n1(x + w + 8)} ${HOR + 10}Z`, i % 2 ? '#5f4c38' : '#6f5a42') + ret(n1(x + w * .65), 0, n1(w * .35), HOR, '#0002'); }).join('') + li('M210 0L150 126M520 0L450 126M800 0L740 126', '#fdffcf', 24, ' opacity=".2"'),
    vulcao: () => ci(300, 70, 60, '#ff6a2a33') + [[90, 50, 150], [480, 36, 190], [820, 56, 160]].map(([x, y, w], i) => f(`M${x - w} ${HOR + 8}L${x - 16} ${y}H${x + 16}L${x + w} ${HOR + 8}Z`, '#3a2628') + f(`M${x + 2} ${y}H${x + 16}L${x + w} ${HOR + 8}H${x + w * .3}Z`, '#291b1e') + li(`M${x - 4} ${y + 2}L${x - 10} ${y + 30}L${x + 2} ${y + 50}`, '#ff6a1f', 4) + ci(x + 6, y - 14, 16, '#1d1315', ' opacity=".7"') + ci(x + 28, y - 28, 22, '#1d1315', ' opacity=".5"')).join(''),
    carnaval: () => [[130, 40], [430, 58], [780, 36]].map(([x, y]) => el(x, y, 44, 12, '#fff') + ci(x - 10, y - 8, 14, '#fff') + ci(x + 14, y - 6, 12, '#fff')).join('') + f(`M0 ${HOR + 8}V96Q120 46 260 92T520 84T760 78T960 90V${HOR + 8}Z`, '#6f9a4c') + Array.from({ length: 26 }, (_, i) => { const x = 14 + i * 36, y = 98 + hash2(i, 2) * 14; return ret(x, n1(y), 15, 13, ['#ffd84f', '#ff8a6b', '#7fd0f0', '#fff', '#ffb0cf'][i % 5]) + f(`M${x - 2} ${n1(y)}L${x + 7.5} ${n1(y - 7)}L${x + 17} ${n1(y)}Z`, '#b5552c'); }).join(''),
    orbital: () => Array.from({ length: 70 }, (_, i) => ci(n1(hash2(i, 1) * W), n1(hash2(i, 2) * 116), .7 + (i % 3) * .5, '#fff')).join('') + ci(560, 210, 160, '#6fb8ff55') + ci(560, 212, 152, '#1f76a8') + li('M440 122Q520 96 600 108M620 92Q670 100 690 118', '#e8f4ff', 7, ' opacity=".8"') + li('M500 74Q540 66 570 72', '#4a8a4c', 9) + ci(180, 44, 17, '#c9c4bc') + ci(174, 40, 4, '#a39e96'),
    geleira: () => ci(480, 84, 24, '#fff4dc') + [[80, 40, 120], [280, 62, 100], [640, 36, 150], [860, 58, 120]].map(([x, y, w]) => f(`M${x - w} ${HOR + 8}L${x} ${y}L${x + w} ${HOR + 8}Z`, '#a9cfe4') + f(`M${x} ${y}L${x + w} ${HOR + 8}H${x + w * .1}Z`, '#6fa6c6') + f(`M${x - w * .35} ${y + (HOR + 8 - y) * .35}L${x} ${y}L${x + w * .35} ${y + (HOR + 8 - y) * .35}L${x} ${y + (HOR + 8 - y) * .45}Z`, '#fff')).join(''),
    submerso: () => ci(200, 50, 22, '#fff6d8') + el(520, 44, 46, 9, '#fff9') + ret(0, HOR - 30, W, 50, '#2a9aa4') + li('M60 100H150M330 108H430M560 98H640M800 106H890', '#bff2ee', 2) + [[250, 60], [700, 48]].map(([x, h]) => [0, 1, 2, 3].map(i => ret(x + i * 18, HOR - h, 8, h, '#cfc3a0')).join('') + ret(x - 5, HOR - h - 8, 72, 8, '#e2d7b6')).join(''),
    fabrica: () => [18, 66].map(y => ret(0, y + 36, W, 7, '#a8703c')).join('') + Array.from({ length: 56 }, (_, i) => { const l = i % 2, h = 16 + hash2(i, 6) * 18, x = (i >> 1) * 35 + hash2(i, 8) * 8; return ret(n1(x), n1((l ? 102 : 54) - h), 22, n1(h), ['#e8372c', '#ffcf24', '#2f7be0', '#2fb45a', '#ff8a1e', '#9a4fd6'][i * 7 % 6]); }).join(''),
    ilhas: () => [[120, 34, 120], [400, 50, 150], [720, 30, 140]].map(([x, y, w]) => el(x, y, w, 18, '#2a3150', ' opacity=".75"') + el(x + 40, y + 12, w * .7, 13, '#3a4266', ' opacity=".8"')).join('') + li('M300 40L286 66L298 68L280 104M830 30L818 58L830 60L812 96', '#fff6b8', 3) + [[200, 78, 34], [560, 70, 44], [900, 84, 28]].map(([x, y, w]) => f(`M${x - w} ${y}H${x + w}L${x + w * .4} ${y + w * .5}L${x} ${y + w}L${x - w * .5} ${y + w * .45}Z`, '#6a5f58') + el(x, y, w, 5, '#6f9a58')).join(''),
  };
  const CERCA = { neon: '#ff2fa0', orbital: '#ff8a1e', floresta: '#7a9a3c', carnaval: '#1f8a4c', submerso: '#2a8a8a', fabrica: '#ffcf24', ilhas: '#5a4fd0' }, ASFALTO = { neon: '#232447', doce: '#6b4030', gelo: '#5e6e7c', canion: '#6e5046', apocalipse: '#38322e', trem: '#5f5248', floresta: '#6b5238', vulcao: '#37302e', carnaval: '#7d7872', orbital: '#3a4150', geleira: '#8cc4dc', submerso: '#7d7a68', fabrica: '#3b6fd6', ilhas: '#474c58' };
  // Quantas de cada peça por mundo: as grandes são raras, para servirem de referência
  const QTD = { praia: [13, 8, 1], canion: [5, 11, 1, 9], doce: [8, 5, 5, 8], gelo: [17, 3, 2, 6], apocalipse: [8, 4, 8, 5], neon: [10, 6, 3, 3], trem: [2, 9, 7, 3], floresta: [12, 9, 6, 2], vulcao: [1, 10, 8, 6], carnaval: [16, 4, 3, 9], orbital: [2, 8, 3, 3], geleira: [13, 8, 4, 3], submerso: [10, 5, 9, 1], fabrica: [10, 6, 4, 6], ilhas: [9, 9, 3, 3] };
  const borda = x => `C${x + 26} 160 ${x - 22} 200 ${x + 14} 250S${x - 20} 330 ${x + 16} ${H}`;

  function mundo(m) {
    const p = PISTAS[m], id = p.id, c = COR[id], R = sorteador(m * 97 + 5), x0 = m * W, ceu = i => PISTAS[clamp(i, 0, M - 1)].ceu, [estrada, soma] = pedaco(m), brilha = p.neon || id === 'orbital';
    let s = `<defs><linearGradient id="ce${m}" x2="0" y2="1"><stop stop-color="${ceu(m)[0]}"/><stop offset=".6" stop-color="${ceu(m)[1]}"/><stop offset="1" stop-color="${ceu(m)[2]}"/></linearGradient><linearGradient id="cp${m}"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="ma${m}"><rect x="${W - 190}" width="191" height="${H}" fill="url(#cp${m})"/></mask>${m < M - 1 ? `<linearGradient id="cn${m}" x2="0" y2="1"><stop stop-color="${ceu(m + 1)[0]}"/><stop offset=".6" stop-color="${ceu(m + 1)[1]}"/><stop offset="1" stop-color="${ceu(m + 1)[2]}"/></linearGradient>` : ''}</defs>`;
    s += ret(0, 0, W + .6, HOR + 12, `url(#ce${m})`) + `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${FUNDO[id]()}</svg>` + (m < M - 1 ? ret(W - 190, 0, 191, HOR + 12, `url(#cn${m})`, ` mask="url(#ma${m})"`) : '');
    // Chão, com manchas de outro tom; o mundo seguinte entra pela direita em borda irregular
    s += ret(0, HOR, W + .6, H - HOR, c[0]); for (let i = 0; i < 9; i++) { const x = 135 + i * 86 + R() * 40, y = 150 + R() * 230; s += el(n1(x), n1(y), n1(60 + R() * 60), n1(14 + R() * 20), c[1], ' opacity=".6"'); }
    if (m < M - 1) s += f(`M${W - 40} ${HOR}${borda(W - 46)}H${W + 1}V${HOR}Z`, COR[PISTAS[m + 1].id][0]);
    // A estrada
    s += `<g transform="translate(${-x0} 0)">` + li(estrada, '#0003', 44, ' transform="translate(4 7)"') + li(estrada, p.muro[1] === '#ffffff' ? p.muro[0] : brilha ? '#3df2ff' : '#f6f3ea', 40) + `<path d="${estrada}" fill="none" stroke="${CERCA[id] || '#d92b1c'}" stroke-width="40" stroke-dasharray="13 13" stroke-dashoffset="${soma}"/>` + li(estrada, ASFALTO[id] || '#565b61', 30) + `<path d="${estrada}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-dasharray="11 12" stroke-dashoffset="${soma}"/></g>`;
    // Pórtico quadriculado na entrada do mundo
    const [gx, gy] = NOS[m][0]; { const x = gx - 52, y = gy + (m ? (ALTURAS[(m - 1) % 6][7] - gy) * .42 : 0); s += `<g transform="translate(${n1(x)} ${n1(y)})">` + ret(-3, -72, 6, 50, '#e9eef0') + ret(-3, 20, 6, 24, '#e9eef0') + `<g transform="translate(-5 -72)">` + Array.from({ length: 24 }, (_, i) => ret((i % 2) * 6, (i >> 1) * 8, 6, 8, (i % 2 + (i >> 1)) % 2 ? '#fff' : '#14181b')).join('') + '</g></g>'; }
    // Peças do cenário, de trás para a frente, sem tocar na estrada
    const fila = QTD[id].flatMap((q, t) => Array(q).fill(t)).sort((a, b) => QTD[id][a] - QTD[id][b]), l = []; for (let k = 0; k < 1500 && l.length < fila.length; k++) { const x = 14 + R() * (W - 60), y = 132 + R() * 262, t = fila[l.length]; if (longe(x + x0, y) < 34 || longe(x + x0, y - 34) < 27 || longe(x + x0, y - 58) < 24 || (id === 'neon' && t < 2 && Math.min(longe(x + x0, y - 78), longe(x + x0, y - 100)) < 20) || (y > 345 && R() < .3) || l.some(q => Math.hypot(q[0] - x, (q[1] - y) * 1.7) < 50)) continue; l.push([x, y, t, .78 + (y - 130) / 270 * .42]); }
    s += l.sort((a, b) => a[1] - b[1]).map(([x, y, t, e]) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${e.toFixed(2)})">${PECAS[id][t]()}</g>`).join('');
    return `<svg data-m="${m}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  }
  const ESTRELA = 'M12 2.500l2.900 6.100 6.700.900-4.900 4.700 1.200 6.700L12 17.700l-5.900 3.200 1.200-6.700L2.400 9.500l6.700-.900z', estrelas = (n, de = n) => Array.from({ length: de }, (_, i) => `<svg class="es${i < n ? '' : ' no'}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ESTRELA}"/></svg>`).join('');
  const CADEADO = '<svg class="ic cad" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 11h13v9.500h-13zM8 11V7.500a4 4 0 0 1 8 0V11"/></svg>', TACA = '<svg class="ic tr" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.500h10V9a5 5 0 0 1-10 0zM7 5.500H3.500C3.500 9 5 10.500 7.300 10.500M17 5.500h3.500c0 3.500-1.500 5-3.800 5M12 14v3.500M8 20.500h8c0-2-1.500-3-4-3s-4 1-4 3z"/></svg>';
  return { estrelas, montar(alvo) {
    alvo.innerHTML = PISTAS.map((_, m) => mundo(m)).join('') + TODAS.map((k, i) => { const [x, y] = P[i], fim = i % NIVEIS === NIVEIS - 1; return `<button type="button" data-p="${k}" ${fim ? 'data-fim="1"' : ''} style="left:${(x / (M * W) * 100).toFixed(3)}%;top:${(y / H * 100).toFixed(2)}%">${fim ? TACA : `<b>${i % NIVEIS + 1}</b>`}${CADEADO}<u></u></button>`; }).join('');
  } };
})();
