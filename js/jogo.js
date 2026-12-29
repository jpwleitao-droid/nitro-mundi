// Tela, garagem, controles e dinheiro.
{
const $ = id => document.getElementById(id), body = document.body, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const dinheiro = v => '$\u00a0' + Math.round(v).toLocaleString('pt-BR');
const tempoTxt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0').replace('.', ',')}`;
const CHAVE = 'nitro-mundi';

// ---------- Progresso ----------
const novo = () => ({ grana: 1000, tem: ['besouro'], carro: 'besouro', visual: {}, nivel: {}, recorde: {}, trilha: {}, itens: [], testes: [], xp: 0, missoes: [], presente: '', piloto: pilotoPadrao(), mudo: false, musica: true, graf: 'auto', auto: matchMedia('(pointer:coarse)').matches, viu: false });
let S = novo();
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch {} };
const carregar = ext => { try { Object.assign(S, JSON.parse(localStorage.getItem(CHAVE) || 'null') || ext || {}); } catch { Object.assign(S, ext || {}); } if (!CARROS.some(c => c.id === S.carro)) S.carro = 'besouro'; S.piloto = { ...pilotoPadrao(), ...S.piloto }; };
const visual = c => S.visual[c.id] ||= visualPadrao(c), nivel = c => S.nivel[c.id] = { motor: 0, turbo: 0, pneu: 0, nitro: 0, ima: 0, ...S.nivel[c.id] };
const hoje = () => new Date().toLocaleDateString('sv'), xpDe = n => 150 * n * (n - 1), nivelDe = x => { let n = 1; while (x >= xpDe(n + 1)) n++; return n; };
// Missões curtas: sempre três abertas; ao cumprir uma, entra outra
const MISSOES = { moeda: ['Pegue {} moedas', 50, 700], fino: ['Faça {} ultrapassagens de raspão', 8, 900], nitro: ['Pegue {} nitros', 12, 600], duplo: ['Pegue {} nitros duplos', 6, 800], derrapa: ['Faça {} derrapagens', 8, 800], podio: ['Chegue no pódio {} vezes', 3, 1200], vitoria: ['Vença {} corridas', 2, 1500], limpa: ['Termine {} corrida sem bater forte', 1, 800] };
function reporMissoes() { S.missoes = S.missoes.filter(m => MISSOES[m.t]); while (S.missoes.length < 3) { const l = Object.keys(MISSOES).filter(t => !S.missoes.some(m => m.t === t)); S.missoes.push({ t: l[Math.random() * l.length | 0], n: 0 }); } }
const missaoTxt = m => MISSOES[m.t][0].replace('{}', MISSOES[m.t][1]);

// ---------- Cena ----------
let teste = null, mapaPronto = null, R, cam, garagem, palco, carroG, pilotoG = null, corrida = null, cenaC = null, pausado = false, dprMax = Math.min(devicePixelRatio || 1, 2);
const envDe = (cores, forca = 6) => { // ambiente simples para reflexos na pintura
  const s = new THREE.Scene(), g = telaTextura(16, 128, (x) => { const l = x.createLinearGradient(0, 0, 0, 128); cores.forEach((c, i) => l.addColorStop(i / (cores.length - 1), c)); x.fillStyle = l; x.fillRect(0, 0, 16, 128); });
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ map: g, side: THREE.BackSide })));
  const luz = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  luz(0, 22, 0, 12, 40, forca); luz(-24, 12, 6, 5, 34, forca * .6); luz(24, 12, -6, 5, 34, forca * .6);
  const pm = new THREE.PMREMGenerator(R), t = pm.fromScene(s, .02).texture; pm.dispose(); descartar(s); return t;
};
function montarGaragem() {
  garagem = new THREE.Scene(); garagem.background = new THREE.Color('#1496b8'); garagem.fog = new THREE.Fog('#1496b8', 16, 34);
  garagem.environment = envDe(['#8fb9c6', '#4b8294', '#23414c', '#0f1c22'], 3.4); Graficos.imagem('img/ceu/garagem.jpg').then(f => { garagem.environment.dispose(); garagem.environment = Graficos.estudio(f); }, () => {});
  const chao = new THREE.Mesh(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), pbr({ color: '#17a3c8', roughness: .5, metalness: .1, envMapIntensity: .35 }, { tipo: 'asfalto', escala: .5, forca: .15 })); garagem.add(chao);
  // Faixa de largada pintada no estúdio
  const tx = telaTextura(1024, 256, (x) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { x.fillStyle = '#ffffff'; x.fillRect(i * 32, j * 32, 32, 32); } });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(48, 12), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: .2, fog: false })); f.position.set(0, 5.2, -11); garagem.add(f);
  palco = new THREE.Group(); garagem.add(palco);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.75, .16, 72), pbr({ color: '#c3d3d9', roughness: .32 }, { molhado: .75 })); disco.position.y = .08; disco.receiveShadow = chao.receiveShadow = true; disco.layers.set(1); chao.layers.set(1); palco.add(disco);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(3.62, .035, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#dd2e1f' })); aro.position.y = .165; palco.add(aro);
  const s = new THREE.DirectionalLight('#fff', 2.2); s.position.set(4, 8, 6); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); s.shadow.camera.updateProjectionMatrix(); s.shadow.normalBias = .03; garagem.add(s);
}
let idx = 0;
const atual = () => CARROS[idx];
function porCarro() {
  if (carroG) { palco.remove(carroG); descartar(carroG); }
  carroG = criarCarro(atual(), visual(atual())); carroG.position.y = .17; palco.add(carroG);
}
// O piloto fica de pé ao lado do carro; na tela dele, sozinho no centro do palco
function porPiloto() { if (pilotoG) { garagem.remove(pilotoG.g); descartar(pilotoG.g); } pilotoG = criarPiloto(vestido()); garagem.add(pilotoG.g); arrumarPalco(); }
function arrumarPalco() {
  if (!pilotoG) return; const so = body.dataset.tela === 'piloto'; carroG.visible = !so; pilotoG.g.visible = body.dataset.tela !== 'oficina'; pilotoG.g.position.set(so ? 0 : 2.05, .165, so ? 0 : -2.1);
}

// ---------- Garagem ----------
let aba = 'visual', grupo = 'pintura', filtro = 'comuns';
const reais = v => 'R$\u00a0' + v.toFixed(2).replace('.', ',');
const temCarro = c => c.real ? Conta.carros.includes(c.id) : S.tem.includes(c.id), temItem = (k, x, p) => !p || S.itens.includes(k + ':' + x);
// Uma fileira de opções. lista: [valor, nome, corDeFundo?, preço?]
const fileira = (t, k, lista, v) => `<div class="fila" data-fila="${k}" role="group" aria-label="${t}">${lista.map(([x, n, cor, p]) => { const falta = !temItem(k, x, p), preco = falta ? `<small>${dinheiro(p)}</small>` : ''; return `<button type="button" class="${cor ? 'cor' : 'txt'}" id="${k}-${cor ? n : x}" data-k="${k}" data-v="${x ?? ''}" data-nome="${cor ? t + ' ' + n : n}" data-preco="${falta ? p : 0}" ${cor ? `aria-label="${t} ${n}${falta ? ', ' + dinheiro(p) : ''}"` : ''} aria-pressed="${v === x}">${cor ? `<i style="background:${cor}"></i>` : n}${preco}</button>`; }).join('')}</div>`;
const GRUPOS = [['pintura', 'Pintura'], ['faixa', 'Faixa'], ['asa', 'Aerofólio'], ['rodas', 'Rodas'], ['vidro', 'Vidros'], ['chama', 'Fogo do nitro'], ['neon', 'Neon']];
const PECAS = [['motor', 'Motor', '+4% de velocidade'], ['turbo', 'Turbo', '+6% de aceleração'], ['pneu', 'Pneus', '+4% de aderência'], ['nitro', 'Nitro', 'Dura 12% mais'], ['ima', 'Ímã', 'Atrai moedas']], NMAX = 5;
const custo = (c, k) => Math.round((400 + (c.preco || (c.real ? 24000 : 0)) * .05) * (nivel(c)[k] + 1) / 50) * 50;
const cores = l => l.map((x, i) => [x, i + 1, x]);
const semPreco = ([x, n, p]) => [x, n, 0, p], comCor = ([x, n, p]) => [x, n, x, p];
function topo() { $('grana').textContent = dinheiro(S.grana); $('selo').hidden = S.presente === hoje(); }
function desenharGaragem() {
  const c = atual(), tem = temCarro(c), n = nivel(c), mx = c.max * (1 + .04 * n.motor), ac = c.ace * (1 + .06 * n.turbo), ad = c.ader * (1 + .04 * n.pneu), ni = c.nitro * (1 + .12 * n.nitro); topo();
  $('cnome').textContent = c.nome; $('ctipo').textContent = c.tipo; $('volta2').hidden = tem;
  const b = (t, x, txt) => `<div><span>${t}</span><b>${txt}</b><i><i style="width:${clamp(x * 100, 6, 100)}%"></i></i></div>`;
  $('barras').innerHTML = b('Velocidade', (mx - 150) / 290, Math.round(mx) + ' km/h') + b('Aceleração', ac / 35, ac.toFixed(1).replace('.', ',')) + b('Aderência', (ad - 30) / 50, Math.round(ad)) + b('Nitro', ni / 2.7, (4 * ni).toFixed(1).replace('.', ',') + ' s');
  $('b-visual').hidden = $('b-pecas').hidden = !tem; $('ant').hidden = $('prox').hidden = !tem || meus().length < 2;
  $('acao').textContent = tem ? 'Correr' : c.real ? `Comprar por ${reais(c.real)}` : S.grana >= c.preco ? `Comprar por ${dinheiro(c.preco)}` : `Faltam ${dinheiro(c.preco - S.grana)}`; $('acao').disabled = !tem && !c.real && S.grana < c.preco;
  $('testar').hidden = tem || !c.real; $('testar').disabled = S.testes.includes(c.id); $('testar').textContent = S.testes.includes(c.id) ? 'Teste já usado' : 'Testar grátis'; marcarMenu();
}
const meus = () => CARROS.filter(temCarro);
const trocar = k => { const l = meus(), i = l.indexOf(atual()); if (i < 0 || l.length < 2) return; idx = CARROS.indexOf(l[mod(i + k, l.length)]); S.carro = atual().id; guardar(); porCarro(); desenharGaragem(); };
$('ant').onclick = () => trocar(-1); $('prox').onclick = () => trocar(1);

