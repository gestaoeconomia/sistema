/**
 * Entrada do aplicativo (doGet), include() dos arquivos de tela e API única (api) chamada pelo navegador via google.script.run.
 * O front-end envia { m: 'GET|POST|PUT|DELETE', u: '/api/...?query', b: corpo JSON, raw: arquivo em base64 (PDF da fatura), t: chave da sessão }
 * e recebe { s: status, d: dados } ou { s: 200, f: { nome, tipo, b64 } } para arquivos.
 */
function include(nome) { return HtmlService.createHtmlOutputFromFile(nome).getContent(); }

function doGet() {
  var t = HtmlService.createTemplateFromFile('Index'); t.versao = APP.VERSAO;
  var out = t.evaluate().setTitle(APP.TITULO)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1') // o Apps Script só aceita algumas metatags aqui: não acrescente outras
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  return aplicarIcone_(out); // V1.3: ícone publicado e conferido sozinho (01b_Icone.js)
}
/**
 * Endereço do App da Web sempre na forma que abre sem login do Google e com várias contas no navegador
 * (https://script.google.com/macros/s/ID/exec — sem "/a/macros/dominio/" nem "/u/1/").
 * URL_PUBLICA (propriedade do script, opcional) fixa o link da implantação, se o Google devolver o de outra.
 */
function urlApp_() {
  var fixo = ''; try { fixo = String(D.prop('URL_PUBLICA') || ''); } catch (e) { fixo = ''; }
  return fixo || urlDetectada_();
}
function urlDetectada_() {
  var u = ''; try { u = String(ScriptApp.getService().getUrl() || ''); } catch (e) { return ''; }
  return normalizarUrlApp_(u) || u;
}
function normalizarUrlApp_(u) {
  var m = String(u || '').match(/\/s\/(AKfy[A-Za-z0-9_-]{20,}|[A-Za-z0-9_-]{30,})\/(exec|dev)/);
  return m ? 'https://script.google.com/macros/s/' + m[1] + '/exec' : '';
}
/** Link dos e-mails de aviso: o site do GitHub Pages (Minha conta ▸ Site do app), se cadastrado, ou o link do Apps Script. */
function linkPublico_() { var x = ''; try { x = String(D.prop('URL_EXTERNA') || ''); } catch (e) { x = ''; } return x || urlApp_(); }

/**
 * Mesma API, chamada por fetch a partir das telas hospedadas fora do Google (site estático — ver LEIA-ME).
 * O navegador envia sem cookies da conta Google (credentials: 'omit'), então funciona com qualquer conta logada.
 * Corpo: o mesmo objeto { m, u, b, raw, t } do google.script.run.api(...), como texto JSON.
 */
function doPost(e) {
  var res;
  try { res = api(JSON.parse(e && e.postData && e.postData.contents || 'null')); } catch (x) { res = { s: 400, d: { erro: 'Requisição inválida.' } }; }
  return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
}

var ROTAS_ = [];
function rota_(metodo, rx, opts, fn) { ROTAS_.push({ metodo: metodo, rx: new RegExp('^' + rx + '$'), opts: opts || {}, fn: fn }); }
function analisarUrl_(u) {
  var i = u.indexOf('?'), q = {};
  if (i >= 0) u.slice(i + 1).split('&').forEach(function (p) {
    if (!p) return; var k = p.indexOf('='); q[decodeURIComponent(k < 0 ? p : p.slice(0, k))] = k < 0 ? '' : decodeURIComponent(p.slice(k + 1));
  });
  return { path: i < 0 ? u : u.slice(0, i), query: q };
}

function acharRota_(metodo, path) {
  for (var i = 0; i < ROTAS_.length; i++) {
    var r = ROTAS_[i]; if (r.metodo !== metodo) continue; var m = path.match(r.rx);
    if (m) return { rota: r, args: m.slice(1).map(function (x) { return decodeURIComponent(x); }) };
  }
  return null;
}
/** V1.9: executa uma LEITURA (GET) para quem já está identificado — usada pelo lote (/api/varios) e pelas telas devolvidas junto
 *  com uma gravação ("depois"). Nunca lança exceção: devolve { s, d } como a api(). Só rotas de leitura comuns (sem login, sem arquivo). */
function lerRota_(perfil, u) {
  try {
    if (typeof u !== 'string' || u.indexOf('/api/') !== 0 || u.length > 2000) throw erro_(400, 'Leitura inválida.');
    var url = analisarUrl_(u), a = acharRota_('GET', url.path);
    if (!a || a.rota.opts.escreve || a.rota.opts.publica || a.rota.opts.semLote) throw erro_(404, 'Rota não encontrada.');
    var res = a.rota.fn.apply(null, [{ perfil: perfil, url: url, query: url.query, body: {}, raw: null }].concat(a.args));
    if (res && res.__arquivo) throw erro_(400, 'Arquivos não vêm em lote.');
    return { s: 200, d: JSON.parse(JSON.stringify(res === undefined ? { ok: true } : res)) };
  } catch (e) {
    var st = e && e.status ? e.status : 500; if (st === 500) { try { console.error(String(e && e.stack || e)); } catch (_) {} }
    return { s: st, d: { erro: st === 500 ? 'Erro interno. Tente novamente.' : e.message } };
  }
}
var MAX_LOTE_ = 10;

