// A trilha: quinze mundos em ordem, oito níveis em cada um. Cada nível tem circuito e dificuldade próprios.
// Só abre o próximo nível quem termina no pódio; o último nível de um mundo abre o mundo seguinte.
const NIVEIS = 8, PODIO = 3;
const NOMES = {
  praia: ['Calçadão', 'Curva do Farol', 'Maré Alta', 'Volta das Palmeiras', 'Enseada', 'Quebra-Mar', 'Costa Brava', 'Grande Prêmio da Baía'],
  canion: ['Poeira Fina', 'Boca do Vale', 'Trilha do Cacto', 'Paredão', 'Garganta Seca', 'Rastro da Cobra', 'Beira do Abismo', 'Grande Prêmio do Cânion'],
  doce: ['Algodão-Doce', 'Rua do Pirulito', 'Calda Quente', 'Volta do Donut', 'Montanha de Chantili', 'Bala Azeda', 'Caramelo Duro', 'Grande Prêmio do Açúcar'],
  gelo: ['Primeira Neve', 'Lago Parado', 'Pinheiral', 'Vento Norte', 'Ponte de Gelo', 'Nevasca', 'Fio da Navalha', 'Grande Prêmio da Aurora'],
  apocalipse: ['Zona Morta', 'Avenida Vazia', 'Ferro-Velho', 'Viaduto Partido', 'Chuva de Cinzas', 'Setor em Chamas', 'Último Abrigo', 'Grande Prêmio das Ruínas'],
  neon: ['Subsolo', 'Rua do Holograma', 'Curto-Circuito', 'Anel Magenta', 'Linha 2099', 'Sobrecarga', 'Velocidade da Luz', 'Grande Prêmio do Futuro'],
  trem: ['Primeiro Apito', 'Trilho Quente', 'Vagão de Carga', 'Estação Vazia', 'Carvão e Poeira', 'Expresso da Meia-Noite', 'Fora dos Trilhos', 'Grande Prêmio do Trem Fantasma'],
  floresta: ['Trilha das Formigas', 'Gota de Orvalho', 'Folha Caída', 'Tronco Oco', 'Vaga-lume', 'Teia de Aranha', 'Raiz Profunda', 'Grande Prêmio da Floresta'],
  vulcao: ['Fumaça no Topo', 'Pedra-Pomes', 'Rio de Lava', 'Cinza Quente', 'Beira da Cratera', 'Terra Rachada', 'Erupção', 'Grande Prêmio do Vulcão'],
  carnaval: ['Esquenta', 'Rua do Casarão', 'Ladeira da Matriz', 'Bloco na Rua', 'Abre-Alas', 'Bateria Nota Dez', 'Quarta-Feira de Cinzas', 'Grande Prêmio da Folia'],
  orbital: ['Doca Um', 'Gravidade Zero', 'Anel de Saturno', 'Lado Escuro', 'Passeio Espacial', 'Reentrada', 'Buraco Negro', 'Grande Prêmio Orbital'],
  geleira: ['Gelo Fino', 'Fenda Azul', 'Lago Congelado', 'Estalo', 'Travessia', 'Iceberg', 'Última Placa', 'Grande Prêmio da Geleira'],
  submerso: ['Maré Baixa', 'Colunas de Coral', 'Correnteza', 'Portão do Tridente', 'Salão Afundado', 'Maré Viva', 'Abismo', 'Grande Prêmio do Templo'],
  fabrica: ['Linha de Montagem', 'Bloco por Bloco', 'Corda Toda', 'Prensa Quente', 'Pista de Plástico', 'Hora Extra', 'Controle de Qualidade', 'Grande Prêmio dos Brinquedos'],
  ilhas: ['Brisa', 'Ponte de Corda', 'Céu Carregado', 'Vento Cruzado', 'Para-Raios', 'Olho do Furacão', 'Queda Livre', 'Grande Prêmio Mundial'],
};
// Uma semente por nível: a mesma semente sempre desenha o mesmo circuito
const SEMENTES = {
  praia: [18, 1, 3, 38, 33, 140, 290, 448], canion: [1007, 1011, 1029, 1005, 1065, 1019, 1224, 1344], doce: [2004, 2005, 2009, 2035, 2089, 2055, 2111, 2118],
  gelo: [3015, 3013, 3009, 3016, 3049, 3102, 3179, 3368], apocalipse: [4010, 4011, 4008, 4006, 4009, 4081, 4245, 4081], neon: [5010, 5002, 5001, 5039, 5025, 5057, 5295, 5021],
  trem: [6002, 6139, 6253, 6396, 6625, 6657, 6941, 7340],
  floresta: [7011, 7121, 7246, 7381, 7571, 7632, 7887, 7852],
  vulcao: [8004, 8123, 8247, 8373, 8594, 8736, 9252, 9071],
  carnaval: [9009, 9135, 9242, 9369, 9510, 9647, 9762, 10334],
  orbital: [10051, 10126, 10289, 10456, 10635, 10803, 11034, 11079],
  geleira: [11016, 11131, 11272, 11427, 11632, 11704, 12179, 12509],
  submerso: [12003, 12125, 12244, 12388, 12548, 12683, 13135, 13338],
  fabrica: [13003, 13130, 13243, 13371, 13519, 13650, 13788, 14155],
  ilhas: [14003, 14125, 14259, 14383, 14501, 14660, 14743, 15168],
};
const RELEVO = { praia: 9, canion: 17, doce: 14, gelo: 22, apocalipse: 9, neon: 15, trem: 10, floresta: 16, vulcao: 16, carnaval: 60, orbital: 26, geleira: 14, submerso: 8, fabrica: 7, ilhas: 18 };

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
    voltas: (m > 2 ? 3 : 2) + (n === NIVEIS - 1 && m < 6 ? 1 : 0), base: lerp(p.base, prox, n / NIVEIS), ritmo: (m + n ? .975 : .94) + Math.min(m, 5) * .025, premio: Math.round(p.premio * (.7 + n * .09) / 50) * 50, sol: [p.sol[0], p.sol[1], p.sol[2] + (n % 4) * .13] };
}
const TODAS = PISTAS.flatMap(p => NOMES[p.id].map((_, n) => `${p.id}-${n}`));
const DUREZA = ['Fácil', 'Médio', 'Difícil', 'Muito difícil', 'Extremo'], dureza = f => DUREZA[f.mundo > 5 ? f.n < 3 ? 3 : 4 : Math.min(4, (f.mundo * 1.1 + f.n * .5) / 9.05 * 5 | 0)];