// ---------- Oficina: visual e peças, com o carro sempre à vista ----------
function desenharOficina() {
  const c = atual(), v = visual(c), n = nivel(c), rol = {}; topo(); document.querySelectorAll('[data-fila]').forEach(f => { rol[f.dataset.fila] = f.scrollLeft; });
  $('tituloO').textContent = aba === 'visual' ? 'Visual' : 'Peças'; $('abas').hidden = aba !== 'visual';
  $('abas').innerHTML = GRUPOS.map(([k, t]) => `<button type="button" role="tab" id="g-${k}" data-g="${k}" aria-selected="${grupo === k}">${t}</button>`).join('');
  $('aba').innerHTML = aba !== 'visual' ? `<div class="pecas">${PECAS.map(([k, t, d]) => { const m = n[k] >= NMAX, p = custo(c, k); return `<div><h2>${t}</h2><p>${d}</p><div class="niveis" role="img" aria-label="${n[k]} de ${NMAX}">${Array.from({ length: NMAX }, (_, i) => `<i class="${i < n[k] ? 'on' : ''}"></i>`).join('')}</div><button type="button" id="p-${k}" data-peca="${k}" aria-label="Melhorar ${t}${m ? '' : ', ' + dinheiro(p)}" ${m || p > S.grana ? 'disabled' : ''}>${m ? 'Máximo' : dinheiro(p)}</button></div>`; }).join('')}</div>` : {
    pintura: () => fileira('Cor', 'cor', cores(CORES), v.cor) + fileira('Acabamento', 'acab', ACABAMENTOS.map(semPreco), v.acab || 'brilho'),
    faixa: () => fileira('Faixa', 'faixa', FAIXAS, v.faixa) + (v.faixa !== 'nenhuma' ? fileira('Cor da faixa', 'corFaixa', cores(['#f4f4f2', '#15171a', '#d3121b', '#f3c11b', '#23b5c9', '#f2790f']), v.corFaixa) : ''),
    asa: () => fileira('Aerofólio', 'asa', ASAS, v.asa),
    rodas: () => fileira('Modelo da roda', 'aro', AROS.map(semPreco), v.aro || 'padrao') + fileira('Cor da roda', 'roda', cores(CORES_RODA), v.roda),
    vidro: () => fileira('Vidro', 'vidro', VIDROS.map(comCor), v.vidro || VIDROS[0][0]),
    chama: () => fileira('Fogo', 'chama', CHAMAS.map(comCor), v.chama || CHAMAS[0][0]),
    neon: () => fileira('Neon', 'neon', CORES_NEON.map((x, i) => [x, i ? i : 'desligado', x || 'linear-gradient(135deg,#fff 45%,#dd2e1f 45% 55%,#fff 55%)']), v.neon),
  }[grupo]();
  document.querySelectorAll('[data-fila]').forEach(f => { f.scrollLeft = rol[f.dataset.fila] || 0; }); medir(); marcarMenu();
}
const abrirOficina = k => { Som.ligar(); aba = k; irPara('oficina'); };
$('b-visual').onclick = () => abrirOficina('visual'); $('b-pecas').onclick = () => abrirOficina('pecas'); $('pronto').onclick = () => irPara('garagem');
$('abas').onclick = e => { const k = e.target.dataset.g; if (k) { grupo = k; desenharOficina(); $('g-' + k).focus({ preventScroll: true }); $('g-' + k).scrollIntoView({ block: 'nearest', inline: 'nearest' }); } };
$('aba').onclick = e => {
  const b = e.target.closest('button'), c = atual(); if (!b) return; Som.ligar();
  if (b.dataset.k) {
    const k = b.dataset.k, x = b.dataset.v || null, p = +b.dataset.preco, v = visual(c);
    if (p) { // ainda não comprado: mostra no carro e pede confirmação
      const antes = v[k]; v[k] = x; porCarro();
      const volta = () => { v[k] = antes; porCarro(); desenharOficina(); };
      return caixa(`${b.dataset.nome}, ${dinheiro(p)}`, '<p>Depois de comprado, serve em todos os seus carros.</p>', S.grana >= p ? [['Comprar', () => { S.grana -= p; S.itens.push(k + ':' + x); Som.moeda(); guardar(); desenharOficina(); }], ['Agora não', volta]] : [[`Faltam ${dinheiro(p - S.grana)}. Voltar`, volta]], 'lado');
    }
    v[k] = x; ['faixa', 'asa', 'acab', 'aro', 'vidro', 'chama'].includes(k) ? porCarro() : carroG.userData.pintar(v); Som.bipe(520, .06, 'triangle', .2);
  }
  else { const k = b.dataset.peca, p = custo(c, k); if (nivel(c)[k] >= NMAX || p > S.grana) return; S.grana -= p; nivel(c)[k]++; Som.moeda(); }
  guardar(); desenharOficina(); $(b.id)?.focus({ preventScroll: true });
};

// ---------- Piloto ----------
let grupoP = 'roupa', giroP = -.25; const camP = { d: 9, y: 1.1 };
const GRUPOS_P = [['roupa', 'Roupas'], ['cabeca', 'Cabeça'], ['oculos', 'Óculos'], ['extra', 'Acessórios'], ['cores', 'Cores'], ['rosto', 'Rosto'], ['cabelo', 'Cabelo']], PERTO = ['cabeca', 'oculos', 'rosto', 'cabelo'];
const peca = (k, id) => ARMARIO[k].find(x => x.id === id), temPeca = (k, x) => x.com ? temPeca('roupa', peca('roupa', x.com)) : x.real ? Conta.carros.includes('piloto_' + x.id) : !x.p || S.itens.includes(`p-${k}:${x.id}`);
// O que o piloto veste agora: sem o que deixou de ser do jogador (estorno ou saída da conta)
function vestido() { const v = { ...S.piloto }; for (const k in ARMARIO) { const x = peca(k, v[k]); if (!x || !temPeca(k, x)) v[k] = ARMARIO[k][0].id; } return v; }
const precoDe = x => x.real ? reais(x.real) : dinheiro(x.p);
function desenharPiloto() {
  const v = vestido(), topoR = $('paba').scrollTop; topo();
  $('pabas').innerHTML = GRUPOS_P.map(([k, t]) => `<button type="button" role="tab" id="pg-${k}" data-g="${k}" aria-selected="${grupoP === k}">${t}</button>`).join('');
  const livre = (t, k, l) => `<h3>${t}</h3>${fileira(t, k, l, v[k])}`;
  $('paba').innerHTML = ARMARIO[grupoP] ? `<div class="itens">${ARMARIO[grupoP].filter(x => !x.com || temPeca(grupoP, x)).map(x => { const tem = temPeca(grupoP, x), usa = v[grupoP] === x.id; return `<button type="button" id="it-${x.id}" data-item="${x.id}" aria-pressed="${usa}"><b>${x.nome}</b><span class="${tem ? '' : x.real ? 'real' : 'custa'}">${usa ? 'Usando' : tem ? 'Usar' : precoDe(x)}</span></button>`; }).join('')}</div>` : {
    cores: () => livre('Cor principal', 'cor1', cores(CORES)) + livre('Cor dos detalhes', 'cor2', cores(CORES)),
    rosto: () => livre('Corpo', 'corpo', CORPOS) + livre('Pele', 'pele', cores(PELES)) + livre('Olhos', 'olhos', CORES_OLHOS.map(([x, n]) => [x, n, x])) + livre('Barba', 'barba', BARBAS),
    cabelo: () => livre('Corte', 'cabelo', CABELOS) + livre('Cor', 'corCabelo', cores(CORES_CABELO)),
  }[grupoP](); $('paba').scrollTop = topoR; marcarMenu();
}
const abrirGrupoP = k => { grupoP = k; desenharPiloto(); $('paba').scrollTop = 0; };
$('pabas').onclick = e => { const k = e.target.dataset.g; if (!k) return; Som.ligar(); abrirGrupoP(k); $('pg-' + k).focus({ preventScroll: true }); $('pg-' + k).scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
// Capacete que vem com a roupa entra e sai junto com ela
function vestir(k, x) { S.piloto[k] = x.id; if (k === 'roupa') { const b = ARMARIO.cabeca.find(c => c.com === x.id); if (b) S.piloto.cabeca = b.id; else if (peca('cabeca', S.piloto.cabeca)?.com) S.piloto.cabeca = 'nada'; } }
function provar(k, x) { // mostra no piloto antes de comprar
  const antes = { ...S.piloto }, volta = () => { S.piloto = antes; porPiloto(); desenharPiloto(); }; vestir(k, x); const prova = { ...S.piloto }; if (pilotoG) { garagem.remove(pilotoG.g); descartar(pilotoG.g); } pilotoG = criarPiloto({ ...vestido(), [k]: x.id, cabeca: k === 'cabeca' ? x.id : k === 'roupa' ? prova.cabeca : vestido().cabeca }); garagem.add(pilotoG.g); arrumarPalco();
  const brinde = k === 'roupa' && ARMARIO.cabeca.find(c => c.com === x.id), txt = `<p>${brinde ? `${brinde.nome} incluído. ` : ''}${x.real ? 'Item exclusivo, vendido em reais.' : 'Depois de comprado, é seu para sempre.'} Arraste o piloto para ver de todos os lados.</p>`;
  if (x.real) return caixa(x.nome, txt, [[`Comprar por ${reais(x.real)}`, () => { volta(); comprarReal({ ...x, id: 'piloto_' + x.id, peca: 1 }); }], ['Agora não', volta]], 'lado');
  caixa(x.nome, txt, S.grana >= x.p ? [[`Comprar por ${dinheiro(x.p)}`, () => { S.grana -= x.p; S.itens.push(`p-${k}:${x.id}`); Som.moeda(); guardar(); porPiloto(); desenharPiloto(); aviso(`${x.nome} é seu!`); }], ['Agora não', volta]] : [[`Faltam ${dinheiro(x.p - S.grana)}. Voltar`, volta]], 'lado');
}
$('paba').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; Som.ligar();
  if (b.dataset.item) { const x = peca(grupoP, b.dataset.item); if (!temPeca(grupoP, x)) return provar(grupoP, x); vestir(grupoP, x); } else S.piloto[b.dataset.k] = b.dataset.v;
  Som.bipe(520, .06, 'triangle', .2); guardar(); porPiloto(); desenharPiloto(); $(b.id)?.focus({ preventScroll: true });
};

