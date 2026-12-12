/*
  Rastro do portfólio: registra o que as pessoas fazem no site público.
  Sem cookie e sem IP. A "sessão" é um código aleatório guardado só na aba
  (some quando a aba fecha). Só grava na tabela "eventos" (insert público,
  leitura só pela dona). Se o banco falhar, o visitante nem percebe.
*/
(function () {
  "use strict";
  if (!window.banco) return;

  // Visitas da própria dona não contam. O painel marca este navegador sozinho;
  // em outro aparelho, abra o site uma vez com ?eu=1 no final do endereço
  // (para voltar a contar, use ?eu=0).
  try {
    var qq = new URLSearchParams(window.location.search);
    if (qq.get("eu") === "1") localStorage.setItem("ugc_dona", "1");
    if (qq.get("eu") === "0") localStorage.removeItem("ugc_dona");
    if (localStorage.getItem("ugc_dona") === "1") return;
  } catch (e) {}

  var sessao;
  try {
    sessao = sessionStorage.getItem("ugc_sessao");
    if (!sessao) {
      sessao = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)).replace(/-/g, "");
      sessionStorage.setItem("ugc_sessao", sessao);
    }
  } catch (e) { sessao = String(Date.now()) + Math.random().toString(36).slice(2); }

  var origem = "direto", utm = "";
  try {
    var q = new URLSearchParams(window.location.search);
    var u = [q.get("utm_source"), q.get("utm_medium"), q.get("utm_campaign"), q.get("ref")].filter(Boolean).join("/");
    utm = u.slice(0, 200);
    if (document.referrer) {
      var h = new URL(document.referrer).hostname;
      if (h && h !== window.location.hostname) origem = h.replace(/^www\./, "");
    }
    if (origem === "direto" && q.get("utm_source")) origem = q.get("utm_source").slice(0, 100);
  } catch (e) {}

  var dispositivo = window.innerWidth <= 700 ? "celular" : window.innerWidth <= 1100 ? "tablet" : "computador";
  var idioma = (navigator.language || "").slice(0, 20);
  var visto = {};

  function cortar(t, n) { return t == null ? null : String(t).replace(/\s+/g, " ").trim().slice(0, n); }

  function evento(tipo, alvo, detalhe, valor, unico) {
    try {
      var chave = tipo + "|" + alvo;
      if (unico) { if (visto[chave]) return; visto[chave] = 1; }
      var linha = { sessao: sessao, tipo: tipo, alvo: cortar(alvo, 190), detalhe: cortar(detalhe, 290), valor: valor == null ? null : Math.max(0, Math.min(100000, Math.round(valor))), pagina: cortar(window.location.pathname || "/", 190) };
      if (tipo === "visita") { linha.origem = cortar(origem, 110); linha.dispositivo = dispositivo; linha.idioma = idioma; linha.utm = cortar(utm, 190); }
      var p = window.banco.from("eventos").insert(linha);
      if (p && p.then) p.then(function () {}, function () {});
    } catch (e) {}
  }

  // 1) visita (e a tabela antiga "visitas", que alimenta os cartões do painel)
  evento("visita", "site", null, null, true);
  try {
    var pv = window.banco.from("visitas").insert({ pagina: window.location.pathname || "/", origem: origem });
    if (pv && pv.then) pv.then(function () {}, function () {});
  } catch (e) {}

  // 2) seções vistas
  var NOMES = { sobre: "Sobre", destaques: "Destaques", trabalhos: "Trabalhos", servicos: "Serviços", investimentos: "Investimentos", contato: "Contato" };
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) {
        if (i.isIntersecting) { evento("secao", NOMES[i.target.id] || i.target.id, null, null, true); obs.unobserve(i.target); }
      });
    }, { threshold: 0.15 });
    Object.keys(NOMES).forEach(function (id) { var s = document.getElementById(id); if (s) obs.observe(s); });
  }

  // 3) cliques
  function rotulo(a) {
    var href = a.getAttribute("href") || "";
    if (/wa\.me|whatsapp/i.test(href)) return "WhatsApp";
    if (/^mailto:/i.test(href)) return "E-mail";
    if (/instagram\.com/i.test(href)) return "Instagram";
    if (/tiktok\.com/i.test(href)) return "TikTok";
    if (/^#/.test(href)) return "Botão/menu para " + (NOMES[href.slice(1)] || href);
    if (/^https?:/i.test(href)) return "Link externo: " + href.replace(/^https?:\/\/(www\.)?/, "").slice(0, 80);
    return null;
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var card = t.closest(".trabalho-card");
    if (card) { var h3 = card.querySelector("h3"); evento("trabalho", h3 ? h3.textContent : "trabalho", null); return; }
    var filtro = t.closest(".filtros button, [aria-pressed]");
    if (filtro && filtro.textContent) { evento("clique", "Filtro: " + filtro.textContent, null); return; }
    var a = t.closest("a");
    if (a) {
      var r = rotulo(a);
      if (r) {
        var onde = a.closest("footer") ? "rodapé" : a.closest("#contato") ? "contato" : a.closest("nav, header") ? "topo" : "página";
        evento("clique", r, onde);
      }
      return;
    }
    var b = t.closest("button");
    if (b && b.type !== "submit" && b.textContent && b.textContent.trim().length < 40) evento("clique", "Botão: " + b.textContent.trim(), null);
  }, true);

  // 4) formulários
  function ouvirFoco(idForm, tipo) {
    var f = document.getElementById(idForm);
    if (f) f.addEventListener("focusin", function () { evento(tipo, idForm, null, null, true); });
  }
  ouvirFoco("contatoForm", "form_abriu");
  ouvirFoco("capturaForm", "form_abriu");
  var ov = document.getElementById("capturaOverlay");
  if (ov && "MutationObserver" in window) {
    new MutationObserver(function () { if (ov.classList.contains("mostrar")) evento("captura_exibida", "mídia kit", null, null, true); })
      .observe(ov, { attributes: true, attributeFilter: ["class"] });
  }

  // 5) tempo na página (só aba aberta e visível) e até onde rolou
  var segundos = 0, maxRolagem = 0, enviado = { t: 0, r: 0 };
  function rolagem() {
    var h = document.documentElement, total = h.scrollHeight - h.clientHeight;
    if (total > 0) maxRolagem = Math.max(maxRolagem, Math.min(100, Math.round((h.scrollTop / total) * 100)));
  }
  window.addEventListener("scroll", rolagem, { passive: true });
  setInterval(function () { if (!document.hidden) segundos++; }, 1000);
  function enviarResumo() {
    rolagem();
    if (segundos >= 3 && segundos !== enviado.t) { enviado.t = segundos; evento("tempo", "segundos", null, segundos); }
    if (maxRolagem > enviado.r) { enviado.r = maxRolagem; evento("rolagem", "porcentagem", null, maxRolagem); }
  }
  setInterval(enviarResumo, 20000);
  document.addEventListener("visibilitychange", function () { if (document.hidden) enviarResumo(); });
  window.addEventListener("pagehide", enviarResumo);

  window.rastro = { sessao: sessao, evento: evento };
})();
