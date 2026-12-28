// Modelos originais: a silhueta lembra carros famosos, sem marcas nem logotipos.
// topo / cabine: perfil lateral [z, y] em metros, da frente para trás.
const CARROS = [
  { id: 'besouro', nome: 'Besouro 1300', tipo: 'Popular clássico dos anos 60', preco: 0, cor: '#e8482f',
    max: 212, ace: 11.5, ader: 43, nitro: 1, L: 3.9, W: 1.42, r: .33, gc: .24, ef: 1.18, et: -1.2, liso: 1, nariz: .42, cauda: .42, coroa: .1,
    topo: [[1.86, .4], [1.84, .62], [1.58, .82], [1.1, .95], [.5, 1], [-.8, 1], [-1.4, .88], [-1.8, .62], [-1.88, .4]],
    cabine: [[.7, .93], [.36, 1.34], [-.1, 1.47], [-.62, 1.41], [-1.15, 1.14], [-1.52, .84]], paralamas: 1, asa: 'nenhum' },
  { id: 'garanhao', nome: 'Garanhão 67', tipo: 'Muscle car americano', preco: 4000, cor: '#1d3f8f', faixa: 'dupla',
    max: 232, ace: 14.5, ader: 41, nitro: 1.05, L: 4.7, W: 1.84, r: .35, gc: .24, ef: 1.42, et: -1.32, nariz: .12, cauda: .1, coroa: .05,
    topo: [[2.3, .4], [2.36, .8], [2.24, .87], [.8, .97], [-.9, .99], [-2.2, .97], [-2.34, .9], [-2.24, .44]],
    cabine: [[.86, .94], [.22, 1.31], [-.4, 1.35], [-.9, 1.3], [-2.08, .94]], asa: 'labio', capo: 1 },
  { id: 'prisma', nome: 'Prisma X', tipo: 'Picape elétrica angular', preco: 9000, cor: '#b9bec2',
    max: 238, ace: 18, ader: 40, nitro: 1.1, L: 5.2, W: 1.98, r: .43, gc: .36, ef: 1.68, et: -1.62, nariz: .08, cauda: .04, coroa: 0,
    topo: [[2.5, .5], [2.58, .9], [1.45, 1.13], [-2.5, 1.2], [-2.56, .55]],
    cabine: [[1.55, 1.08], [.12, 1.78], [-2.42, 1.18]], metal: 1, asa: 'nenhum' },
  { id: 'kaminari', nome: 'Kaminari R', tipo: 'Cupê japonês dos anos 90', preco: 14000, cor: '#2f6fe0',
    max: 254, ace: 16.5, ader: 50, nitro: 1.2, L: 4.6, W: 1.82, r: .34, gc: .2, ef: 1.36, et: -1.32, nariz: .16, cauda: .08, coroa: .05,
    topo: [[2.26, .28], [2.3, .64], [2.16, .75], [.9, .9], [-1.1, .94], [-2.14, .97], [-2.28, .91], [-2.22, .36]],
    cabine: [[.98, .86], [.3, 1.3], [-.72, 1.32], [-1.5, .9]], asa: 'gt', capo: 1 },
  { id: 'nove', nome: 'Neunelf 9', tipo: 'Esportivo alemão de motor traseiro', preco: 21000, cor: '#f3c11b',
    max: 266, ace: 17.5, ader: 54, nitro: 1.1, L: 4.4, W: 1.84, r: .35, gc: .2, ef: 1.24, et: -1.24, liso: 1, nariz: .34, cauda: .3, coroa: .06,
    topo: [[2.16, .32], [2.14, .56], [1.75, .75], [.95, .84], [-.9, .92], [-1.65, .86], [-2.1, .68], [-2.16, .36]],
    cabine: [[1, .82], [.32, 1.2], [-.18, 1.27], [-.8, 1.18], [-1.75, .8]], asa: 'labio' },
  { id: 'falcone', nome: 'Falcone 40', tipo: 'Supercarro italiano dos anos 80', preco: 30000, cor: '#d3121b',
    max: 280, ace: 19, ader: 53, nitro: 1.25, L: 4.4, W: 1.96, r: .34, gc: .17, ef: 1.24, et: -1.2, nariz: .3, cauda: .06, coroa: .04,
    topo: [[2.16, .24], [2.16, .42], [1.5, .66], [.85, .75], [-1, .86], [-2.08, .9], [-2.18, .84], [-2.1, .34]],
    cabine: [[1.12, .7], [.28, 1.08], [-.35, 1.12], [-1, 1.04], [-1.95, .86]], asa: 'integrado' },
  { id: 'toro', nome: 'Toro V12', tipo: 'Cunha italiana de linhas afiadas', preco: 42000, cor: '#f2790f',
    max: 296, ace: 20.5, ader: 56, nitro: 1.25, L: 4.7, W: 2.04, r: .35, gc: .16, ef: 1.36, et: -1.3, nariz: .34, cauda: .1, coroa: .02,
    topo: [[2.28, .22], [2.32, .38], [1.5, .63], [.95, .72], [-1.1, .88], [-2.16, .93], [-2.3, .8], [-2.1, .36]],
    cabine: [[1.32, .66], [.2, 1.08], [-.4, 1.11], [-1.95, .88]], asa: 'gt' },
  { id: 'imperador', nome: 'Imperador 16', tipo: 'Hipercarro francês', preco: 65000, cor: '#1259c4', faixa: 'central',
    max: 325, ace: 23, ader: 58, nitro: 1.35, L: 4.5, W: 2.04, r: .36, gc: .18, ef: 1.32, et: -1.32, liso: 1, nariz: .32, cauda: .2, coroa: .06,
    topo: [[2.22, .3], [2.2, .56], [1.65, .77], [.95, .84], [-1, .95], [-1.8, .92], [-2.16, .76], [-2.12, .38]],
    cabine: [[1.2, .78], [.34, 1.14], [-.28, 1.19], [-1, 1.1], [-1.95, .84]], asa: 'labio' },
  { id: 'vendaval', nome: 'Vendaval RS', tipo: 'Hipercarro sueco de recorde', preco: 95000, cor: '#f4f4f2', faixa: 'central', corFaixa: '#f2790f',
    max: 345, ace: 25, ader: 61, nitro: 1.4, L: 4.7, W: 2.04, r: .35, gc: .15, ef: 1.38, et: -1.3, liso: 1, nariz: .4, cauda: .1, coroa: .05,
    topo: [[2.3, .24], [2.3, .44], [1.7, .66], [1, .74], [-1, .9], [-2, .92], [-2.28, .78], [-2.2, .36]],
    cabine: [[1.3, .68], [.4, 1.07], [-.25, 1.13], [-.95, 1.05], [-1.9, .84]], asa: 'gt' },
  { id: 'prototipo', nome: 'Protótipo 24', tipo: 'Carro de corrida de 24 horas', preco: 140000, cor: '#23b5c9', faixa: 'dupla',
    max: 365, ace: 27, ader: 66, nitro: 1.45, L: 4.9, W: 2.06, r: .35, gc: .12, ef: 1.45, et: -1.45, nariz: .2, cauda: .04, coroa: .02,
    topo: [[2.4, .18], [2.42, .34], [1.6, .55], [.8, .62], [-1.2, .74], [-2.3, .72], [-2.42, .62], [-2.35, .3]],
    cabine: [[1.05, .57], [.35, 1], [-.25, 1.05], [-.8, .98], [-1.9, .68]], asa: 'gt' },
  // Exclusivos: desenhos originais, vendidos em reais quando houver pagamento ativo
  { id: 'tubarao', nome: 'Tubarão', tipo: 'Exclusivo com barbatana e dentes', real: 2.9, preco: 0, cor: '#54809c',
    max: 262, ace: 18, ader: 52, nitro: 1.3, L: 4.8, W: 1.92, r: .35, gc: .2, ef: 1.3, et: -1.35, liso: 1, nariz: .5, cauda: .4, coroa: .1,
    topo: [[2.36, .4], [2.34, .62], [1.8, .8], [.95, .88], [-1, .92], [-1.8, .82], [-2.25, .66], [-2.32, .4]],
    cabine: [[1.05, .85], [.3, 1.2], [-.25, 1.26], [-.9, 1.16], [-1.85, .8]], asa: 'nenhum' },
  { id: 'fornalha', nome: 'Fornalha', tipo: 'Exclusivo com motor à mostra', real: 4.9, preco: 0, cor: '#1c1c20', faixa: 'dupla', corFaixa: '#f2790f',
    max: 276, ace: 23, ader: 50, nitro: 1.35, L: 4.4, W: 1.36, r: .38, gc: .24, ef: 1.4, et: -1.25, nariz: .1, cauda: .4, coroa: .05,
    topo: [[2.08, .4], [2.12, .92], [2, .98], [.5, 1.02], [-1, 1.04], [-1.9, .82], [-2.1, .42]],
    cabine: [[.45, .99], [.28, 1.38], [-.85, 1.4], [-1.5, .98]], paralamas: 1, asa: 'nenhum', chama: '#ff7a1a' },
  { id: 'foguete', nome: 'Foguete 57', tipo: 'Exclusivo da corrida espacial', real: 7.9, preco: 0, cor: '#e9edf0', faixa: 'central', corFaixa: '#d3121b',
    max: 302, ace: 23, ader: 54, nitro: 1.6, L: 5.1, W: 1.84, r: .36, gc: .22, ef: 1.4, et: -1.35, liso: 1, nariz: .75, cauda: .55, coroa: .12,
    topo: [[2.5, .46], [2.46, .62], [1.9, .82], [1, .93], [-1, .98], [-1.9, .9], [-2.4, .74], [-2.46, .44]],
    cabine: [[1.1, .9], [.45, 1.26], [-.15, 1.34], [-.75, 1.26], [-1.6, .9]], asa: 'nenhum', chama: '#ff7a1a' },
  { id: 'orion', nome: 'Órion Zero', tipo: 'Exclusivo com luzes de nave', real: 9.9, preco: 0, cor: '#23262e', neon: '#19c2e6',
    max: 330, ace: 26, ader: 60, nitro: 1.5, L: 4.8, W: 2.06, r: .38, gc: .17, ef: 1.45, et: -1.4, nariz: .6, cauda: .2, coroa: 0,
    topo: [[2.36, .24], [2.4, .36], [1.4, .62], [.8, .7], [-1.3, .86], [-2.3, .84], [-2.1, .34]],
    cabine: [[1.7, .56], [.3, 1.04], [-.5, 1.08], [-2.1, .82]], asa: 'nenhum', aro: 'disco', luz: '#3df2ff' },
  { id: 'dragao', nome: 'Dragão Escarlate', tipo: 'Exclusivo com chifres e asas', real: 14.9, preco: 0, cor: '#a30f1c', faixa: 'central', corFaixa: '#d9a441',
    max: 350, ace: 27, ader: 63, nitro: 1.7, L: 4.8, W: 2.04, r: .37, gc: .18, ef: 1.4, et: -1.35, nariz: .4, cauda: .2, coroa: .05,
    topo: [[2.34, .28], [2.38, .5], [1.6, .72], [.9, .8], [-1.1, .92], [-2.1, .94], [-2.32, .82], [-2.2, .36]],
    cabine: [[1.2, .76], [.25, 1.14], [-.4, 1.18], [-1.95, .9]], asa: 'nenhum', aro: 'turbina', roda: '#d9a441', chama: '#ff7a1a' },
];