$('acao').onclick = () => {
  Som.ligar(); const c = atual(); if (temCarro(c)) { S.carro = c.id; guardar(); return irPara('pistas'); }
  if (c.real) return comprarReal(c);
  if (S.grana < c.preco) return; S.grana -= c.preco; S.tem.push(c.id); S.carro = c.id; Som.vitoria(); guardar(); desenharGaragem(); aviso(`${c.nome} é seu!`);
};
$('testar').onclick = () => { Som.ligar(); teste = atual().id; irPara('pistas'); };
// Compra em reais: o servidor cria a cobrança no Mercado Pago e só ele libera o carro.
function comprarReal(c) {
  if (!Conta.ativo) return caixa(`${c.nome}, ${reais(c.real)}`, `<p>A compra em reais ainda não está ativa aqui, e nada será cobrado. Enquanto isso, você pode ${c.peca ? 'provar o item no piloto quantas vezes quiser' : 'testar o carro grátis em uma corrida'}.</p>`, [['Entendi', () => {}]]);
  if (!Conta.email) return entrar(() => Conta.carros.includes(c.id) ? (c.peca && porPiloto(), desenhar(), aviso(`${c.nome} já é seu.`)) : comprarReal(c));
  caixa(`${c.nome}, ${reais(c.real)}`, `<p>Você vai pagar no site do Mercado Pago, com Pix, cartão ou outro meio disponível, e depois volta para cá. ${c.peca ? 'O item' : 'O carro'} fica na conta <b id="quem"></b>. Se você for menor de 18 anos, peça a um responsável.</p><p id="erro" role="alert"></p>`,
    [['Ir para o pagamento', async b => { b.disabled = true; b.textContent = 'Abrindo…'; try { location.href = (await Conta.pedir('comprar', { carro: c.id })).link; } catch (e) { $('erro').textContent = e.message; b.disabled = false; b.textContent = 'Tentar de novo'; } }, 'fica'], ['Agora não', () => {}]]);
  $('quem').textContent = Conta.email;
}
function entrar(depois) {
  const enviar = rota => async b => { b.disabled = true; $('erro').textContent = ''; try { await Conta.pedir(rota, { email: $('email').value, senha: $('senha').value }); $('caixa').hidden = true; await Conta.carregar(); depois(); } catch (e) { $('erro').textContent = e.message; } b.disabled = false; };
  caixa('Sua conta', '<p>O que você compra em reais fica salvo na conta e vale em qualquer aparelho.</p><div class="campos"><label>E-mail<input id="email" type="email" autocomplete="email" maxlength="200"></label><label>Senha<input id="senha" type="password" autocomplete="current-password" maxlength="200" placeholder="8 ou mais caracteres"></label></div><p id="erro" role="alert"></p>',
    [['Entrar', enviar('entrar'), 'fica'], ['Criar conta', enviar('criar'), 'fica'], ['Voltar', () => {}]]);
  $('senha').onkeydown = e => { if (e.key === 'Enter') $('cb').firstChild.click(); }; $('email').focus();
}
const atualizarDono = () => { porPiloto(); if (!temCarro(CARROS.find(c => c.id === S.carro))) { S.carro = 'besouro'; guardar(); } if (body.dataset.tela === 'oficina' && !temCarro(atual())) irPara('garagem'); else desenhar(); };
const abrirConta = () => { if (!Conta.email) return entrar(atualizarDono); caixa('Sua conta', '<p id="quem"></p>', [['Fechar', () => {}], ['Sair da conta', async () => { try { await Conta.pedir('sair', {}); atualizarDono(); } catch (e) { aviso(e.message); } }]]); $('quem').textContent = Conta.email; };
// Volta do Mercado Pago: pergunta ao servidor até o pagamento se confirmar
async function voltaDaCompra() {
  const pedido = new URLSearchParams(location.search).get('compra'); if (!pedido || !Conta.ativo) return;
  history.replaceState(null, '', location.pathname);
  if (!Conta.email) return entrar(atualizarDono);
  aviso('Conferindo o pagamento…'); let st;
  for (let i = 0; i < 5; i++) { try { const d = await Conta.pedir('conferir', { pedido }); st = d.compra; } catch {} if (st && !['pending', 'in_process', 'authorized'].includes(st.status)) break; await new Promise(ok => setTimeout(ok, 2500)); }
  if (corrida || !st) return st || aviso('Não deu para conferir agora. A compra aparece assim que o pagamento for confirmado.');
  const kp = Object.keys(ARMARIO).find(k => peca(k, st.carro.replace('piloto_', ''))?.real && st.carro.startsWith('piloto_')), c = kp ? peca(kp, st.carro.slice(7)) : CARROS.find(x => x.id === st.carro);
  if (kp && st.status === 'approved') { vestir(kp, c); guardar(); porPiloto(); grupoP = kp; irPara('piloto'); Som.vitoria(); return caixa(`${c.nome} é seu!`, '<p>Pagamento confirmado. Seu piloto já está usando.</p>', [['Ver o piloto', () => {}], ['Correr', () => irPara('pistas')]]); }
  if (st.status === 'approved') { S.carro = c.id; guardar(); idx = CARROS.indexOf(c); porCarro(); irPara('garagem'); Som.vitoria(); caixa(`${c.nome} é seu!`, '<p>Pagamento confirmado. O carro já está na sua garagem.</p>', [['Correr', () => irPara('pistas')], ['Ver o carro', () => {}]]); }
  else if (st.status === 'pending' || st.status === 'in_process' || st.status === 'authorized') caixa('Pagamento em espera', `<p>Ainda não recebemos a confirmação. Se você pagou, ${c.nome} aparece ${kp ? 'no guarda-roupa do piloto' : 'na garagem'} assim que o Mercado Pago confirmar. Se desistiu, nada foi cobrado.</p>`, [['Entendi', () => {}]]);
  else caixa('Pagamento não aprovado', '<p>A compra não foi liberada. Você pode tentar de novo com outra forma de pagamento.</p>', [['Entendi', () => {}]]);
}
let avisoT; const aviso = t => { $('nota').textContent = t; $('nota').classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(() => $('nota').classList.remove('on'), 2600); };

// ---------- Loja ----------
function desenharLoja() {
  topo(); for (const k of ['comuns', 'exclusivos', 'piloto']) $('f-' + k).setAttribute('aria-pressed', filtro === k); $('dica').hidden = filtro === 'comuns'; $('dica').textContent = filtro === 'piloto' ? 'Roupas e acessórios do seu piloto. Toque para provar antes de comprar.' : 'Modelos únicos, vendidos em reais. Dá para testar cada um grátis.';
  $('carros').classList.toggle('cinco', filtro === 'exclusivos');
  if (filtro === 'piloto') { $('carros').innerHTML = Object.keys(ARMARIO).flatMap(k => ARMARIO[k].filter(x => x.p || x.real).map(x => ({ ...x, k }))).sort((a, b) => (a.real || 0) - (b.real || 0) || a.p - b.p).map(x => { const tem = temPeca(x.k, x); return `<button type="button" class="${tem ? 'meu' : ''}" data-peca="${x.k}:${x.id}"><img src="img/p-${x.id}.jpg" alt="" loading="lazy"><b>${x.nome}</b><span>${tem ? 'No guarda-roupa' : precoDe(x)}</span></button>`; }).join(''); return; }
  $('carros').innerHTML = CARROS.filter(c => !!c.real === (filtro === 'exclusivos')).map(c => { const tem = temCarro(c); return `<button type="button" class="${tem ? 'meu' : ''}" data-carro="${c.id}"><img src="img/c-${c.id}.jpg" alt="" loading="lazy"><b>${c.nome}</b><span>${tem ? 'Na garagem' : c.real ? reais(c.real) : dinheiro(c.preco)}</span></button>`; }).join('');
}
$('filtro').onclick = e => { const f = e.target.dataset.f; if (f) { filtro = f; desenharLoja(); $('vitrine').scrollTop = 0; } };
$('carros').onclick = e => { const q = e.target.closest('[data-peca]'); if (q) { const [k, id] = q.dataset.peca.split(':'), x = peca(k, id); Som.ligar(); irPara('piloto'); abrirGrupoP(k); $('pg-' + k).scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (!temPeca(k, x)) provar(k, x); else { vestir(k, x); guardar(); porPiloto(); desenharPiloto(); } return; } const b = e.target.closest('[data-carro]'); if (b) { Som.ligar(); idx = CARROS.findIndex(c => c.id === b.dataset.carro); if (temCarro(atual())) { S.carro = atual().id; guardar(); } porCarro(); irPara('garagem'); } };
$('volta2').onclick = () => irPara('vitrine');

// ---------- Missões, nível e presente ----------
function desenharMetas() {
  topo(); reporMissoes(); const n = nivelDe(S.xp), de = xpDe(n), ate = xpDe(n + 1), v = 500 + 100 * n, ja = S.presente === hoje();
  $('nivel').innerHTML = `<h2>Nível ${n}</h2><i class="trilha"><i style="width:${(S.xp - de) / (ate - de) * 100}%"></i></i><p>Faltam ${ate - S.xp} pontos para o nível ${n + 1}, que dá ${dinheiro((n + 1) * 300)}.</p><button type="button" id="presente" class="forte" ${ja ? 'disabled' : ''}>${ja ? 'Presente: volte amanhã' : `Pegar presente: ${dinheiro(v)}`}</button>`;
  $('missoes').innerHTML = S.missoes.map(m => `<div><span>${missaoTxt(m)}</span><b>${dinheiro(MISSOES[m.t][2])}</b><i class="trilha"><i style="width:${m.n / MISSOES[m.t][1] * 100}%"></i></i><small>${m.n} de ${MISSOES[m.t][1]}</small></div>`).join('');
}
$('nivel').onclick = e => { if (e.target.id !== 'presente' || S.presente === hoje()) return; const v = 500 + 100 * nivelDe(S.xp); S.presente = hoje(); S.grana += v; Som.ligar(); Som.vitoria(); guardar(); desenharMetas(); aviso(`Você ganhou ${dinheiro(v)}`); };

