/*
  Aba "Aprovações" do painel.
  Mostra os roteiros que você mandou para as marcas, quem abriu o link,
  o que comentou e o que aprovou, e deixa você responder.
  Depende das tabelas criadas pelo arquivo aprovacoes.sql.
*/
(function () {
  "use strict";

  var dados = { roteiros: [], aprovadores: [], respostas: [], erro: "" };
  var aberto = null; // id do roteiro com detalhe aberto

  function esc(t) { return String(t === null || t === undefined ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function quando(d) { if (!d) return "—"; try { return new Date(d).toLocaleString("pt-BR"); } catch (e) { return d; } }
  function linkDe(token) { return new URL("../aprovar/?t=" + encodeURIComponent(token), window.location.href).href; }
  function corStatus(s) { return s === "Aprovado" ? "background:var(--sucesso-claro);color:var(--sucesso)" : s === "Com comentários" ? "background:var(--atencao-claro);color:var(--atencao)" : "background:var(--azul-claro);color:var(--azul)"; }

  var novas = {};
  async function carregar() {
    if (window.avisos) novas = await window.avisos.novasPorRoteiro();
    dados.erro = "";
    try {
      var a = await window.banco.from("roteiros_aprovacao").select("*").order("criado_em", { ascending: false });
      var b = await window.banco.from("aprovadores").select("*").order("ultimo_acesso", { ascending: false });
      var c = await window.banco.from("respostas_roteiro").select("*").order("criado_em", { ascending: true });
      if (a.error || b.error || c.error) { dados.erro = (a.error || b.error || c.error).message; return; }
      dados.roteiros = a.data || []; dados.aprovadores = b.data || []; dados.respostas = c.data || [];
    } catch (e) { dados.erro = "não consegui conectar"; }
  }

  function desenhar() {
    var raiz = document.getElementById("abaAprovacoes");
    if (!raiz) return;
    if (dados.erro) {
      raiz.innerHTML = '<div class="faixa faixa-aviso">As tabelas de aprovação ainda não estão prontas (' + esc(dados.erro) + '). Rode o arquivo aprovacoes.sql no SQL Editor do Supabase e atualize esta página.</div>';
      return;
    }
    var linhas = dados.roteiros.map(function (r) {
      var pessoas = dados.aprovadores.filter(function (x) { return x.roteiro_id === r.id; }).length;
      var coment = dados.respostas.filter(function (x) { return x.roteiro_id === r.id && x.tipo === "comentario"; }).length;
      var nv = novas[r.id] ? '<span class="bolinha bolinha-inline">' + novas[r.id] + " nova" + (novas[r.id] > 1 ? "s" : "") + "</span>" : "";
      return '<tr data-id="' + esc(r.id) + '"><td>' + esc(r.titulo) + nv + "</td><td>" + esc(r.marca || "") + '</td><td><span class="pilula" style="' + corStatus(r.status) + '">' + esc(r.status) + "</span></td><td>" + esc(r.gancho_escolhido || "—") + "</td><td>" + esc(r.aprovado_por || "—") + "</td><td>" + pessoas + "</td><td>" + coment + '</td><td><button class="btn btn-outline btn-sm" data-copiar="' + esc(r.token) + '">Copiar link</button></td></tr>';
    }).join("");
    raiz.innerHTML = '<div class="tabela-wrap"><table class="tabela"><thead><tr><th>Roteiro</th><th>Marca</th><th>Status</th><th>Gancho</th><th>Aprovado por</th><th>Pessoas</th><th>Comentários</th><th></th></tr></thead><tbody>' +
      (linhas || '<tr><td colspan="8" style="text-align:center;color:var(--texto-suave);padding:24px;">Nenhum roteiro ainda.</td></tr>') + '</tbody></table></div><div id="detalheAprovacao"></div>';
    raiz.querySelectorAll("tbody tr[data-id]").forEach(function (tr) { tr.addEventListener("click", function () { aberto = tr.getAttribute("data-id"); detalhe(); }); });
    raiz.querySelectorAll("[data-copiar]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var url = linkDe(b.getAttribute("data-copiar"));
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { b.textContent = "Link copiado"; }, function () { window.prompt("Copie o link:", url); });
      });
    });
    if (aberto) detalhe();
  }

  function detalhe() {
    var r = dados.roteiros.find(function (x) { return x.id === aberto; });
    if (r && novas[r.id] && window.avisos) { delete novas[r.id]; window.avisos.marcarRoteiroLido(r.id); }
    var box = document.getElementById("detalheAprovacao");
    if (!r || !box) return;
    var pessoas = dados.aprovadores.filter(function (x) { return x.roteiro_id === r.id; });
    var resp = dados.respostas.filter(function (x) { return x.roteiro_id === r.id; });
    var raizes = resp.filter(function (x) { return !x.responde_a; });
    function linha(x) { return '<small style="color:var(--texto-suave)">' + esc(x.autor || "?") + " · " + esc(quando(x.criado_em)) + (x.trecho ? " · parte " + x.trecho : "") + (x.tipo === "aprovacao" ? " · aprovação" : "") + "</small><br>" + esc(x.texto || ""); }
    box.innerHTML = '<div class="painel-card" style="margin-top:18px;"><h3>' + esc(r.titulo) + '</h3>' +
      '<p style="margin-bottom:10px;font-size:13px;word-break:break-all;">Link: ' + esc(linkDe(r.token)) + "</p>" +
      "<h3>Quem abriu</h3>" + (pessoas.length ? '<div class="tabela-wrap"><table class="tabela"><thead><tr><th>Nome</th><th>E-mail</th><th>Empresa</th><th>Primeiro acesso</th><th>Último acesso</th></tr></thead><tbody>' + pessoas.map(function (p) { return "<tr><td>" + esc(p.nome) + "</td><td>" + esc(p.email) + "</td><td>" + esc(p.empresa || "") + "</td><td>" + esc(quando(p.criado_em)) + "</td><td>" + esc(quando(p.ultimo_acesso)) + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p style="color:var(--texto-suave);font-size:13px;">Ninguém abriu ainda.</p>') +
      '<h3 style="margin-top:18px;">Comentários e respostas</h3>' +
      (raizes.length ? raizes.map(function (x) {
        var filhos = resp.filter(function (y) { return y.responde_a === x.id; });
        return '<div style="border-left:3px solid var(--magenta);padding:4px 10px;margin:10px 0;font-size:13px;">' + linha(x) + filhos.map(function (y) { return '<div style="margin:8px 0 0 14px;border-left:3px solid var(--borda);padding-left:10px;">' + linha(y) + "</div>"; }).join("") +
          (x.tipo === "comentario" ? '<div style="margin-top:8px;display:flex;gap:8px;"><input type="text" class="campo-resp" data-id="' + esc(x.id) + '" placeholder="Responder..." style="flex:1;padding:8px 10px;border:1px solid var(--borda);border-radius:10px;"><button class="btn btn-primary btn-sm" data-responder="' + esc(x.id) + '">Enviar</button></div>' : "") + "</div>";
      }).join("") : '<p style="color:var(--texto-suave);font-size:13px;">Nenhum comentário ainda.</p>') + "</div>";
    box.querySelectorAll("[data-responder]").forEach(function (b) {
      b.addEventListener("click", async function () {
        var id = b.getAttribute("data-responder"), campo = box.querySelector('.campo-resp[data-id="' + id + '"]'), texto = campo.value.trim();
        if (!texto) return; b.disabled = true;
        var res = await window.banco.from("respostas_roteiro").insert({ roteiro_id: r.id, autor: "Evelyn", tipo: "resposta", texto: texto, responde_a: id });
        b.disabled = false;
        if (res.error) { alert("Não consegui enviar a resposta: " + res.error.message); return; }
        await carregar(); desenhar();
      });
    });
  }

  window.renderizarAprovacoes = async function () { await carregar(); desenhar(); };
})();
