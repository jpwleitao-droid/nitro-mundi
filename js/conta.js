// Conta do jogador e compras em reais. Só funciona quando o jogo é servido por server/;
// em qualquer outro lugar `ativo` fica falso e a loja avisa que a venda não está ativa.
const Conta = {
  ativo: false, email: null, carros: [], abertos: 0,
  async pedir(rota, corpo) {
    let r, d; try { r = await fetch('api/' + rota, corpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : {}); d = await r.json(); } catch { throw new Error('Sem conexão com a loja. Tente de novo.'); }
    if (!r.ok) throw new Error(d.erro || 'Algo deu errado. Tente de novo.');
    if (d.ativo === true) Object.assign(this, { ativo: true, email: d.email, carros: d.carros, abertos: d.abertos }); return d;
  },
  async carregar() { if (!/^https?:$/.test(location.protocol)) return; try { await this.pedir('eu'); if (this.abertos) await this.pedir('conferir', {}); } catch {} },
};