const CORES = ['#e8482f', '#d3121b', '#f2790f', '#f3c11b', '#7dc242', '#0f7a55', '#23b5c9', '#2f6fe0', '#1d3f8f', '#6b3fa0', '#e85a9b', '#f4f4f2', '#b9bec2', '#4a4f55', '#15171a'];
const CORES_RODA = ['#d9dcdf', '#2a2c30', '#d9a441', '#f4f4f2', '#d3121b', '#23b5c9'];
const CORES_NEON = [null, '#19c2e6', '#ff3b30', '#b14bff', '#59e05b', '#ff5fae'];
const FAIXAS = [['nenhuma', 'Sem faixa'], ['dupla', 'Dupla'], ['central', 'Central'], ['lateral', 'Lateral']];
const ASAS = [['nenhum', 'Sem aerofólio'], ['labio', 'Lábio'], ['gt', 'GT'], ['integrado', 'Integrado']];

const ACABAMENTOS = [['brilho', 'Brilhante', 0], ['fosco', 'Fosco', 800], ['metal', 'Metálico', 1500], ['cromo', 'Cromado', 4000], ['camaleao', 'Camaleão', 8000]];
const AROS = [['padrao', 'Original', 0], ['cinco', 'Cinco raios', 700], ['dez', 'Dez raios', 900], ['turbina', 'Turbina', 1400], ['disco', 'Disco', 1800]];
const CHAMAS = [['#4fd8ff', 'Azul', 0], ['#ff7a1a', 'Laranja', 500], ['#59e05b', 'Verde', 500], ['#ff4fb0', 'Rosa', 700], ['#b14bff', 'Roxa', 700]];
const VIDROS = [['#0c1218', 'Preto', 0], ['#0f4c63', 'Azul', 400], ['#6b1118', 'Vermelho', 400], ['#8a6414', 'Dourado', 900]];

const visualPadrao = c => ({ acab: 'brilho', aro: c.aro || 'padrao', chama: c.chama || '#4fd8ff', vidro: '#0c1218', cor: c.cor, roda: c.roda || (c.metal ? '#2a2c30' : '#d9dcdf'), faixa: c.faixa || 'nenhuma', corFaixa: c.corFaixa || '#f4f4f2', asa: c.asa, neon: c.neon || null });
