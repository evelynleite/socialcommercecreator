/*
  Bolinhas de aviso do painel.
  - Aprovações: comentários e aprovações novas das marcas (respostas_roteiro.lida_em vazio)
  - Marcas: contatos novos que chegaram pelo site (marcas.nova = true)
  Atualiza sozinho a cada 30 segundos e também mostra o número no título da aba do navegador.
*/
(function () {
  "use strict";
  var tituloOriginal = document.title.replace(/^\(\d+\)\s*/, "");
  var total = { aprovacoes: 0, marcas: 0 };
  var anterior = null;

  function pintar(aba, n) {
    var btn = document.querySelector('.nav-item[data-aba="' + aba + '"]');
    if (!btn) return;
    var b = btn.querySelector(".bolinha");
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("span"); b.className = "bolinha"; b.setAttribute("aria-live", "polite"); btn.appendChild(b); }
    b.textContent = n > 99 ? "99+" : String(n);
    b.setAttribute("aria-label", n + (n === 1 ? " novidade" : " novidades"));
  }

  function pintarTudo() {
    pintar("aprovacoes", total.aprovacoes);
    pintar("marcas", total.marcas);
    var soma = total.aprovacoes + total.marcas;
    document.title = (soma ? "(" + soma + ") " : "") + tituloOriginal;
  }

  async function contar() {
    try {
      var r1 = await window.banco.from("respostas_roteiro").select("id", { count: "exact", head: true }).is("lida_em", null).neq("autor", "Evelyn");
      var r2 = await window.banco.from("marcas").select("id", { count: "exact", head: true }).eq("nova", true);
      if (!r1.error) total.aprovacoes = r1.count || 0;
      if (!r2.error) total.marcas = r2.count || 0;
      pintarTudo();
      var soma = total.aprovacoes + total.marcas;
      if (anterior !== null && soma > anterior && window.__avisoNovo) window.__avisoNovo(total);
      anterior = soma;
    } catch (e) {}
  }

  // chamadas pelo resto do painel
  window.avisos = {
    atualizar: contar,
    marcarRoteiroLido: async function (roteiroId) {
      try {
        await window.banco.from("respostas_roteiro").update({ lida_em: new Date().toISOString() }).eq("roteiro_id", roteiroId).is("lida_em", null);
      } catch (e) {}
      contar();
    },
    marcarMarcasVistas: async function () {
      try { await window.banco.from("marcas").update({ nova: false }).eq("nova", true); } catch (e) {}
      contar();
    },
    // quantas respostas novas tem em cada roteiro (para a bolinha dentro da tabela)
    novasPorRoteiro: async function () {
      var mapa = {};
      try {
        var r = await window.banco.from("respostas_roteiro").select("roteiro_id").is("lida_em", null).neq("autor", "Evelyn");
        (r.data || []).forEach(function (x) { mapa[x.roteiro_id] = (mapa[x.roteiro_id] || 0) + 1; });
      } catch (e) {}
      return mapa;
    }
  };

  contar();
  setInterval(contar, 30000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) contar(); });
})();