/** Único ponto de entrada chamado pelo navegador. Nunca lança exceção: devolve { s, d }.
 *  V1.4 (do SIG V6.3): uma só ida ao cache traz a sessão de quem chama e as tabelas que a rota costuma usar (D.rota);
 *  nas gravações, versões/contadores/blocos do cache são gravados de uma vez, ANTES de soltar a trava (D.adiar). */
function api(req) {
  var travou = false, lock = null;
  // confirma na planilha o que acabou de ser escrito (flush) e grava versões, contadores e blocos do cache ANTES de liberar a vez:
  // quem entrar em seguida já lê os dados novos
  var soltar = function () {
    if (!(travou && lock)) return; travou = false;
    try { D.adiar(false); } catch (e2) { try { console.error('Falha ao gravar versões: ' + (e2 && e2.message)); } catch (_) {} }
    try { lock.releaseLock(); } catch (_) {}
  };
  try {
    D.reiniciarMemoria(); A.usarToken(req && req.t); A.usarAparelho(req && req.dv);
    if (!req || typeof req !== 'object' || typeof req.u !== 'string' || ['GET', 'POST', 'PUT', 'DELETE'].indexOf(req.m) < 0 || req.u.indexOf('/api/') !== 0 || req.u.length > 4000) throw erro_(400, 'Requisição inválida.');
    if (typeof req.raw === 'string' && req.raw.length > 4e6) throw erro_(413, 'Arquivo grande demais (limite de ~2 MB).');
    var url = analisarUrl_(req.u), achou = acharRota_(req.m, url.path);
    if (!achou) throw erro_(404, 'Rota não encontrada.');
    var alvo = achou.rota, args = achou.args;
    var grava = req.m !== 'GET' || !!alvo.opts.escreve;
    D.rota(chaveRota_(alvo, req), A.chavesCache(), grava);
    var perfil = A.perfilAtual();
    if (!alvo.opts.publica && !perfil) throw erro_(401, 'Sessão expirada. Entre novamente.');
    var c = { perfil: perfil, url: url, query: url.query, body: (req.b && typeof req.b === 'object') ? req.b : {}, raw: typeof req.raw === 'string' ? req.raw : null };
    if (grava) {
      lock = LockService.getScriptLock();
      try { lock.waitLock(30000); travou = true; } catch (e) { throw erro_(503, 'O sistema está ocupado com outra gravação. Tente novamente em instantes.'); }
      // dentro da trava: relê tudo (outra pessoa pode ter acabado de gravar) — a sessão e as tabelas da rota voltam numa só ida ao cache
      D.reiniciarMemoria(); D.adiar(true); D.retomarRota(A.chavesCache()); A.esquecerPerfil(); c.perfil = A.perfilAtual();
      if (!alvo.opts.publica && !c.perfil) throw erro_(401, 'Sessão expirada. Entre novamente.');
    }
    var res = alvo.fn.apply(null, [c].concat(args));
    D.descarregarAuditoria(); D.aprender();
    if (res && res.__arquivo) return { s: 200, f: { nome: res.nome, tipo: res.tipo, b64: res.b64 } };
    var saida = JSON.parse(JSON.stringify({ s: 200, d: res === undefined ? { ok: true } : res })); // só JSON puro volta ao navegador
    // V1.9: a gravação já devolve a tela aberta atualizada (uma ida ao servidor em vez de três). As leituras rodam DEPOIS de soltar a
    // trava, para não segurar a vez do outro usuário; a memória desta execução já tem o que acabou de ser gravado.
    if (Array.isArray(req.depois) && req.depois.length && c.perfil && !/^\/api\/auth\//.test(url.path)) {
      soltar(); saida.x = req.depois.slice(0, MAX_LOTE_).map(function (u) { return lerRota_(c.perfil, u); });
    }
    return saida;
  } catch (e) {
    var st = e && e.status ? e.status : 500;
    if (st === 500) { try { console.error(String(e && e.stack || e)); } catch (_) {} }
    try { D.descarregarAuditoria(); } catch (_) {}
    var d = { erro: st === 500 && !(e && e.codigo) ? 'Erro interno. Tente novamente.' : e.message };
    if (e && e.codigo) d.codigo = e.codigo;
    if (st === 500) { try { if (D.prop('DEBUG') === '1') d.erro += ' [' + String(e && e.message || e).slice(0, 300) + ']'; } catch (_) {} }
    return { s: st, d: d };
  } finally {
    soltar();
    try { D.fim(); } catch (_) {}
  }
}
/** Nome da rota para a pré-carga automática (ex.: "G/api/compras/(CMP-\\d+)"). */
function chaveRota_(alvo, req) { return req.m.charAt(0) + alvo.rx.source.replace(/[\^$\\]/g, ''); }
