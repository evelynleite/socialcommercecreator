/*
  Página que a marca abre para aprovar o roteiro (aprovar/?t=CODIGO).
  Não precisa de conta. Fala com o Supabase só pelas funções
  aprovacao_abrir, aprovacao_entrar, aprovacao_comentar e aprovacao_aprovar
  (veja aprovacoes.sql).
*/
(function () {
  "use strict";

  var UI = {
    pt: { lgTitulo: "Entre para abrir o roteiro", lgTexto: "Crie uma conta com seu e-mail e uma senha, ou entre se já tem uma. Assim só você acessa e aprova.", lgLEmail: "Seu e-mail", lgLSenha: "Senha (mínimo 8 caracteres)", lgEntrar: "Entrar", lgCriar: "Criar conta", lgTrocaCriar: "Ainda não tenho conta", lgTrocaEntrar: "Já tenho conta", lgConfirme: "Conta criada. Confirme pelo link que enviamos ao seu e-mail e volte aqui.", lgErro: "E-mail ou senha incorretos.", lgJaExiste: "Este e-mail já tem conta. Use Entrar.", lgSenhaCurta: "A senha precisa ter pelo menos 8 caracteres.", sair: "Sair", carregando: "Abrindo o roteiro...", invalido: "Este link não é válido ou foi desativado. Peça um novo link para a Evelyn.", falha: "Não consegui falar com o servidor agora. Tente de novo em instantes.",
      enTitulo: "Antes de abrir", enTexto: "Para registrar a sua aprovação e os seus comentários, diga quem você é.", lNome: "Seu nome", lEmail: "Seu e-mail", lEmpresa: "Empresa ou marca", enPriv: "Usamos seu nome e e-mail só para registrar esta aprovação e falar sobre este roteiro.", enBtn: "Abrir o roteiro",
      como: "<b>Como usar:</b> escolha uma opção de gancho. Toque em qualquer fala para sugerir uma mudança ou comentar. Quando estiver tudo certo, aprove no fim do roteiro.",
      pend: "Aguardando", coment: "Com comentários", appr: "Aprovado",
      bComentar: "Comentar", bAprovar: "Aprovar este roteiro", ph: "Escreva seu comentário ou a mudança que gostaria.", bEnviar: "Enviar comentário", confirmar: "Confirmar aprovação",
      txAprovar: function (g) { return "Você vai aprovar este roteiro com o gancho " + g + ". Pode confirmar?"; },
      escolha: "Escolha um gancho antes de aprovar.", enviado: "Comentário enviado.", aprovadoMsg: function (n, g, d) { return "Aprovado por " + n + " com o gancho " + g + " em " + d + "."; },
      responder: "Responder", respPh: "Escreva sua resposta.", criadora: "Criadora", comentarios: "Comentários e respostas", geral: "Comentário geral", parte: "Parte", erroGenerico: "Não foi possível concluir. Tente de novo." },
    en: { lgTitulo: "Sign in to open the script", lgTexto: "Create an account with your email and a password, or sign in if you already have one. This way only you can access and approve.", lgLEmail: "Your email", lgLSenha: "Password (at least 8 characters)", lgEntrar: "Sign in", lgCriar: "Create account", lgTrocaCriar: "I do not have an account yet", lgTrocaEntrar: "I already have an account", lgConfirme: "Account created. Confirm with the link we emailed you and come back here.", lgErro: "Wrong email or password.", lgJaExiste: "This email already has an account. Use Sign in.", lgSenhaCurta: "The password needs at least 8 characters.", sair: "Sign out", carregando: "Opening the script...", invalido: "This link is not valid or was turned off. Ask Evelyn for a new link.", falha: "I could not reach the server right now. Please try again shortly.",
      enTitulo: "Before you open", enTexto: "To record your approval and comments, tell us who you are.", lNome: "Your name", lEmail: "Your email", lEmpresa: "Company or brand", enPriv: "We use your name and email only to record this approval and to talk about this script.", enBtn: "Open the script",
      como: "<b>How to use:</b> pick one hook option. Tap any line to suggest a change or comment. When everything looks right, approve at the end of the script.",
      pend: "Pending", coment: "Has comments", appr: "Approved",
      bComentar: "Comment", bAprovar: "Approve this script", ph: "Write your comment or the change you would like.", bEnviar: "Send comment", confirmar: "Confirm approval",
      txAprovar: function (g) { return "You are about to approve this script with hook " + g + ". Confirm?"; },
      escolha: "Choose a hook before approving.", enviado: "Comment sent.", aprovadoMsg: function (n, g, d) { return "Approved by " + n + " with hook " + g + " on " + d + "."; },
      responder: "Reply", respPh: "Write your reply.", criadora: "Creator", comentarios: "Comments and replies", geral: "General comment", parte: "Part", erroGenerico: "It could not be completed. Please try again." },
    es: { lgTitulo: "Entra para abrir el guion", lgTexto: "Crea una cuenta con tu correo y una contraseña, o entra si ya tienes una. Así solo tú accedes y apruebas.", lgLEmail: "Tu correo", lgLSenha: "Contraseña (mínimo 8 caracteres)", lgEntrar: "Entrar", lgCriar: "Crear cuenta", lgTrocaCriar: "Aún no tengo cuenta", lgTrocaEntrar: "Ya tengo cuenta", lgConfirme: "Cuenta creada. Confirma con el enlace que enviamos a tu correo y vuelve aquí.", lgErro: "Correo o contraseña incorrectos.", lgJaExiste: "Este correo ya tiene cuenta. Usa Entrar.", lgSenhaCurta: "La contraseña necesita al menos 8 caracteres.", sair: "Salir", carregando: "Abriendo el guion...", invalido: "Este enlace no es válido o fue desactivado. Pide uno nuevo a Evelyn.", falha: "No pude conectar con el servidor ahora. Inténtalo de nuevo en unos minutos.",
      enTitulo: "Antes de abrir", enTexto: "Para registrar tu aprobación y tus comentarios, dinos quién eres.", lNome: "Tu nombre", lEmail: "Tu correo", lEmpresa: "Empresa o marca", enPriv: "Usamos tu nombre y correo solo para registrar esta aprobación y hablar sobre este guion.", enBtn: "Abrir el guion",
      como: "<b>Cómo usar:</b> elige una opción de gancho. Toca cualquier frase para sugerir un cambio o comentar. Cuando todo esté bien, aprueba al final del guion.",
      pend: "Pendiente", coment: "Con comentarios", appr: "Aprobado",
      bComentar: "Comentar", bAprovar: "Aprobar este guion", ph: "Escribe tu comentario o el cambio que te gustaría.", bEnviar: "Enviar comentario", confirmar: "Confirmar aprobación",
      txAprovar: function (g) { return "Vas a aprobar este guion con el gancho " + g + ". ¿Confirmas?"; },
      escolha: "Elige un gancho antes de aprobar.", enviado: "Comentario enviado.", aprovadoMsg: function (n, g, d) { return "Aprobado por " + n + " con el gancho " + g + " el " + d + "."; },
      responder: "Responder", respPh: "Escribe tu respuesta.", criadora: "Creadora", comentarios: "Comentarios y respuestas", geral: "Comentario general", parte: "Parte", erroGenerico: "No se pudo completar. Inténtalo de nuevo." },
    ko: { lgTitulo: "대본을 열려면 로그인하세요", lgTexto: "이메일과 비밀번호로 계정을 만들거나, 이미 있으면 로그인하세요. 본인만 접근하고 승인할 수 있습니다.", lgLEmail: "이메일", lgLSenha: "비밀번호 (8자 이상)", lgEntrar: "로그인", lgCriar: "계정 만들기", lgTrocaCriar: "아직 계정이 없어요", lgTrocaEntrar: "이미 계정이 있어요", lgConfirme: "계정이 만들어졌습니다. 이메일로 보낸 링크로 확인한 뒤 다시 오세요.", lgErro: "이메일 또는 비밀번호가 올바르지 않습니다.", lgJaExiste: "이 이메일은 이미 계정이 있습니다. 로그인하세요.", lgSenhaCurta: "비밀번호는 8자 이상이어야 합니다.", sair: "로그아웃", carregando: "대본을 여는 중...", invalido: "이 링크가 유효하지 않거나 비활성화되었습니다. Evelyn에게 새 링크를 요청하세요.", falha: "지금은 서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.",
      enTitulo: "열기 전에", enTexto: "승인과 댓글을 기록하기 위해 본인을 알려 주세요.", lNome: "이름", lEmail: "이메일", lEmpresa: "회사 또는 브랜드", enPriv: "이름과 이메일은 이 승인을 기록하고 이 대본에 대해 연락하는 데만 사용합니다.", enBtn: "대본 열기",
      como: "<b>사용 방법:</b> 훅 옵션을 하나 선택하세요. 문장을 탭하면 수정 제안이나 댓글을 남길 수 있습니다. 모두 괜찮으면 대본 끝에서 승인하세요.",
      pend: "대기 중", coment: "댓글 있음", appr: "승인됨",
      bComentar: "댓글", bAprovar: "이 대본 승인", ph: "댓글이나 원하는 수정 사항을 적어 주세요.", bEnviar: "댓글 보내기", confirmar: "승인 확인",
      txAprovar: function (g) { return "훅 " + g + "(으)로 이 대본을 승인합니다. 확인하시겠습니까?"; },
      escolha: "승인하기 전에 훅을 선택하세요.", enviado: "댓글을 보냈습니다.", aprovadoMsg: function (n, g, d) { return n + "님이 훅 " + g + "(으)로 " + d + "에 승인했습니다."; },
      responder: "답글", respPh: "답글을 입력하세요.", criadora: "크리에이터", comentarios: "댓글과 답글", geral: "전체 댓글", parte: "파트", erroGenerico: "완료하지 못했습니다. 다시 시도하세요." }
  };

  var $ = function (id) { return document.getElementById(id); };
  var token = new URLSearchParams(window.location.search).get("t") || "";
  var lang = (function () {
    var salvo = ""; try { salvo = localStorage.getItem("ap-lang") || ""; } catch (e) {}
    if (UI[salvo]) return salvo;
    var n = (navigator.language || "pt").slice(0, 2).toLowerCase();
    return UI[n] ? n : "pt";
  })();
  var dados = null, pessoa = null, escolhido = null, timer = null;

  function esc(t) { return String(t === null || t === undefined ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function soNegrito(t) { return esc(t).replace(/&lt;b&gt;/g, "<b>").replace(/&lt;\/b&gt;/g, "</b>"); }
  function quando(d) { try { return new Date(d).toLocaleString(lang === "pt" ? "pt-BR" : lang === "ko" ? "ko-KR" : lang === "es" ? "es-ES" : "en-US"); } catch (e) { return ""; } }
  function conteudoLang() { var c = (dados && dados.conteudo) || {}, i = c.i18n || {}; return i[lang] || i.pt || {}; }

  function aviso(id, msg, erro) { var e = $(id); e.hidden = !msg; e.textContent = msg || ""; if (erro !== undefined) e.classList.toggle("ap-erro", !!erro); }
  function traduzErro(e) {
    var m = (e && e.message) || "";
    if (/link_invalido/.test(m)) return UI[lang].invalido;
    if (/escolha_o_gancho/.test(m)) return UI[lang].escolha;
    if (/ja_aprovado/.test(m)) return UI[lang].appr;
    if (/entre_na_conta/.test(m)) return UI[lang].lgTitulo;
    return UI[lang].erroGenerico;
  }

  var criando = false;

  async function abrir() {
    var r = await window.banco.rpc("aprovacao_abrir", { p_token: token });
    if (r.error) throw r.error;
    return r.data;
  }

  function desenhar() {
    var u = UI[lang], c = conteudoLang(), d = dados || {};
    document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
    document.querySelectorAll(".ap-lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.l === lang)); });
    $("apCarregando").textContent = u.carregando;
    $("enTitulo").textContent = u.enTitulo; $("enTexto").textContent = u.enTexto;
    $("enLNome").textContent = u.lNome; $("enLEmpresa").textContent = u.lEmpresa;
    $("lgTitulo").textContent = u.lgTitulo; $("lgTexto").textContent = u.lgTexto; $("lgLEmail").textContent = u.lgLEmail; $("lgLSenha").textContent = u.lgLSenha;
    $("lgBtn").textContent = criando ? u.lgCriar : u.lgEntrar; $("lgTroca").textContent = criando ? u.lgTrocaEntrar : u.lgTrocaCriar;
    $("enPriv").textContent = u.enPriv; $("enBtn").textContent = u.enBtn;
    if (!dados) return;

    $("pgTitulo").textContent = c.title || d.titulo || "";
    $("pgSub").textContent = c.sub || "";
    $("pgComo").innerHTML = soNegrito(u.como);
    $("pgMeta").innerHTML = (c.meta || []).map(function (m) { return "<div><small>" + esc(m[0]) + "</small>" + esc(m[1]) + "</div>"; }).join("");
    $("rNome").textContent = c.rname || d.titulo || "";
    $("rObs").innerHTML = soNegrito(c.obs || "");
    $("hkTitulo").textContent = c.hooktitle || "";
    $("hkLista").innerHTML = (c.hooks || []).map(function (h, i) {
      return '<label class="ap-gancho"><input type="radio" name="gancho" value="' + i + '"' + (escolhido === i ? " checked" : "") + (d.status === "Aprovado" ? " disabled" : "") + "><b>" + esc(h[0]) + "</b>: " + esc(h[1]) + "</label>";
    }).join("") + '<p class="ap-suave">' + esc(c.hookNote || "") + "</p>";
    document.querySelectorAll("input[name=gancho]").forEach(function (r) { r.onchange = function () { escolhido = +r.value; }; });
    $("scTitulo").textContent = c.scriptTitle || ""; $("scNota").textContent = c.spokenNote || "";
    var falas = (d.conteudo && d.conteudo.spoken) || {};
    $("scPartes").innerHTML = (c.parts || []).map(function (p, i) {
      return '<div class="ap-parte"><h4>' + (i + 1) + ". " + esc(p[0]) + '</h4><p class="ap-fala" data-n="' + (i + 1) + '">"' + esc(falas[i + 1] || "") + '"</p>' +
        '<div class="ap-det"><b>' + esc(c.ltempo) + "</b><span>" + esc(p[1]) + "</span></div>" +
        '<div class="ap-det"><b>' + esc(c.lcena) + "</b><span>" + esc(p[2]) + "</span></div>" +
        '<div class="ap-det"><b>' + esc(c.lang) + "</b><span>" + esc(p[3]) + "</span></div>" +
        '<div class="ap-det"><b>' + esc(c.ltela) + "</b><span>" + esc(p[4]) + "</span></div></div>";
    }).join("");
    document.querySelectorAll(".ap-fala").forEach(function (e) {
      e.onclick = function () { if (d.status === "Aprovado") return; $("boxComentar").hidden = false; $("txComentar").dataset.trecho = e.dataset.n; $("txComentar").value = "[" + e.dataset.n + "] "; $("txComentar").focus(); };
    });
    $("btnComentar").textContent = u.bComentar; $("btnAprovar").textContent = u.bAprovar;
    $("txComentar").placeholder = u.ph; $("btnEnviarComentario").textContent = u.bEnviar; $("btnConfirmarAprovacao").textContent = u.confirmar;
    var aprovado = d.status === "Aprovado";
    $("btnComentar").disabled = aprovado; $("btnAprovar").disabled = aprovado;
    var selo = $("rBadge"); selo.textContent = aprovado ? u.appr : (d.status === "Com comentários" ? u.coment : u.pend); selo.className = "ap-selo" + (aprovado ? " ok" : "");
    var st = $("stAprovado"); st.hidden = !aprovado; if (aprovado) st.textContent = u.aprovadoMsg(d.aprovado_por, d.gancho_escolhido, quando(d.aprovado_em));
    desenharFios();
    $("refTitulo").textContent = c.refs || "";
    $("brTitulo").textContent = (c.brandT || "") + ": " + (c.brandH || ""); $("brLista").innerHTML = (c.briefL || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join(""); $("brPron").textContent = c.pron || "";
    $("cumpreTitulo").textContent = c.meetsH || ""; $("cumpreLista").innerHTML = (c.meetsL || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    $("podeTitulo").textContent = c.can || ""; $("podeLista").innerHTML = (c.canL || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    $("naoTitulo").textContent = c.cant || ""; $("naoLista").innerHTML = (c.cantL || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    $("rodape").textContent = c.foot || "";
  }

  function desenharFios() {
    var u = UI[lang], resp = (dados && dados.respostas) || [];
    var raizes = resp.filter(function (x) { return x.tipo === "comentario" || x.tipo === "aprovacao" || !x.responde_a; });
    var aberto = {}; document.querySelectorAll(".ap-caixa-resp:not([hidden])").forEach(function (b) { aberto[b.dataset.id] = b.querySelector("textarea").value; });
    var foco = document.activeElement && document.activeElement.closest && document.activeElement.closest("#lista");
    if (foco) return;
    function linha(x) { var ehEve = /^evelyn/i.test(x.autor || ""); return "<small>" + esc(x.autor || "?") + (ehEve ? ' <span class="ap-criadora">' + esc(u.criadora) + "</span>" : "") + " · " + esc(quando(x.criado_em)) + (x.trecho ? " · " + esc(u.parte) + " " + x.trecho : "") + "</small><br>" + esc(x.texto || ""); }
    $("lista").innerHTML = raizes.length ? "<h3>" + esc(u.comentarios) + "</h3>" + raizes.map(function (x) {
      var filhos = resp.filter(function (y) { return y.responde_a === x.id; });
      return '<div class="ap-fio">' + linha(x) + filhos.map(function (y) { return '<div class="ap-fio ap-resp">' + linha(y) + "</div>"; }).join("") +
        (x.tipo === "comentario" && dados.status !== "Aprovado" ? '<br><button class="ap-btn ap-rbtn" data-id="' + esc(x.id) + '" style="padding:5px 12px;font-size:13px">' + esc(u.responder) + '</button><div class="ap-caixa ap-caixa-resp" data-id="' + esc(x.id) + '" hidden><textarea rows="2" maxlength="2000" placeholder="' + esc(u.respPh) + '"></textarea><button class="ap-btn ap-primario ap-renv" data-id="' + esc(x.id) + '">' + esc(u.bEnviar) + "</button></div>" : "") + "</div>";
    }).join("") : "";
    document.querySelectorAll(".ap-rbtn").forEach(function (b) { b.onclick = function () { var bx = b.parentNode.querySelector(".ap-caixa-resp"); bx.hidden = !bx.hidden; }; });
    document.querySelectorAll(".ap-renv").forEach(function (b) { b.onclick = function () { enviarResposta(b.dataset.id, b.parentNode.querySelector("textarea").value); }; });
  }

  async function chamar(nome, args) {
    var r = await window.banco.rpc(nome, args);
    if (r.error) throw r.error;
    return r.data;
  }
  async function recarregar() { try { dados = await abrir(); desenhar(); } catch (e) {} }

  async function enviarResposta(id, texto) {
    texto = (texto || "").trim(); if (!texto) return;
    try { await chamar("aprovacao_comentar", { p_token: token, p_aprovador: pessoa.id, p_texto: texto, p_trecho: null, p_responde_a: id }); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); await recarregar(); }
    catch (e) { aviso("stMsg", traduzErro(e), true); }
  }

  function ligar() {
    document.querySelectorAll(".ap-lang button").forEach(function (b) { b.onclick = function () { lang = b.dataset.l; try { localStorage.setItem("ap-lang", lang); } catch (e) {} desenhar(); }; });
    $("btnComentar").onclick = function () { $("boxComentar").hidden = !$("boxComentar").hidden; $("boxAprovar").hidden = true; delete $("txComentar").dataset.trecho; };
    $("btnAprovar").onclick = function () {
      var c = conteudoLang();
      if (escolhido === null) { aviso("stMsg", UI[lang].escolha, true); return; }
      aviso("stMsg", ""); $("boxComentar").hidden = true; $("boxAprovar").hidden = false;
      $("txAprovar").textContent = UI[lang].txAprovar(c.hooks[escolhido][0]);
    };
    $("btnEnviarComentario").onclick = async function () {
      var t = $("txComentar").value.trim(); if (!t) return;
      var trecho = $("txComentar").dataset.trecho ? parseInt($("txComentar").dataset.trecho, 10) : null;
      this.disabled = true;
      try { await chamar("aprovacao_comentar", { p_token: token, p_aprovador: pessoa.id, p_texto: t, p_trecho: trecho, p_responde_a: null }); $("txComentar").value = ""; $("boxComentar").hidden = true; aviso("stMsg", UI[lang].enviado, false); await recarregar(); }
      catch (e) { aviso("stMsg", traduzErro(e), true); }
      this.disabled = false;
    };
    $("btnConfirmarAprovacao").onclick = async function () {
      var c = (dados.conteudo.i18n.pt || conteudoLang()); this.disabled = true;
      try { await chamar("aprovacao_aprovar", { p_token: token, p_aprovador: pessoa.id, p_gancho: c.hooks[escolhido][0] }); $("boxAprovar").hidden = true; aviso("stMsg", ""); await recarregar(); }
      catch (e) { aviso("stMsg", traduzErro(e), true); }
      this.disabled = false;
    };
    $("formEntrar").onsubmit = async function (ev) {
      ev.preventDefault(); $("enBtn").disabled = true;
      try {
        var id = await chamar("aprovacao_entrar", { p_token: token, p_nome: $("enNome").value, p_empresa: $("enEmpresa").value });
        pessoa = { id: id, nome: $("enNome").value.trim() }; dados = await abrir(); mostrarPagina();
      } catch (e) { aviso("apErro", traduzErro(e), true); }
      $("enBtn").disabled = false;
    };
  }

  function ligarLogin() {
    $("lgTroca").onclick = function () { criando = !criando; aviso("lgMsg", ""); desenhar(); };
    $("formLogin").onsubmit = async function (ev) {
      ev.preventDefault(); var u = UI[lang]; aviso("lgMsg", "");
      var email = $("lgEmail").value.trim(), senha = $("lgSenha").value;
      if (senha.length < 8) { aviso("lgMsg", u.lgSenhaCurta, true); return; }
      $("lgBtn").disabled = true;
      try {
        var r;
        if (criando) {
          r = await window.banco.auth.signUp({ email: email, password: senha });
          if (r.error) { aviso("lgMsg", /already|registered/i.test(r.error.message) ? u.lgJaExiste : u.erroGenerico, true); $("lgBtn").disabled = false; return; }
          if (r.data && r.data.user && r.data.user.identities && r.data.user.identities.length === 0) { aviso("lgMsg", u.lgJaExiste, true); $("lgBtn").disabled = false; return; }
          if (!r.data.session) { aviso("lgMsg", u.lgConfirme, false); $("lgBtn").disabled = false; return; }
        } else {
          r = await window.banco.auth.signInWithPassword({ email: email, password: senha });
          if (r.error) { aviso("lgMsg", u.lgErro, true); $("lgBtn").disabled = false; return; }
        }
        $("lgSenha").value = "";
        await depoisDoLogin();
      } catch (e) { aviso("lgMsg", u.falha, true); }
      $("lgBtn").disabled = false;
    };
  }

  async function depoisDoLogin() {
    $("apLogin").hidden = true;
    try { dados = await abrir(); } catch (e) { aviso("apErro", UI[lang].falha, true); return; }
    if (!dados) { aviso("apErro", UI[lang].invalido, true); return; }
    if (dados.meu_aprovador) { pessoa = { id: dados.meu_aprovador }; mostrarPagina(); }
    else { $("apEntrar").hidden = false; desenhar(); }
  }

  function mostrarPagina() {
    $("apEntrar").hidden = true; $("apPagina").hidden = false; aviso("apErro", "");
    desenhar();
    timer = setInterval(recarregar, 20000);
  }

  async function iniciar() {
    ligar(); ligarLogin(); desenhar();
    aviso("apCarregando", "");
    if (!token) { aviso("apErro", UI[lang].invalido, true); return; }
    var sessao = null;
    try { var g = await window.banco.auth.getSession(); sessao = g && g.data && g.data.session; } catch (e) {}
    if (!sessao) { $("apCarregando").hidden = true; $("apLogin").hidden = false; desenhar(); return; }
    $("apCarregando").hidden = true;
    await depoisDoLogin();
  }
  iniciar();
})();