// ---------- Trilha de níveis ----------
let escolhida = null, tracos = {};
const aberto = k => { const i = TODAS.indexOf(k); return i === 0 || S.trilha[TODAS[i - 1]] > 0; }, fronteira = () => TODAS.find(k => !S.trilha[k]) || TODAS[TODAS.length - 1];
const formaDe = f => tracos[f.chave] ||= (() => { const { P, comp } = criarTracado(f), e = Math.max(...P.map(q => Math.max(Math.abs(q.x) * .62, Math.abs(q.z)))), pt = q => `${(q.x / e * 44).toFixed(1)} ${(q.z / e * 44).toFixed(1)}`; return { comp, d: 'M' + P.filter((_, i) => i % 4 === 0).map(pt).join('L') + 'Z', o: pt(P[0]).split(' ') }; })();
function desenharPistas() {
  topo(); if (!$('faixa').firstChild) Trilha.montar($('faixa'));
  const f = fronteira(); if (!escolhida || !aberto(escolhida) && !treinavel(escolhida)) escolhida = f;
  for (const b of $('faixa').querySelectorAll('[data-p]')) { const k = b.dataset.p, e = S.trilha[k] || 0, livre = aberto(k); b.className = (livre ? e ? 'feito' : 'agora' : 'preso') + (b.dataset.fim ? ' final' : ''); b.querySelector('u').innerHTML = e ? Trilha.estrelas(e) : ''; b.setAttribute('aria-label', `${fase(k).nome}, nível ${+k.split('-')[1] + 1}${livre ? e ? `, ${e} de 3 estrelas` : ', liberado' : ', bloqueado'}`); }
  $('faixa').querySelectorAll('[data-m]').forEach(v => { v.classList.toggle('escuro', !aberto(`${PISTAS[v.dataset.m].id}-0`)); }); escolher(escolhida); irAte(escolhida, 1);
}
function irAte(k, seco) { const b = $('faixa').querySelector(`[data-p="${k}"]`), r = $('rolo'); if (b) r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2, behavior: seco || calmo ? 'instant' : 'smooth' }); }
const mundoNaTela = () => clamp(Math.floor(($('rolo').scrollLeft + $('rolo').clientWidth / 2) / ($('faixa').offsetWidth || 1) * PISTAS.length), 0, PISTAS.length - 1);
let mundoVisto = -1;
function titularMundo(forca) {
  const m = mundoNaTela(); if (m === mundoVisto && !forca) return; mundoVisto = m; const p = PISTAS[m]; $('tituloP').textContent = p.nome; $('estrelas').innerHTML = `${Trilha.estrelas(1)} ${NOMES[p.id].reduce((a, _, n) => a + (S.trilha[`${p.id}-${n}`] || 0), 0)} de ${NIVEIS * 3}`; $('m-ant').disabled = m === 0; $('m-prox').disabled = m === PISTAS.length - 1;
}
// Os mundos novos deixam treinar o primeiro nível antes da hora: sem prêmio e sem mexer na trilha
const treinavel = k => !aberto(k) && /-0$/.test(k) && PISTAS.findIndex(p => k.startsWith(p.id + '-')) > 5;
function escolher(k) {
  escolhida = k; const f = fase(k), t = formaDe(f), livre = aberto(k), treina = treinavel(k), i = TODAS.indexOf(k), r = S.recorde[k], c = CARROS.find(x => x.id === (teste || S.carro)), meu = Math.round(c.max * (1 + .04 * nivel(c).motor)), rival = Math.round(maxRival(f, c, nivel(c)));
  for (const b of $('faixa').querySelectorAll('[data-p]')) b.setAttribute('aria-pressed', b.dataset.p === k);
  $('fase').innerHTML = `<div class="foto"><img src="img/${f.id}.jpg" alt=""><svg viewBox="-80 -50 160 100" aria-hidden="true"><path d="${t.d}"/><path d="${t.d}"/><circle cx="${t.o[0]}" cy="${t.o[1]}" r="5"/></svg></div><h2><small>Nível ${f.n + 1}${teste ? ', teste' : ''}</small>${f.titulo}</h2>` + (livre
    ? `<dl><dt>Dificuldade</dt><dd>${dureza(f)}</dd><dt>Percurso</dt><dd>${f.voltas} voltas de ${(t.comp / 1000).toFixed(1).replace('.', ',')} km</dd><dt>Rivais até</dt><dd>${rival} km/h</dd><dt>Seu carro</dt><dd${meu < rival * .96 ? ' class="fraco"' : ''}>${meu} km/h</dd>${r ? `<dt>Seu recorde</dt><dd>${tempoTxt(r)}</dd>` : ''}<dt>Prêmio do 1º</dt><dd class="ouro">${dinheiro(f.premio)}</dd></dl>`
    : `<p>Chegue ao pódio em <b>${fase(TODAS[i - 1]).titulo}</b>${f.n ? '' : `, o último nível de ${PISTAS[f.mundo - 1].nome},`} para liberar.</p>${treina ? '<p>Quer conhecer antes? O treino é livre: não vale prêmio nem conta na trilha.</p>' : ''}`) + `<button type="button" class="forte" id="correr" ${livre || treina ? '' : 'disabled'}>${livre ? 'Correr' : treina ? 'Treinar' : 'Bloqueado'}</button>`;
  $('correr').onclick = () => { Som.ligar(); S.viu ? comecar(k) : ajuda(k); }; titularMundo(1);
}
$('faixa').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { Som.ligar(); escolher(b.dataset.p); } };
$('rolo').onscroll = () => titularMundo();
$('m-ant').onclick = () => irAte(PISTAS[Math.max(0, mundoNaTela() - 1)].id + '-3'); $('m-prox').onclick = () => irAte(PISTAS[Math.min(PISTAS.length - 1, mundoNaTela() + 1)].id + '-3');
$('volta').onclick = () => irPara('garagem');
const desenhar = () => ({ garagem: desenharGaragem, oficina: desenharOficina, piloto: desenharPiloto, vitrine: desenharLoja, metas: desenharMetas, pistas: desenharPistas })[body.dataset.tela]?.();
function marcarMenu() { const t = body.dataset.tela, a = t === 'vitrine' || t === 'garagem' && !temCarro(atual()) ? 'vitrine' : t === 'metas' || t === 'piloto' ? t : 'garagem'; document.querySelectorAll('[data-ir]').forEach(b => b.dataset.ir === a ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); }
function irPara(t) { if (t !== 'pistas') teste = null; body.dataset.tela = t; if (t === 'piloto') giroP = -.25; arrumarPalco(); desenhar(); marcarMenu(); if ($(t).classList.contains('folha')) $(t).scrollTop = 0; medir(); }
$('menu').onclick = e => { const b = e.target.closest('[data-ir]'); if (!b) return; Som.ligar(); if (b.dataset.ir === 'garagem' && atual().id !== S.carro) { idx = CARROS.findIndex(c => c.id === S.carro); porCarro(); } irPara(b.dataset.ir); };

// ---------- Janelas ----------
function caixa(titulo, html, botoes, classe = '') {
  $('caixa').className = 'veu ' + classe; $('caixa').style.setProperty('--g', $('gaveta').offsetHeight + 'px');
  $('ct').textContent = titulo; $('cc').onclick = null; $('cc').innerHTML = html; $('cb').innerHTML = botoes.map(([t], i) => `<button type="button" class="${i ? '' : 'forte'}">${t}</button>`).join('');
  [...$('cb').children].forEach((b, i) => b.onclick = () => { if (botoes[i][2] !== 'fica') $('caixa').hidden = true; botoes[i][1](b); }); $('caixa').hidden = false; $('cb').firstChild.focus({ preventScroll: true });
}
const nivelInicial = () => { Graficos.corteRes = S.graf === 'auto' && S.passo ? S.passo.c : 1; return S.graf === 'auto' ? S.passo?.n ?? (matchMedia('(pointer:coarse)').matches ? 1 : 2) : S.graf; };
function aplicarNivel(n) { // liga e desliga efeitos conforme a qualidade
  Graficos.definirNivel(n); const q = Graficos.config; dprMax = Math.min(devicePixelRatio || 1, q.telaMax);
  if (mapaPronto) { const { sol, campo, arvores } = mapaPronto.mapa; for (const a of arvores) { a.count = Math.ceil(a.total * [.65, .85, 1][Graficos.nivel]); a.layers.set(Graficos.nivel > 1 ? 0 : 1); } sol.castShadow = q.sombra > 0; if (q.sombra && sol.shadow.mapSize.x !== q.sombra) { sol.shadow.mapSize.set(q.sombra, q.sombra); sol.shadow.map?.dispose(); sol.shadow.map = null; } campo.densidade = q.campo; } medir();
}
// Todos os ajustes em um só lugar; abre pelo menu e pela pausa
const AJUSTES = [['som', 'Som', () => !S.mudo, () => { S.mudo = !S.mudo; Som.ligar(); Som.mudar(S.mudo); }], ['musica', 'Música', () => S.musica, () => { S.musica = !S.musica; Som.ligar(); Som.tocar(S.musica); }], ['auto', 'Acelerar sozinho', () => S.auto, () => { S.auto = !S.auto; body.classList.toggle('auto', S.auto); }]];
function ajustes(depois = () => {}) {
  caixa('Ajustes', `<div class="linhas">${AJUSTES.map(([k, t, v]) => `<button type="button" role="switch" id="a-${k}" data-a="${k}" aria-checked="${v()}">${t}<i></i></button>`).join('')}<div><span id="tg">Gráficos</span><div class="chave" role="group" aria-labelledby="tg">${[['auto', 'Automático'], [0, 'Leve'], [1, 'Médio'], [2, 'Alto']].map(([x, t]) => `<button type="button" id="q-${x}" data-q="${x}" aria-pressed="${S.graf === x}">${t}</button>`).join('')}</div></div></div>`,
    [['Pronto', depois], ...(corrida ? [] : [['Como jogar', () => ajuda()]]), ...(Conta.ativo && !corrida ? [[Conta.email ? 'Sua conta' : 'Entrar na conta', abrirConta]] : [])]);
  $('cc').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a) { const a = AJUSTES.find(x => x[0] === b.dataset.a); a[3](); b.setAttribute('aria-checked', a[2]()); }
    else { S.graf = b.dataset.q === 'auto' ? 'auto' : +b.dataset.q; S.passo = null; limite = 0; aplicarNivel(nivelInicial()); document.querySelectorAll('[data-q]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (corrida) renderCorrida(0); } guardar();
  };
}
$('ajustes').onclick = () => ajustes();
function ajuda(id) {
  const toque = matchMedia('(pointer:coarse)').matches;
  caixa('Como jogar', `<div class="teclas">${(toque ? [['‹ ›', 'Virar'], ['Freio', 'Reduzir a velocidade'], ['Nitro', 'Segure para disparar']] : [['← →', 'Virar'], ['↑ ↓', 'Acelerar e frear'], ['Espaço', 'Segure para usar o nitro'], ['Esc', 'Pausar']]).map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('')}</div><p>O carro acompanha a curva sozinho; vire para pegar itens e ultrapassar. O cilindro azul enche o nitro, e o duplo, laranja, enche o dobro e corre mais. Moedas, derrapagens e ultrapassagens de raspão rendem dinheiro.</p>`,
    id ? [['Largar', () => { S.viu = true; guardar(); comecar(id); }], ['Voltar', () => {}]] : [['Entendi', () => {}]]);
}
function pausar() { if (!corrida || corrida.eu.fim || pausado) return; pausado = true; Som.parar(); soltar(); menuPausa(); }
const menuPausa = () => caixa('Pausa', '', [['Continuar', () => { pausado = false; }], ['Recomeçar', () => comecar(corrida.pista.chave)], ['Ajustes', () => ajustes(menuPausa)], ['Sair da corrida', () => { encerrar(); irPara('pistas'); }]], 'pausa');
$('pausar').onclick = pausar; document.addEventListener('visibilitychange', () => { Som.esconder(document.hidden); if (document.hidden) pausar(); });

