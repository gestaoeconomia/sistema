/**
 * V1.9 — agilidade: várias leituras numa só ida ao servidor, os últimos lançamentos (Início) e o histórico de descrições
 * (o formulário completa enquanto você digita).
 */

/** Várias leituras de uma vez: { urls: ['/api/gastos?mes=…', …] } → { r: [{ s, d }, …] } na mesma ordem. */
rota_('GET', '/api/varios', { semLote: true }, function (c) {
  var urls = Array.isArray(c.body.urls) ? c.body.urls : [];
  if (!urls.length) throw erro_(400, 'Nada para ler.'); if (urls.length > MAX_LOTE_) throw erro_(400, 'No máximo ' + MAX_LOTE_ + ' leituras de uma vez.');
  return { r: urls.map(function (u) { return lerRota_(c.perfil, u); }) };
});

/** Últimos lançamentos (compras no cartão e pix/débito) que você pode ver, do mais novo para o mais antigo. */
rota_('GET', '/api/ultimos', {}, function (c) {
  var ve = c.perfil.email, n = Math.max(1, Math.min(20, parseInt(c.query.n, 10) || 6)), cart = D.mapa('cartoes'), fech = FECH.fechados(), out = [];
  var aberto = function (meses) { return !meses.some(function (m) { return fech.indexOf(m) >= 0; }); };
  D.todos('compras').forEach(function (cp) {
    var car = cart[cp.cartao_id]; if (!car || !R.visivel(car.titular, cp.divisao, ve)) return;
    var meu = car.titular === ve, n2 = Number(cp.parcelas) || 1, mes = String(cp.primeira_fatura || '').slice(0, 7);
    out.push({ tipo: 'CARTAO', id: cp.id, descricao: cp.descricao, categoria: cp.categoria || '', valor: U.reais(U.centavos(cp.valor_total)), data: cp.data_compra,
      onde: R.nomeCartao(car) + (n2 > 1 ? ' · ' + n2 + 'x' : ''), cartao_id: car.id, mes: mes, mes_rotulo: U.rotuloMes(mes), quem: car.titular, quem_nome: P.primeiroNome(P.nomeDe(car.titular)),
      divisao: cp.divisao, divisao_rotulo: R.rotuloDivisao(cp.divisao, car.titular), meu: meu, pode_desfazer: meu && aberto(FECH.mesesCompra(cp)), criado_em: cp.criado_em || '' });
  });
  D.todos('gastos').forEach(function (g) {
    if (!R.visivel(g.pago_por, g.divisao, ve)) return;
    var meu = g.pago_por === ve, mes = R.mesDoGasto(g);
    out.push({ tipo: 'PIX', id: g.id, descricao: g.descricao, categoria: g.categoria || '', valor: U.reais(U.centavos(g.valor)), data: g.data,
      onde: { PIX: 'Pix', DEBITO: 'Débito', DINHEIRO: 'Dinheiro' }[g.forma] || g.forma, mes: mes, mes_rotulo: U.rotuloMes(mes), quem: g.pago_por, quem_nome: P.primeiroNome(P.nomeDe(g.pago_por)),
      divisao: g.divisao, divisao_rotulo: R.rotuloDivisao(g.divisao, g.pago_por), meu: meu, pode_desfazer: meu && aberto([mes]), criado_em: g.criado_em || '',
      forma: g.forma, obs: meu ? (g.obs || '') : '', pago_por: g.pago_por, pago_por_nome: P.nomeDe(g.pago_por) });   // o bastante para editar daqui
  });
  out.sort(function (a, b) { return ORD_TXT_(String(b.criado_em || b.data), String(a.criado_em || a.data)) || ORD_TXT_(String(b.id), String(a.id)); });
  return { itens: out.slice(0, n) };
});

/**
 * Histórico de descrições SUAS (só o que você lançou: nada do outro vaza), para completar o formulário:
 * { itens: [{ d, t: 'C'|'P', cat, div, car|forma, parc, v (valor que costuma se repetir, ou null), n, u }] } — mais usados primeiro.
 */
rota_('GET', '/api/historico-desc', {}, function (c) {
  var ve = c.perfil.email, cart = D.mapa('cartoes'), grupos = {};
  var chave = function (t, s) { return t + '|' + String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); };
  var somar = function (k, data, base, valor) {
    var g = grupos[k]; if (!g) g = grupos[k] = { n: 0, u: '', vals: [] };
    g.n++; g.vals.push({ u: String(data || ''), v: valor });
    if (String(data || '') >= g.u) { g.u = String(data || ''); g.base = base; }
  };
  D.todos('compras').forEach(function (cp) {
    var car = cart[cp.cartao_id]; if (!car || car.titular !== ve || !cp.descricao) return;
    somar(chave('C', cp.descricao), cp.data_compra, { d: cp.descricao, t: 'C', cat: cp.categoria || '', div: cp.divisao || 'DIVIDIDO', car: car.ativo === false ? '' : car.id, parc: Number(cp.parcelas) || 1 }, U.centavos(cp.valor_total));
  });
  D.todos('gastos').forEach(function (g) {
    if (g.pago_por !== ve || !g.descricao) return;
    somar(chave('P', g.descricao), g.data, { d: g.descricao, t: 'P', cat: g.categoria || '', div: g.divisao || 'DIVIDIDO', forma: g.forma || 'PIX' }, U.centavos(g.valor));
  });
  var itens = Object.keys(grupos).map(function (k) {
    var g = grupos[k], o = g.base; o.n = g.n; o.u = g.u;
    // valor sugerido só quando costuma se repetir (os 2 últimos iguais): conta de luz fixa, assinatura, mensalidade…
    var ult = g.vals.sort(function (a, b) { return ORD_TXT_(b.u, a.u); }).slice(0, 2);
    o.v = ult.length === 2 && ult[0].v === ult[1].v && ult[0].v > 0 ? U.reais(ult[0].v) : null; o.vu = U.reais(ult[0].v);
    return o;
  }).sort(function (a, b) { return b.n - a.n || ORD_TXT_(b.u, a.u); });
  return { itens: itens.slice(0, 400) };
});
