/*
  Métricas do portfólio (aba Portfólio): quem entrou, de onde veio, o que clicou,
  até onde rolou, quanto tempo ficou e se virou contato.
  Lê tudo da função metricas_resumo (só a dona consegue executar).
*/
(function () {
  "use strict";
  var dias = 14;

  function esc(t) { return String(t === null || t === undefined ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function seg(s) { s = Math.round(s || 0); return s >= 60 ? Math.floor(s / 60) + " min " + (s % 60) + " s" : s + " s"; }
  function barras(lista, vazio, sufixo) {
    if (!lista || !lista.length) return '<div class="estado-vazio">' + vazio + "</div>";
    var max = lista[0].n || 1;
    return lista.slice(0, 8).map(function (x) {
      return '<div class="linha-bar"><span class="nome" title="' + esc(x.nome) + '">' + esc(x.nome) + '</span><span class="fundo"><span style="width:' + Math.max(4, Math.round(x.n / max * 100)) + '%"></span></span><span>' + x.n + (sufixo || "") + "</span></div>";
    }).join("");
  }
  function hora(d) { try { return new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch (e) { return d; } }

  async function desenhar(raiz) {
    var r;
    try { r = await window.banco.rpc("metricas_resumo", { p_dias: dias }); }
    catch (e) { r = { error: { message: "não consegui conectar" } }; }
    if (r.error || !r.data) {
      raiz.innerHTML = '<div class="faixa faixa-aviso">As métricas ainda não estão prontas (' + esc(r.error ? r.error.message : "sem dados") + "). Rode o arquivo aprovacoes_v3.sql no Supabase.</div>";
      return;
    }
    var m = r.data, f = m.formulario || {};
    var kpis = [
      [m.sessoes, "visitas (pessoas únicas por sessão)"],
      [seg(m.tempo_medio), "tempo médio no site"],
      [(m.rolagem_media || 0) + "%", "até onde rolam, em média"],
      [(m.cliques || []).reduce(function (a, c) { return a + c.n; }, 0), "cliques em contato/links"],
      [f.enviaram || 0, "mensagens enviadas pelo formulário"],
      [f.captura_enviada || 0, "pedidos de mídia kit"]
    ];
    var html = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"><div><h2>O que as marcas fazem no seu portfólio</h2><div class="sub">Sem cookie e sem IP: cada visita é só um código que some quando a aba fecha.</div></div>' +
      '<select id="metDias"><option value="7">Últimos 7 dias</option><option value="14">Últimos 14 dias</option><option value="30">Últimos 30 dias</option><option value="90">Últimos 90 dias</option></select></div>';
    html += '<div class="kpi-grade" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1px;background:var(--borda);border:1px solid var(--borda);border-radius:12px;overflow:hidden;">' +
      kpis.map(function (k) { return '<div class="kpi-item"><div class="kpi-valor">' + esc(k[0]) + '</div><div class="kpi-label">' + esc(k[1]) + "</div></div>"; }).join("") + "</div>";
    html += '<div class="metricas-grade">' +
      '<div class="painel-card"><h3>Seções que viram</h3>' + barras(m.secoes, "Ainda sem visitas neste período.", " pessoas") + "</div>" +
      '<div class="painel-card"><h3>Cliques</h3>' + barras(m.cliques, "Ninguém clicou em WhatsApp, e-mail ou Instagram ainda.", "") + "</div>" +
      '<div class="painel-card"><h3>Trabalhos que abriram</h3>' + barras(m.trabalhos, "Ninguém clicou em um trabalho ainda.", "") + "</div>" +
      '<div class="painel-card"><h3>De onde vêm</h3>' + barras(m.origens, "Sem visitas ainda.", "") + "</div>" +
      '<div class="painel-card"><h3>Celular ou computador</h3>' + barras(m.dispositivos, "Sem visitas ainda.", "") + "</div>" +
      '<div class="painel-card"><h3>Funil do contato</h3><div class="jornada">Viram o card do mídia kit: <b>' + (f.captura_vista || 0) + "</b><br>Pediram o mídia kit: <b>" + (f.captura_enviada || 0) + "</b><br>Começaram a escrever no formulário: <b>" + (f.abriram || 0) + "</b><br>Enviaram mensagem: <b>" + (f.enviaram || 0) + "</b></div></div></div>";

    var rec = m.recentes || [];
    html += '<div class="painel-card" style="margin-top:16px;"><h3>Últimas visitas, passo a passo</h3>' + (rec.length ? '<div class="tabela-wrap"><table class="tabela"><thead><tr><th>Quando</th><th>Veio de</th><th>Aparelho</th><th>Ficou</th><th>Rolou</th><th>O que fez</th></tr></thead><tbody>' +
      rec.map(function (v) {
        var passos = (v.passos || []).map(function (p) { return esc(p.tipo === "secao" ? "viu " + p.alvo : p.tipo === "clique" ? "clicou em " + p.alvo : p.tipo === "trabalho" ? "abriu o trabalho " + p.alvo : p.tipo === "form_abriu" ? "começou o formulário" : p.tipo === "form_enviou" ? "ENVIOU mensagem" : p.tipo === "captura_exibida" ? "viu o card do mídia kit" : p.tipo === "captura_enviou" ? "PEDIU o mídia kit" : p.tipo); }).join(" → ");
        return "<tr><td>" + esc(hora(v.inicio)) + "</td><td>" + esc(v.origem) + (v.utm ? " (" + esc(v.utm) + ")" : "") + "</td><td>" + esc(v.dispositivo || "?") + "</td><td>" + esc(seg(v.tempo)) + "</td><td>" + (v.rolagem || 0) + '%</td><td class="jornada">' + (v.marca ? "<b>virou contato: " + esc(v.marca) + "</b><br>" : "") + (passos || "só olhou") + "</td></tr>";
      }).join("") + "</tbody></table></div>" : '<div class="estado-vazio">Assim que alguém entrar no portfólio, cada visita aparece aqui com o caminho que fez.</div>') + "</div>";
    raiz.innerHTML = html;
    var sel = document.getElementById("metDias");
    sel.value = String(dias);
    sel.addEventListener("change", function () { dias = parseInt(sel.value, 10) || 14; desenhar(raiz); });
  }

  window.renderizarMetricas = function () {
    var pai = document.getElementById("abaPortfolio");
    if (!pai) return;
    var raiz = document.getElementById("blocoMetricas");
    if (!raiz) { raiz = document.createElement("div"); raiz.id = "blocoMetricas"; raiz.className = "metricas-bloco"; pai.appendChild(raiz); }
    else if (raiz.parentNode !== pai) pai.appendChild(raiz);
    raiz.innerHTML = '<div class="estado-vazio">Carregando métricas…</div>';
    desenhar(raiz);
  };
})();
