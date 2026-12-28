// A trilha: seis mundos em ordem, oito níveis em cada um. Cada nível tem circuito e dificuldade próprios.
// Só abre o próximo nível quem termina no pódio; o último nível de um mundo abre o mundo seguinte.
const NIVEIS = 8, PODIO = 3;
const NOMES = {
  praia: ['Calçadão', 'Curva do Farol', 'Maré Alta', 'Volta das Palmeiras', 'Enseada', 'Quebra-Mar', 'Costa Brava', 'Grande Prêmio da Baía'],
  canion: ['Poeira Fina', 'Boca do Vale', 'Trilha do Cacto', 'Paredão', 'Garganta Seca', 'Rastro da Cobra', 'Beira do Abismo', 'Grande Prêmio do Cânion'],
  doce: ['Algodão-Doce', 'Rua do Pirulito', 'Calda Quente', 'Volta do Donut', 'Montanha de Chantili', 'Bala Azeda', 'Caramelo Duro', 'Grande Prêmio do Açúcar'],
  gelo: ['Primeira Neve', 'Lago Parado', 'Pinheiral', 'Vento Norte', 'Ponte de Gelo', 'Nevasca', 'Fio da Navalha', 'Grande Prêmio da Aurora'],
  apocalipse: ['Zona Morta', 'Avenida Vazia', 'Ferro-Velho', 'Viaduto Partido', 'Chuva de Cinzas', 'Setor em Chamas', 'Último Abrigo', 'Grande Prêmio das Ruínas'],
  neon: ['Subsolo', 'Rua do Holograma', 'Curto-Circuito', 'Anel Magenta', 'Linha 2099', 'Sobrecarga', 'Velocidade da Luz', 'Grande Prêmio Mundial'],
};
// Uma semente por nível: a mesma semente sempre desenha o mesmo circuito
const SEMENTES = {
  praia: [18, 1, 3, 38, 33, 140, 290, 448], canion: [1007, 1011, 1029, 1005, 1065, 1019, 1224, 1344], doce: [2004, 2005, 2009, 2035, 2089, 2055, 2111, 2118],
  gelo: [3015, 3013, 3009, 3016, 3049, 3102, 3179, 3368], apocalipse: [4010, 4011, 4008, 4006, 4009, 4081, 4245, 4081], neon: [5010, 5002, 5001, 5039, 5025, 5057, 5295, 5021],
};
const RELEVO = { praia: 9, canion: 17, doce: 14, gelo: 22, apocalipse: 9, neon: 15 };

// Pontos do circuito. Parte de uma volta em torno do centro e a entorta com ondas que nunca a fazem se cruzar.
function pontosDoCircuito(semente, n, relevo) {
  const R = sorteador(semente * 7919 + n * 131), q = 8 + Math.ceil(n * .8) + (R() * 3 | 0), amp = .12 + n * .024, base = 212 + n * 5 + R() * 24, estica = 1 + R() * .42, vira = R() * 6.283, onda = 14 + n * 7 + R() * 14, f1 = R() * 6.283, f2 = R() * 6.283, h1 = R() * 6.283, h2 = R() * 6.283, sobe = relevo * (.55 + n * .065);
  const l = Array.from({ length: q }, (_, i) => {
    const a = (i + (R() - .5) * .45) / q * 6.283, r = base * (1 + (R() * 2 - 1) * amp); let x = Math.cos(a) * r * estica, z = Math.sin(a) * r / estica;
    [x, z] = [x * Math.cos(vira) - z * Math.sin(vira), x * Math.sin(vira) + z * Math.cos(vira)]; x += Math.sin(z / 95 + f1) * onda; z += Math.sin(x / 95 + f2) * onda;
    return [x, 4 + sobe * (.5 + .32 * Math.sin(a * 2 + h1) + .18 * Math.sin(a * 3 + h2)), z];
  });
  return R() < .5 ? l.reverse() : l;
}

// Monta a pista de um nível a partir do tema do mundo. chave: 'gelo-3' é o quarto nível do Pico Gelado.
function fase(chave) {
  const [id, k] = chave.split('-'), m = PISTAS.findIndex(p => p.id === id), p = PISTAS[m], n = +k || 0, prox = PISTAS[m + 1]?.base ?? p.base + 26, d = m * NIVEIS + n;
  return { ...p, chave: `${id}-${n}`, mundo: m, n, titulo: NOMES[id][n], semente: SEMENTES[id][n], pontos: pontosDoCircuito(SEMENTES[id][n], n, RELEVO[id]), d,
    voltas: (m > 2 ? 3 : 2) + (n === NIVEIS - 1 ? 1 : 0), base: lerp(p.base, prox, n / NIVEIS), ritmo: (m + n ? .985 : .95) + m * .034, premio: Math.round(p.premio * (.7 + n * .09) / 50) * 50, sol: [p.sol[0], p.sol[1], p.sol[2] + (n % 4) * .13] };
}
const TODAS = PISTAS.flatMap(p => NOMES[p.id].map((_, n) => `${p.id}-${n}`));
const DUREZA = ['Fácil', 'Médio', 'Difícil', 'Muito difícil', 'Extremo'], dureza = f => DUREZA[Math.min(4, (f.mundo * 1.1 + f.n * .5) / 9.05 * 5 | 0)];