// ---------- Corrida ----------
let fagulhas, miniBase, sacode = 0, cont = 0, gritoT = 0, rumoCam = 0, acum = 0;
let popT; const mostrar = (t, s = .9) => { $('pop').textContent = t; $('pop').classList.add('on'); clearTimeout(popT); popT = setTimeout(() => $('pop').classList.remove('on'), s * 1000); };
const gritar = (t, s = 1) => { $('grito').textContent = t; $('grito').classList.add('on'); gritoT = s; };
const soltarMapa = () => { if (mapaPronto) { mapaPronto.ceu.soltar(); mapaPronto.mapa.sol.shadow.map?.dispose(); descartar(mapaPronto.cena); mapaPronto = null; } };
let pedido = 0;
function encerrar() {
  Som.tema(null); if (!corrida) return; Som.parar(); const e = corrida.eu; if (!e.fim && e.bonus && !corrida.treino) { S.grana += e.bonus; guardar(); }
  for (const k of corrida.cars) { corrida.mapa.grupo.remove(k.m); descartar(k.m); } cenaC.remove(fagulhas.obj); descartar(fagulhas.obj); corrida = cenaC = null; pausado = false; $('caixa').hidden = true; medir();
}
function comecar(chave, carroId = teste || S.carro) {
  encerrar(); const p = fase(chave), id = escolhida = p.chave, c = CARROS.find(q => q.id === carroId), novoMapa = mapaPronto?.id !== id; if (novoMapa) $('aviso').innerHTML = `<span><small>${p.nome}, nível ${p.n + 1}</small><br>${p.titulo}</span>`;
  if (teste) { S.testes.push(teste); guardar(); teste = null; }
  const vez = ++pedido; Som.tema(p.id); montar();
  async function montar() {
    if (novoMapa) {
      const lista = ['asfalto', 'concreto', 'casca', ...FOTOS_DE[p.id]]; let ceuF; await new Promise(ok => setTimeout(ok, 30));
      try { [ceuF] = await Promise.all([Graficos.imagem(`img/ceu/${p.id}.jpg`), Graficos.fotos(lista)]); } catch { if (vez !== pedido) return; Som.tema(null); $('aviso').textContent = ''; irPara('pistas'); return aviso('Não deu para carregar a pista. Confira a internet e tente de novo.'); }
      if (vez !== pedido) return;
      soltarMapa(); Graficos.aliviar(lista); const cena = new THREE.Scene(), mapa = criarMapa(p, ceuF); cena.fog = new THREE.Fog(corHorizonte(p.id), ...p.neblina); const ceu = Graficos.assarCeu(mapa.matCeu); cena.environment = ceu.luz; cena.add(mapa.grupo, ceu.cupula); mapaPronto = { id, cena, mapa, ceu }; aplicarNivel(Graficos.nivel);
    }
    cenaC = mapaPronto.cena; corrida = new Corrida(p, c, { ...visual(c), piloto: vestido() }, nivel(c), mapaPronto.mapa); corrida.nivelAntes = nivelDe(S.xp); corrida.treino = treinavel(p.chave);
    fagulhas = criarFagulhas(); cenaC.add(fagulhas.obj); miniBase = desenharMini(); cont = 4; sacode = 0; rumoCam = corrida.eu.o.rumo; altC = 0; camF.set(0, 0, 0); acum = 0; soltar(); $('bonus').textContent = ''; $('grito').classList.remove('on');
    body.dataset.tela = 'corrida'; pausado = true; medir(); filmar(1); Graficos.corte(); if (novoMapa) { try { await Promise.race([R.compileAsync(cenaC, cam), new Promise(ok => setTimeout(ok, 12000))]); } catch {} if (vez !== pedido || !corrida) return; renderCorrida(.016); Graficos.corte(); } $('aviso').textContent = ''; pausado = document.hidden; if (pausado) menuPausa(); ultimo = performance.now(); tempos.length = 0;
  }
}
// Partículas em um só desenho: fagulhas somam luz, fumaça e poeira cobrem o fundo
function criarFagulhas() {
  const n = 700, p = new Float32Array(n * 3).fill(-999), c = new Float32Array(n * 4), t = new Float32Array(n), v = Array.from({ length: n }, () => ({ t: 0 })), g = new THREE.BufferGeometry(), k = new THREE.Color(); let i = 0;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('cor', new THREE.BufferAttribute(c, 4)); g.setAttribute('tam', new THREE.BufferAttribute(t, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { map: { value: texBrilho() }, alt: { value: 600 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 cor;attribute float tam;varying vec4 c;uniform float alt;void main(){c=cor;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(tam*alt/max(-q.z,.5),alt*.5);c*=smoothstep(.6,2.5,-q.z);}',
    fragmentShader: 'varying vec4 c;uniform sampler2D map;void main(){gl_FragColor=c*texture2D(map,gl_PointCoord).a;}' });
  const obj = new THREE.Points(g, m); obj.frustumCulled = false; obj.renderOrder = 5;
  const por = (x, y, z, o) => { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; v[i] = o; i = (i + 1) % n; };
  return { obj, m,
    soltar(x, y, z, cor, f, vx = 0, vz = 0) { k.set(cor); por(x, y, z, { x: vx + (Math.random() - .5) * f, y: Math.random() * f * .7, z: vz + (Math.random() - .5) * f, t: 1, vida: 1.9, g: 14, r: k.r * 3.5, gr: k.g * 3.5, b: k.b * 3.5, a: 0, t0: .16, t1: .05 }); },
    fumaca(x, y, z, cor, op, t0, t1, vx, vz) { k.set(cor); por(x, y, z, { x: vx + (Math.random() - .5) * 1.6, y: .5 + Math.random() * 1.1, z: vz + (Math.random() - .5) * 1.6, t: 1, vida: 1.1 + Math.random() * .5, g: 0, r: k.r, gr: k.g, b: k.b, a: op, t0, t1 }); },
    confete(x, y, z, cor) { k.set(cor); por(x, y, z, { x: (Math.random() - .5) * 9, y: 5 + Math.random() * 6, z: (Math.random() - .5) * 9, t: 1, vida: .4, g: 6, r: k.r, gr: k.g, b: k.b, a: 1, t0: .2, t1: .2 }); },
    passo(dt) { v.forEach((o, j) => { if (o.t <= 0) { if (t[j]) { t[j] = 0; c.fill(0, j * 4, j * 4 + 4); } return; } o.t -= dt * o.vida; o.y -= o.g * dt; const q = Math.exp(-dt * (o.a && o.a < 1 ? 1.6 : .2)); o.x *= q; o.z *= q; p[j * 3] += o.x * dt; p[j * 3 + 1] += o.y * dt; p[j * 3 + 2] += o.z * dt; const a = Math.max(0, o.t), e = o.a ? o.a * Math.min(1, a * 1.8) : a; c[j * 4] = o.r * e; c[j * 4 + 1] = o.gr * e; c[j * 4 + 2] = o.b * e; c[j * 4 + 3] = o.a ? e : 0; t[j] = lerp(o.t1, o.t0, a); }); for (const x of ['position', 'cor', 'tam']) g.attributes[x].needsUpdate = true; } };
}
const POEIRA = { praia: ['#d8cbb0', .1], canion: ['#c98a5c', .22], doce: ['#ffd3e4', .12], gelo: ['#eef6fb', .3], apocalipse: ['#6d5a4c', .22], neon: ['#8d8fd0', .16], trem: ['#d9a870', .24], floresta: ['#a89468', .16], vulcao: ['#4a403c', .24], carnaval: ['#c9bfae', .08], orbital: ['#9fb8ff', .05], geleira: ['#f4faff', .3], submerso: ['#cfe8e4', .16], fabrica: ['#ffffff', .04], ilhas: ['#b8c4d8', .16] };
function soltarRastro(dt) { // poeira, neve ou respingo atrás de todos os carros; fumaça de pneu ao derrapar
  const [cor, op] = POEIRA[corrida.pista.id];
  for (const k of corrida.cars) { if (Math.abs(mod(k.p - corrida.eu.p + corrida.L / 2, corrida.L) - corrida.L / 2) > 70 || k.vel < 14 || k.noAr && !k.usando) continue; const o = k.o, y0 = k.m.position.y, sx = Math.sin(o.rumo), sz = Math.cos(o.rumo), der = Math.abs(k.desliza) > .165 && k.vel > 34;
    for (const l of [-1, 1]) { const x = o.x - sx * k.c.L * .38 + o.rx * l * k.c.W * .42, z = o.z - sz * k.c.L * .38 + o.rz * l * k.c.W * .42; if (Math.random() < dt * k.vel * .32) fagulhas.fumaca(x, y0 + .14, z, cor, op, .5, 2.4, sx * k.vel * .35, sz * k.vel * .35); if (der && Math.random() < dt * 45) fagulhas.fumaca(x, y0 + .18, z, '#d9dcdf', .3, .5, 2.8, sx * k.vel * .4, sz * k.vel * .4); if (k.usando && Math.random() < dt * 40) fagulhas.soltar(o.x - sx * k.c.L * .55 + o.rx * l * .4, y0 + .33, o.z - sz * k.c.L * .55 + o.rz * l * .4, k.v.chama || '#4fd8ff', 3, sx * k.vel * .6, sz * k.vel * .6); } }
}
const espelho = { ponto: new THREE.Vector3(), normal: new THREE.Vector3(0, 1, 0) }, espG = { ponto: new THREE.Vector3(0, .16, 0), normal: new THREE.Vector3(0, 1, 0) };
// Câmera abaixo da maré: neblina azul-esverdeada perto e cores frias
const corAgua = new THREE.Color('#0f6f7c');
function submerso(mec, cor) {
  const f = cenaC.fog; if (!mec?.mares) return cor; f.seco ||= { c: f.color.clone(), n: f.near, f: f.far }; const dentro = cam.position.y < mec.mare; f.color.copy(dentro ? corAgua : f.seco.c); f.near = dentro ? 4 : f.seco.n; f.far = dentro ? 150 : f.seco.f;
  return dentro ? { ...cor, exp: cor.exp * 1.05, sombra: '#a8e8f0', luz: '#c8fff2', sat: 1 } : cor;
}
function renderCorrida(dt) {
  const k = corrida.eu, o = k.o, m = corrida.mapa, v = corrida.pista.visual, abre = corrida.tempo < 2.3, q = Graficos.config, foco = abre ? m.moca.g.position : k.m.position;
  Graficos.u.tempo.value = corrida.tempo; const a = abre ? 0 : 24; m.seguir(foco.x + Math.sin(o.rumo) * a, foco.y, foco.z + Math.cos(o.rumo) * a, q.sombra); m.campo.atualizar(foco.x + Math.sin(o.rumo) * a, foco.z + Math.cos(o.rumo) * a);
  for (const x of corrida.cars) { const perto = x === k || x.m.position.distanceToSquared(cam.position) < (Graficos.nivel > 1 ? 2500 : 700); for (const y of x.m.userData.miudos) y.visible = perto; }
  espelho.ponto.set(o.x, o.y + .015, o.z); espelho.normal.set(-Math.sin(o.rumo) * Math.sin(o.rampa), Math.cos(o.rampa), -Math.cos(o.rumo) * Math.sin(o.rampa)); if (o.uy !== undefined) { espelho.normal.set(o.ux, o.uy, o.uz); espelho.ponto.set(o.x, o.y, o.z).addScaledVector(espelho.normal, .015); } fagulhas.m.uniforms.alt.value = Graficos.altura / 2 / Math.tan(cam.fov * Math.PI / 360);
  Graficos.desenhar(cenaC, cam, { espelho, sol: { dir: m.dirSol, cor: corrida.pista.sol[0], forca: v.raios }, cor: submerso(m.mec, v.cor), carros: corrida.cars, dt, borrao: calmo || abre ? 0 : .62 });
}
const mc = $('mini').getContext('2d'), mp = (x, z) => [110 + x * escM, 110 + z * escM]; let escM = .31;
function desenharMini() {
  const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'); x.lineJoin = 'round'; escM = 98 / Math.max(...corrida.t.P.map(q => Math.max(Math.abs(q.x), Math.abs(q.z))));
  for (const [w, s] of [[15, 'rgba(13,27,34,.75)'], [7, '#ffffff']]) { x.lineWidth = w; x.strokeStyle = s; x.beginPath(); corrida.t.P.forEach(q => x.lineTo(...mp(q.x, q.z))); x.closePath(); x.stroke(); const r = corrida.t.rota; if (r) { x.beginPath(); for (let s = r.s0; s <= r.s1; s += 6) { const q = corrida.t.em(s, 0, {}, 1); x.lineTo(...mp(q.x, q.z)); } x.lineWidth = w * .7; x.stroke(); } }
  return c;
}
const alvoC = new THREE.Vector3(), camF = new THREE.Vector3(), camU = new THREE.Vector3(0, 1, 0), camD = new THREE.Vector3(); let altC = 0;
function filmar(dt) {
  cam.up.set(0, 1, 0);
  if (corrida.tempo < 2.3) { // abertura: quem dá a largada em primeiro plano
    const m = corrida.mapa.moca.g, a = m.rotation.y + .25 - corrida.tempo * (calmo ? 0 : .16), abre = calmo ? 1 : smooth(.55, 2, corrida.tempo), d = lerp(1.5, 3.9, abre); cam.fov = 42; cam.updateProjectionMatrix();
    cam.position.set(m.position.x + Math.sin(a) * d, m.position.y + lerp(1.58, 1.3, abre), m.position.z + Math.cos(a) * d); cam.lookAt(m.position.x, m.position.y + lerp(1.53, 1.36, abre), m.position.z); return;
  }
  const k = corrida.eu, o = k.o, giro = o.rumo - k.psi * .75; let df = giro - rumoCam; df = Math.atan2(Math.sin(df), Math.cos(df)); rumoCam += df * (1 - Math.exp(-7 * dt));
  const fim = corrida.eu.fim, rot = fim && !calmo ? rumoCam + Math.min(2.5, corrida.tempo - corrida.larga - fim) * 1.05 : rumoCam, dist = 6.3 + (k.usando ? .7 : 0), sx = Math.sin(rot), sz = Math.cos(rot), tr = sacode * (calmo ? 0 : 1);
  altC += ((k.h || 0) - altC) * (1 - Math.exp(-(k.noAr ? 9 : 14) * dt)); const baixo = tamanho()[1] < 520 ? -1.15 : -.35, y0 = o.y + altC;
  if (corrida.t.d3) { // pista que dá voltas no ar: a câmera segue o chão do carro, mesmo de cabeça para baixo
    const a = k.psi * .75, q = 1 - Math.exp(-9 * dt); camD.set(o.tx * Math.cos(a) + o.rx * Math.sin(a), o.ty * Math.cos(a) + o.ry * Math.sin(a), o.tz * Math.cos(a) + o.rz * Math.sin(a)); if (dt >= 1 || camF.lengthSq() < .5 || corrida.tempo < 2.5) { camF.copy(camD); camU.set(o.ux, o.uy, o.uz); }
    camF.lerp(camD, q).normalize(); camU.lerp(camD.set(o.ux, o.uy, o.uz), q).normalize(); const giraF = fim && !calmo ? Math.min(2.5, corrida.tempo - corrida.larga - fim) * 1.05 : 0; camD.copy(camF); if (giraF) camD.applyAxisAngle(camU, giraF);
    alvoC.set(o.x + o.ux * altC, o.y + o.uy * altC, o.z + o.uz * altC); cam.position.copy(alvoC).addScaledVector(camD, -dist).addScaledVector(camU, 2.6 + (Math.random() - .5) * tr); cam.position.x += o.rx * -k.d * .06; cam.position.y += o.ry * -k.d * .06; cam.position.z += o.rz * -k.d * .06;
    alvoC.addScaledVector(camD, fim ? 0 : 7).addScaledVector(camU, fim ? .7 : baixo); cam.up.copy(camU); cam.lookAt(alvoC); const g = 60 + (calmo ? 0 : k.vel * .13 + (k.usando ? 9 : 0)); cam.fov = lerp(cam.fov, g, 1 - Math.exp(-4 * dt)); cam.updateProjectionMatrix(); return;
  }
  const lat = o.rx * -k.d * .06, laz = o.rz * -k.d * .06;
  cam.position.set(o.x - sx * dist + lat + (Math.random() - .5) * tr, y0 + 2.6 - Math.sin(o.rampa) * dist * (fim ? 0 : 1) + (Math.random() - .5) * tr, o.z - sz * dist + laz);
  alvoC.set(o.x + sx * 7, y0 + baixo + Math.sin(o.rampa) * 7 * (fim ? 0 : 1), o.z + sz * 7); if (fim) alvoC.set(o.x, y0 + .7, o.z); cam.lookAt(alvoC);
  const f = 60 + (calmo ? 0 : k.vel * .13 + (k.usando ? 9 : 0)); cam.fov = lerp(cam.fov, f, 1 - Math.exp(-4 * dt)); cam.updateProjectionMatrix();
}
const faisca = (k, cor, n) => { const o = k.o, q = k.m.position; for (let i = 0; i < n; i++) fagulhas.soltar(q.x + (Math.random() - .5) * 1.6, q.y + .5, q.z + (Math.random() - .5) * 1.6, cor, 8, Math.sin(o.rumo) * k.vel * .6, Math.cos(o.rumo) * k.vel * .6); };
function eventos() {
  for (const [t, a, b, c] of corrida.eventos.splice(0)) {
    const eu = corrida.eu;
    if (t === 'largada') { gritar('Já!', .9); Som.bipe(1040, .5, 'square', .25); }
    else if (t === 'nitro') { Som.nitro(); if (a.vale > 1) { mostrar('Nitro duplo'); sacode = Math.max(sacode, .18); } for (let i = 0; i < 14 * a.vale; i++) fagulhas.soltar(eu.o.x, eu.o.y + 1, eu.o.z, a.vale > 1 ? '#ff9a2e' : '#36cfff', 9, Math.sin(eu.o.rumo) * eu.vel * .8, Math.cos(eu.o.rumo) * eu.vel * .8); }
    else if (t === 'bonus') { if (a === 'moeda') Som.bipe(900 + Math.floor(eu.combo * 10) * 22, .08, 'square', .1); else { Som.moeda(); mostrar(`${a === 'fino' ? 'De raspão' : a === 'salto' ? 'Salto' : 'Derrapagem'} +${b}`); } $('bonus').classList.remove('pula'); void $('bonus').offsetWidth; $('bonus').classList.add('pula'); }
    else if (t === 'volta') gritar(a === corrida.pista.voltas ? 'Última volta' : `Volta ${a}`, 1.4);
    else if (t === 'muro') { const o = a.o; for (let i = 0; i < 8; i++) fagulhas.soltar(o.x + o.rx * b, o.y + .5, o.z + o.rz * b, '#ffb340', 7, Math.sin(o.rumo) * a.vel * .7, Math.cos(o.rumo) * a.vel * .7); if (a === eu) { Som.batida(c * 2.5); sacode = Math.max(sacode, Math.min(.5, c)); } }
    else if (t === 'aviso') { mostrar(a, 3); Som.bipe(330, .3, 'triangle', .2); }
    else if (t === 'zona') { const s = { leve: 'Gravidade baixa', pesada: 'Gravidade alta', corrente: 'Correnteza' }[a]; if (s) mostrar(s); if (a === 'turbo' || a === 'corrente') Som.nitro(); else if (a === 'lava') { Som.batida(.6); sacode = Math.max(sacode, .2); faisca(eu, '#ff7a1e', 16); } }
    else if (t === 'raio') { const d = Math.abs(mod(a.s0 - eu.p + corrida.L / 2, corrida.L) - corrida.L / 2); if (d < 220) { Som.batida(1.6 * (1 - d / 260)); sacode = Math.max(sacode, .3 * (1 - d / 220)); } }
    else if (t === 'pouso') { if (a === eu) { Som.batida(Math.min(1.4, b / 14)); sacode = Math.max(sacode, Math.min(.4, b / 40)); faisca(eu, '#ffd9a0', 8); } }
    else if (t === 'agua') { faisca(a, '#bfefff', 26); if (a === eu) { Som.batida(1); sacode = Math.max(sacode, .35); mostrar('O gelo quebrou'); } }
    else if (t === 'bloco') { faisca(a, CORES[Math.random() * 11 | 0], 22); if (a === eu) { Som.batida(1.1); sacode = Math.max(sacode, .3); } }
    else if (t === 'choque') { faisca(a, '#ffd23f', 14); if (a === eu) { Som.batida(Math.min(1.6, c / 14)); sacode = Math.max(sacode, Math.min(.45, c / 40)); } }
    else if (t === 'prensa') { faisca(a, '#ffffff', 16); if (a === eu) { Som.batida(1.6); sacode = Math.max(sacode, .5); mostrar('Prensado!'); } }
    else if (t === 'toque') { Som.batida(c / 14); sacode = Math.max(sacode, Math.min(.35, c / 40)); }
    else if (t === 'fim') chegar();
  }
}
function chegar() {
  const l = corrida.lugar(), p = corrida.pista, eu = corrida.eu, premio = Math.round(p.premio * PREMIOS[l - 1] / 10) * 10, rec = !S.recorde[p.chave] || eu.fim < S.recorde[p.chave], dessa = corrida, q = eu.conta;
  if (corrida.treino) { gritar(`${l}º lugar`, 1.6); Som.vitoria(); soltar(); setTimeout(() => { if (corrida !== dessa) return; Som.parar(); caixa('Fim do treino', `<p>Você chegou em ${l}º lugar, com ${tempoTxt(eu.fim)}.</p><p>O treino não vale prêmio. Para correr valendo, siga a trilha até ${p.nome}.</p>`, [['Treinar de novo', () => comecar(p.chave, eu.c.id)], ['Trilha', () => { encerrar(); irPara('pistas'); }]], 'larga'); }, 1700); return; }
  if (rec) S.recorde[p.chave] = eu.fim;
  // A trilha só anda com um carro da pessoa; teste grátis não conta
  const seu = temCarro(eu.c), passou = seu && l <= PODIO, antes = S.trilha[p.chave] || 0, prox = TODAS[TODAS.indexOf(p.chave) + 1], abriuNivel = passou && !antes, ultimo8 = p.n === NIVEIS - 1, mundo = abriuNivel && ultimo8 ? p.premio * 2 : 0; if (passou) S.trilha[p.chave] = Math.max(antes, 4 - l);
  reporMissoes(); const soma = { ...q, podio: l <= 3 ? 1 : 0, vitoria: l === 1 ? 1 : 0, limpa: q.batida ? 0 : 1 }; let extra = 0; const feitas = [];
  for (const m of S.missoes) { m.n = Math.min(MISSOES[m.t][1], m.n + soma[m.t]); if (m.n >= MISSOES[m.t][1]) { feitas.push(m); extra += MISSOES[m.t][2]; } }
  S.missoes = S.missoes.filter(m => !feitas.includes(m)); reporMissoes();
  S.xp += [120, 90, 70, 50, 40, 30][l - 1]; const nv = nivelDe(S.xp), subiu = nv > corrida.nivelAntes ? nv * 300 : 0, total = premio + eu.bonus + extra + subiu + mundo; S.grana += total; guardar();
  if (l <= 3) for (let i = 0; i < 120; i++) fagulhas.confete(eu.o.x + (Math.random() - .5) * 5, eu.o.y + 1, eu.o.z + (Math.random() - .5) * 5, CORES[i % 11]);
  gritar(l === 1 ? 'Vitória!' : `${l}º lugar`, 1.6); l <= 3 ? Som.vitoria() : Som.bipe(300, .5, 'triangle', .3); soltar();
  setTimeout(() => {
    if (corrida !== dessa) return; Som.parar();
    const linhas = [['Chegada', premio], ['Moedas e manobras', eu.bonus], [`${p.nome} completo`, mundo], ...feitas.map(m => ['Missão: ' + missaoTxt(m), MISSOES[m.t][2]]), ...(subiu ? [[`Subiu para o nível ${nv}`, subiu]] : [])].filter(x => x[1]), meta = CARROS.filter(c => !c.real && !temCarro(c)).sort((a, b) => a.preco - b.preco)[0];
    const pf = prox && fase(prox), segue = prox && aberto(prox), novidade = !seu ? 'Corrida de teste: não conta para a trilha' : abriuNivel ? pf ? ultimo8 ? `Novo mundo liberado: ${pf.nome}` : `Nível ${pf.n + 1} liberado: ${pf.titulo}` : 'Você completou a trilha inteira!' : !passou && !antes ? 'Chegue entre os 3 primeiros para avançar' : '', trilha = ['Trilha', () => { encerrar(); escolhida = null; irPara('pistas'); }], repetir = [passou || antes ? 'Repetir' : 'Tentar de novo', () => comecar(p.chave, seu ? eu.c.id : S.carro)];
    caixa(l === 1 ? 'Você venceu!' : `${l}º lugar`, `<div class="total"><span>Você ganhou</span><b id="conta">${dinheiro(total)}</b><p>Tempo ${tempoTxt(eu.fim)}${rec ? ', seu novo recorde' : ''}</p>${seu && l <= 3 ? `<u class="est">${Trilha.estrelas(4 - l, 3)}</u>` : ''}</div><ul class="soma">${linhas.map(x => `<li><span>${x[0]}</span><b>${dinheiro(x[1])}</b></li>`).join('')}</ul>${novidade ? `<p class="novo">${novidade}</p>` : ''}${meta ? `<div class="meta"><span>${S.grana >= meta.preco ? `Já dá para comprar: ${meta.nome}` : `Faltam ${dinheiro(meta.preco - S.grana)} para ${meta.nome}`}</span><i class="trilha"><i style="width:${Math.min(100, S.grana / meta.preco * 100)}%"></i></i></div>` : ''}`,
      [...(segue && seu ? [[ultimo8 ? 'Próximo mundo' : 'Próximo nível', () => comecar(prox, S.carro)]] : []), repetir, trilha, ...(segue && seu ? [] : [['Garagem', () => { encerrar(); irPara('garagem'); }]])], 'larga');
    if (!calmo) { const t0 = performance.now(), sobe = () => { const e = $('conta'); if (!e) return; const x = Math.min(1, (performance.now() - t0) / 900); e.textContent = dinheiro(total * (1 - (1 - x) ** 3)); if (x < 1) requestAnimationFrame(sobe); }; sobe(); }
  }, 1700);
}
// Conta-giros: 0 a 9 mil rpm, de baixo à esquerda até a direita
const angR = r => (118 + r * 26.5) * Math.PI / 180, noArco = (r, raio) => `${(88 + Math.cos(angR(r)) * raio).toFixed(1)} ${(84 + Math.sin(angR(r)) * raio).toFixed(1)}`;
$('trilho').setAttribute('d', `M${noArco(0, 74)}A74 74 0 1 1 ${noArco(9, 74)}`); $('vermelho').setAttribute('d', `M${noArco(7.8, 71)}A71 71 0 0 1 ${noArco(9, 71)}`);
$('riscos').innerHTML = Array.from({ length: 19 }, (_, i) => { const r = i / 2, a = noArco(r, i % 2 ? 70 : 67).split(' '), b = noArco(r, 74).split(' '), t = noArco(r, 57).split(' '); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>` + (i % 2 || i === 18 ? '' : `<text x="${t[0]}" y="${+t[1] + 4}">${r}</text>`); }).join('');
const MARCHAS = [.2, .35, .51, .68, .85, 1.16]; let giros = 1;
function cambio(k, dt) { // marcha e rotação a partir da velocidade
  const x = k.vel / k.max; let m = MARCHAS.findIndex(t => x < t * .97); if (m < 0) m = 5;
  const alvo = corrida.estado === 'contagem' ? (k.gas ? 6.5 + Math.random() * .8 : 1) : clamp(x / MARCHAS[m] * 8.1, 1, 8.8); giros = lerp(giros, alvo, 1 - Math.exp(-14 * dt)); return m;
}
let marcha = 0; const btN = document.querySelector('.nitro'), hudAnt = {}, por = (id, t, html) => { if (hudAnt[id] !== t) { hudAnt[id] = t; html ? $(id).innerHTML = t : $(id).textContent = t; } };
function hud(dt) {
  const k = corrida.eu, mult = 1 + Math.floor(k.combo); por('bonus', k.bonus ? dinheiro(k.bonus) + (mult > 1 ? `<b>x${mult}</b>` : '') : '', 1); $('hud').classList.toggle('abre', corrida.tempo < 2.3); const v = Math.round(k.vel * 3.6);
  por('kmh', String(v)); por('marcha', String(marcha + 1)); $('ponteiro').style.transform = `rotate(${208 + giros * 26.5}deg)`; const n = Math.round(k.nitro); if (hudAnt.n !== n) btN.style.setProperty('--n', (hudAnt.n = n) + '%');
  por('lugar', `${corrida.lugar()}º<small>/6</small>`, 1); por('voltas', `Volta ${Math.min(k.volta, corrida.pista.voltas)}/${corrida.pista.voltas}`); por('relogio', tempoTxt(k.fim || Math.max(0, corrida.tempo - corrida.larga))); $('veloz').style.opacity = k.usando ? 1 : 0; for (const x of [$('veloz'), btN]) x.classList.toggle('forte', !!k.forte);
  mc.clearRect(0, 0, 220, 220); mc.drawImage(miniBase, 0, 0); for (const q of corrida.cars) { mc.beginPath(); mc.arc(...mp(q.o.x, q.o.z), q === k ? 11 : 7, 0, 7); mc.fillStyle = q === k ? '#dd2e1f' : '#0d1b22'; mc.fill(); mc.lineWidth = 3; mc.strokeStyle = '#fff'; mc.stroke(); }
}

// ---------- Controles ----------
const T = {}, B = {}, TECLAS = { ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'freio', KeyS: 'freio', Space: 'nitro', ShiftLeft: 'nitro', ShiftRight: 'nitro' };
const soltar = () => { for (const k in T) T[k] = false; for (const k in B) B[k] = 0; document.querySelectorAll('.controles .on').forEach(b => b.classList.remove('on')); };
addEventListener('keydown', e => {
  if (body.dataset.tela !== 'corrida') { if (body.dataset.tela === 'garagem' && $('caixa').hidden) { if (e.code === 'ArrowLeft') trocar(-1); if (e.code === 'ArrowRight') trocar(1); } return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) pausado ? $('cb').firstChild.click() : pausar(); return; }
  if (!$('caixa').hidden) return; const c = TECLAS[e.code]; if (c) { T[c] = true; e.preventDefault(); }
});
addEventListener('keyup', e => { const c = TECLAS[e.code]; if (c) T[c] = false; }); addEventListener('blur', soltar);
document.querySelectorAll('[data-c]').forEach(b => {
  const c = b.dataset.c, off = e => { if (b.dedo !== e.pointerId) return; b.dedo = null; B[c] = 0; b.classList.remove('on'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.dedo = e.pointerId; try { b.setPointerCapture(e.pointerId); } catch {} B[c] = 1; b.classList.add('on'); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, off);
}); addEventListener('contextmenu', e => e.preventDefault());
const comando = () => { const g = k => T[k] || B[k]; return { giro: (g('dir') ? 1 : 0) - (g('esq') ? 1 : 0), gas: !g('freio') && (S.auto || g('gas')), freio: !!g('freio'), nitro: !!g('nitro') }; };

// ---------- Laço ----------
// O jogo é sempre deitado: no celular em pé a tela inteira gira; numa janela alta, vira uma faixa
const J = $('jogo'), tamanho = () => [J.offsetWidth, J.offsetHeight]; let girada = false;
// Aberto pela tela de início, o iPhone às vezes informa uma janela mais baixa que a tela (desconta a barra de status que não existe) e sobra uma faixa vazia: vale a medida do aparelho
function janela() {
  let w = innerWidth, h = innerHeight; if (navigator.standalone !== true) return [w, h];
  const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), [W, H] = w > h ? [b, a] : [a, b];
  if (Math.abs(W - w) < 3 && H > h && H - h < 110) h = H; return [w, h];
}
let medida = '';
const reorientar = () => { if (janela().join() !== medida) orientar(); }, conferirTela = () => { for (const t of [0, 150, 500, 1200]) setTimeout(reorientar, t); };
function orientar() {
  if (document.activeElement?.tagName === 'INPUT') return; // o teclado do celular muda a altura da janela
  const [w, h] = janela(), alto = h > w; medida = w + ',' + h; for (const e of [document.documentElement, body]) e.style.height = h > innerHeight ? h + 'px' : ''; girada = alto && matchMedia('(pointer:coarse)').matches; J.classList.toggle('girado', girada);
  J.style.width = (girada ? h : w) + 'px'; J.style.height = (girada ? w : alto ? Math.round(Math.max(w * .6, 330)) : h) + 'px'; J.style.top = (alto && !girada ? Math.max(0, (h - J.offsetHeight) / 2) : 0) + 'px'; J.style.left = (girada ? w : 0) + 'px'; medir();
}
const noPalco = () => ['garagem', 'oficina', 'piloto'].includes(body.dataset.tela);
const esquerda = e => { let x = 0; for (; e && e !== J; e = e.offsetParent) x += e.offsetLeft; return x; };
function medir() {
  if (!R || !cam) return; const [w, h] = tamanho(); if (!w || !h) return; R.setPixelRatio(dprMax); R.setSize(w, h, false); cam.aspect = w / h; cam.clearViewOffset();
  if (body.dataset.tela === 'piloto') { const x0 = $('menu').offsetWidth, x1 = $('armario').offsetLeft + $('piloto').offsetLeft; cam.setViewOffset(w, h, w / 2 - (x0 + x1) / 2, 0, w, h); garagem.fog.near = 16; garagem.fog.far = 34; } // piloto entre o menu e o guarda-roupa
  else if (noPalco()) { // centraliza o carro na área livre: entre as setas na garagem, à direita do menu na oficina
    const of = body.dataset.tela === 'oficina', e = $('menu').offsetWidth, s1 = $('ant'), s2 = $('prox'), setas = !of && s1.offsetWidth && s2.offsetWidth, x0 = of ? e : setas ? esquerda(s1) : e + document.querySelector('.ficha').offsetWidth, x1 = setas ? esquerda(s2) + s2.offsetWidth : w, y1 = of ? $('gaveta').offsetTop : h - $('acao').offsetHeight * .6, fw = (x1 - x0) * (of ? 1 : 1.2), tg = 2 * Math.tan(16 * Math.PI / 180);
    cam.setViewOffset(w, h, w / 2 - (x0 + x1) / 2, h / 2 - y1 / 2 - (of ? h * .035 : 0), w, h); palco.userData.dist = Math.max(5.4 * h / fw, (of ? 2.15 : 2.6) * h / y1) / tg + 2; garagem.fog.near = palco.userData.dist + 5; garagem.fog.far = palco.userData.dist + 24;
  }
  cam.updateProjectionMatrix();
}
let abriu = false, ultimo = 0, girado = -.65;
// Ajuste ao aparelho: tenta um passo mais leve e só o mantém se a corrida ficar mesmo mais lisa.
// Se nada melhora, o limite é do próprio aparelho (pouca energia trava em 30 quadros) e a imagem volta a ficar nítida.
const passoLeve = () => Graficos.nivel > 0 ? { n: Graficos.nivel - 1, c: 1 } : Graficos.corteRes > .81 ? { n: 0, c: Graficos.corteRes - .1 } : null, porPasso = p => { Graficos.corteRes = p.c; aplicarNivel(p.n); Graficos.corte(); };
let tempos = [], prova = null, limite = 0;
function regular(dt) {
  if (S.graf !== 'auto' || corrida.tempo < 2.6 || corrida.eu.fim) { tempos.length = 0; return; }
  tempos.push(dt); if (tempos.length < (prova ? 50 : 70)) return; const l = tempos.slice(12).sort((a, b) => a - b), m = l[l.length >> 1]; tempos = [];
  if (prova) { const p = prova; prova = null; if (m > p.m * .93) { limite = m; porPasso(p.volta); } else { S.passo = { n: Graficos.nivel, c: Graficos.corteRes }; guardar(); } return; }
  if (m < .0215 || limite && m < limite * 1.25) return; const x = passoLeve(); if (x) { prova = { m, volta: { n: Graficos.nivel, c: Graficos.corteRes } }; porPasso(x); }
}
function quadro(q) {
  requestAnimationFrame(quadro); const bruto = (q - ultimo) / 1000, dt = clamp(bruto, 0, .05); ultimo = q; if (document.hidden) return;
  if (corrida) {
    if (pausado) return;
    if (bruto < 1) regular(bruto);
    acum = Math.min(acum + dt, .1); const cmd = comando(); while (acum >= 1 / 120) { corrida.passo(1 / 120, cmd); acum -= 1 / 120; }
    const n = Math.ceil(corrida.larga - corrida.tempo); if (corrida.estado === 'contagem' && n < cont && n > 0 && n < 4) { cont = n; gritar(String(n), .8); Som.bipe(520, .18); }
    if (gritoT > 0 && (gritoT -= dt) <= 0) $('grito').classList.remove('on');
    eventos(); if (!corrida) return; const k = corrida.eu, der = Math.abs(k.desliza) > .19 && k.vel > 40;
    soltarRastro(dt);
    marcha = cambio(k, dt); Som.motor(giros, marcha, k.vel * 3.6, k.gas, k.usando, der); sacode = Math.max(k.usando ? .035 : 0, sacode - dt * 1.2); fagulhas.passo(dt); filmar(dt); corrida.mapa.moca.animar(corrida.tempo, corrida.tempo - corrida.larga); corrida.mapa.animar(corrida.tempo, dt, cam.position); hud(dt); if (abriu !== corrida.tempo < 2.3) { abriu = corrida.tempo < 2.3; Graficos.corte(); } renderCorrida(dt);
  } else if (body.dataset.tela === 'piloto' && pilotoG) {
    const perto = PERTO.includes(grupoP), larguraP = ($('armario').offsetLeft || 300) / (tamanho()[1] || 400), tg = 2 * Math.tan(16 * Math.PI / 180), alto = perto ? .82 : Math.max(2.25, 1.25 / larguraP), a = calmo ? 1 : 1 - Math.exp(-dt * 7); camP.d = lerp(camP.d, alto / tg, a); camP.y = lerp(camP.y, perto ? 1.75 : 1.12, a);
    pilotoG.g.rotation.y = giroP; pilotoG.animar(calmo ? 0 : q / 1000); cam.fov = 32; cam.up.set(0, 1, 0); cam.position.set(0, camP.y + camP.d * .05, camP.d); cam.lookAt(0, camP.y, 0); cam.updateProjectionMatrix(); Graficos.desenhar(garagem, cam, { espelho: espG, raioAO: .25, cor: { exp: .84, con: 1.1, sat: 1.12, brilho: .1, lim: 1.6 } });
  } else if (noPalco() && palco) {
    pilotoG?.animar(calmo ? 0 : q / 1000); if (pilotoG) pilotoG.g.rotation.y = -.3;
    if (!calmo && !arrasta) girado += dt * .22; palco.rotation.y = girado; cam.fov = 32; const d = palco.userData.dist || 10; cam.up.set(0, 1, 0); cam.position.set(0, d * .2 + .3, d); cam.lookAt(0, .75, 0); cam.updateProjectionMatrix(); Graficos.desenhar(garagem, cam, { espelho: espG, raioAO: .45, cor: { exp: .84, con: 1.1, sat: 1.12, brilho: .1, lim: 1.6 } });
  }
}
let arrasta = null; const tela = $('tela');
tela.onpointerdown = e => { arrasta = girada ? e.clientY : e.clientX; tela.setPointerCapture(e.pointerId); }; tela.onpointermove = e => { if (arrasta !== null) { const x = girada ? e.clientY : e.clientX; if (body.dataset.tela === 'piloto') giroP += (x - arrasta) * .012; else girado += (x - arrasta) * .01; arrasta = x; } }; tela.onpointerup = tela.onpointercancel = () => { arrasta = null; };

// Com a tela girada o navegador não rola as fileiras de lado sozinho; aqui o dedo as leva, com embalo
let puxa = null, embalo = 0, puxou = 0; const eixoP = (e, de) => de ? -e.clientX : e.clientY; // de = 1: lista que rola para baixo
J.addEventListener('pointerdown', e => { cancelAnimationFrame(embalo); const r = girada && e.pointerType !== 'mouse' && (e.target.closest('#rolo,#oficina .fila,#abas,#pabas,.pecas') || e.target.closest('.folha,#paba,.veu')), de = r && r.matches('.folha,#paba,.veu') ? 1 : 0; puxa = r ? { r, de, id: e.pointerId, y: eixoP(e, de), y0: eixoP(e, de), t: e.timeStamp, v: 0 } : null; });
addEventListener('pointermove', e => {
  if (!puxa || e.pointerId !== puxa.id) return; if (!puxa.vai && Math.abs(eixoP(e, puxa.de) - puxa.y0) < 8) return; puxa.vai = 1;
  const d = puxa.y - eixoP(e, puxa.de), dt = Math.max(1, e.timeStamp - puxa.t); puxa.r[puxa.de ? 'scrollTop' : 'scrollLeft'] += d; puxa.v = lerp(puxa.v, d / dt, .5); puxa.y = eixoP(e, puxa.de); puxa.t = e.timeStamp;
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => {
  if (!puxa || e.pointerId !== puxa.id) return; const { r, vai, de } = puxa, onde = de ? 'scrollTop' : 'scrollLeft'; let v = e.timeStamp - puxa.t > 90 ? 0 : puxa.v, x = r[onde], a = performance.now(); puxa = null; if (!vai) return; puxou = e.timeStamp;
  const solta = q => { const dt = Math.min(40, q - a); a = q; x += v * dt; r[onde] = x; v *= Math.exp(-dt / 320); if (Math.abs(v) > .02) embalo = requestAnimationFrame(solta); }; if (!calmo) embalo = requestAnimationFrame(solta);
});
J.addEventListener('click', e => { if (e.isTrusted && e.timeStamp - puxou < 80) { e.stopPropagation(); e.preventDefault(); } }, true);

function iniciar(ext) {
  carregar(ext); Som.mudo = S.mudo; Som.musica = S.musica !== false; for (const e of ['pointerup', 'keydown']) addEventListener(e, () => Som.ligar(), { once: true }); body.classList.toggle('auto', S.auto); idx = CARROS.findIndex(c => c.id === S.carro);
  if (!window.THREE) { $('aviso').textContent = 'Não foi possível carregar o motor 3D. Verifique a internet e recarregue.'; return; }
  try { R = new THREE.WebGLRenderer({ canvas: tela, antialias: false, powerPreference: 'high-performance' }); } catch { $('aviso').textContent = 'Este navegador está sem WebGL, necessário para o jogo em 3D.'; return; }
  Graficos.iniciar(R); aplicarNivel(nivelInicial()); cam = new THREE.PerspectiveCamera(60, 1, .3, 3200);
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); if (S.graf === 'auto') S.passo = { n: 0, c: .8 }; else S.graf = Math.max(0, S.graf - 1); guardar(); pausado = true; $('aviso').textContent = 'Reabrindo com gráficos mais leves…'; setTimeout(() => location.reload(), 900); });
  montarGaragem(); porCarro(); porPiloto(); reporMissoes(); desenharGaragem(); orientar(); addEventListener('resize', orientar); for (const e of ['resize', 'orientationchange', 'pageshow', 'focus']) addEventListener(e, conferirTela); document.addEventListener('visibilitychange', conferirTela); $('aviso').textContent = ''; requestAnimationFrame(quadro);
  J.addEventListener('focusout', () => setTimeout(orientar, 300)); Conta.carregar().then(() => { if (Conta.ativo) { atualizarDono(); voltaDaCompra(); } });
}
// Botão Voltar do Android: fecha janela, pausa a corrida ou volta uma tela. Devolve false quando não há para onde voltar.
function voltar() {
  if (!$('caixa').hidden) { const b = [...$('cb').children].find(x => /^(Voltar|Agora não|Fechar|Pronto|Entendi|Continuar|Trilha|Garagem)$|Voltar$/.test(x.textContent)); b?.click(); return true; }
  const t = body.dataset.tela; if (t === 'corrida') { pausar(); return true; } if ($('aviso').textContent) return true;
  if (t === 'garagem' && temCarro(atual())) return false; if (t === 'garagem') $('volta2').click(); else if (t === 'vitrine') $('m-garagem').click(); else irPara('garagem'); return true;
}
window.jogo = { get camera() { return cam; }, voltar, pausar, get R() { return R; }, renderCorrida, get S() { return S; }, get corrida() { return corrida; }, comecar, encerrar, irPara, trocar, comando, ver(id, g = -.65) { idx = CARROS.findIndex(c => c.id === id); girado = g; porCarro(); } };
// Guarda o jogo no aparelho para abrir sem internet (site próprio; no aplicativo Android os arquivos já vão dentro)
if (!window.claude && navigator.serviceWorker && location.host !== 'appassets.androidplatform.net') navigator.serviceWorker.register('sw.js').catch(() => {});
const quente = window.claude?.hot; quente?.snapshot?.(() => S); quente?.ready ? quente.ready(iniciar) : iniciar(quente?.data);
}
