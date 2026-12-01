/* auth.js - login, cadastro e recuperação de senha (versão local, sem servidor) */
(function () {
  "use strict";

  var CHAVE_USUARIOS = "usuarios";
  var CHAVE_SESSAO = "sessao";
  var destinoPendente = null;

  function ler(chave, padrao) {
    try {
      var valor = JSON.parse(localStorage.getItem(chave));
      return valor == null ? padrao : valor;
    } catch (e) {
      return padrao;
    }
  }

  function gravar(chave, valor) {
    localStorage.setItem(chave, JSON.stringify(valor));
  }

  function bytesParaHex(bytes) {
    return Array.from(new Uint8Array(bytes)).map(function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  }

  function gerarSal() {
    var bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return bytesParaHex(bytes);
  }

  function gerarHash(senha, sal) {
    if (!window.crypto || !crypto.subtle) {
      return Promise.reject(new Error("indisponivel"));
    }
    var dados = new TextEncoder().encode(sal + senha);
    return crypto.subtle.digest("SHA-256", dados).then(bytesParaHex);
  }

  function emailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function normalizar(email) {
    return email.trim().toLowerCase();
  }

  function usuarioAtual() {
    return ler(CHAVE_SESSAO, null);
  }

  function sair() {
    localStorage.removeItem(CHAVE_SESSAO);
    atualizarCabecalho();
  }

  function atualizarCabecalho() {
    var usuario = usuarioAtual();

    document.querySelectorAll('.menu-usuario a[href="minha-conta.html"]').forEach(function (link) {
      var lbl = link.querySelector(".nav-label"); if (lbl) { lbl.textContent = usuario ? "Olá, " + usuario.nome.split(" ")[0] : "Minha Conta"; } else { link.textContent = usuario ? "Olá, " + usuario.nome.split(" ")[0] : "Minha Conta"; }
    });

    document.querySelectorAll(".menu-usuario").forEach(function (nav) {
      var existente = nav.querySelector(".link-sair");
      if (usuario && !existente) {
        var sairLink = document.createElement("a");
        sairLink.href = "#";
        sairLink.className = "link-sair";
        sairLink.textContent = "Sair";
        sairLink.addEventListener("click", function (e) {
          e.preventDefault();
          sair();
          if (window.location.pathname.indexOf("minha-conta.html") !== -1) {
            window.location.href = "index.html";
          }
        });
        nav.appendChild(sairLink);
      } else if (!usuario && existente) {
        existente.remove();
      }
    });
  }

  var modal = document.createElement("div");
  modal.className = "auth-fundo";
  modal.hidden = true;
  modal.innerHTML =
    '<div class="auth-janela" role="dialog" aria-modal="true" aria-label="Acesso à conta">' +
      '<button type="button" class="auth-fechar" aria-label="Fechar">✕</button>' +
      '<p class="auth-marca">Martins Essence</p>' +

      '<form class="auth-painel" data-painel="login" novalidate>' +
        '<h2>Entrar</h2>' +
        '<p class="auth-sub">Entre para acessar sua conta e detalhes.</p>' +
        '<label for="login-email">E-mail</label>' +
        '<input type="email" id="login-email" autocomplete="email">' +
        '<label for="login-senha">Senha</label>' +
        '<input type="password" id="login-senha" autocomplete="current-password">' +
        '<p class="auth-msg" role="alert"></p>' +
        '<button type="submit" class="auth-btn">Entrar</button>' +
        '<button type="button" class="auth-link" data-ir="esqueci">Esqueci a senha</button>' +
        '<p class="auth-troca">Ainda não tem conta? ' +
          '<button type="button" class="auth-link" data-ir="cadastro">Criar uma conta</button></p>' +
      '</form>' +

      '<form class="auth-painel" data-painel="cadastro" novalidate hidden>' +
        '<h2>Criar uma conta</h2>' +
        '<p class="auth-sub">Leva menos de um minuto.</p>' +
        '<label for="cad-nome">Nome completo</label>' +
        '<input type="text" id="cad-nome" autocomplete="name">' +
        '<label for="cad-email">E-mail</label>' +
        '<input type="email" id="cad-email" autocomplete="email">' +
        '<label for="cad-senha">Senha (mínimo 6 caracteres)</label>' +
        '<input type="password" id="cad-senha" autocomplete="new-password">' +
        '<label for="cad-senha2">Confirmar senha</label>' +
        '<input type="password" id="cad-senha2" autocomplete="new-password">' +
        '<p class="auth-msg" role="alert"></p>' +
        '<button type="submit" class="auth-btn">Criar conta</button>' +
        '<p class="auth-troca">Já tem conta? ' +
          '<button type="button" class="auth-link" data-ir="login">Entrar</button></p>' +
      '</form>' +

      '<form class="auth-painel" data-painel="esqueci" novalidate hidden>' +
        '<h2>Esqueci a senha</h2>' +
        '<p class="auth-sub">Informe seu e-mail e escolha uma nova senha.</p>' +
        '<label for="esq-email">E-mail</label>' +
        '<input type="email" id="esq-email" autocomplete="email">' +
        '<label for="esq-senha">Nova senha (mínimo 6 caracteres)</label>' +
        '<input type="password" id="esq-senha" autocomplete="new-password">' +
        '<label for="esq-senha2">Confirmar nova senha</label>' +
        '<input type="password" id="esq-senha2" autocomplete="new-password">' +
        '<p class="auth-msg" role="alert"></p>' +
        '<button type="submit" class="auth-btn">Redefinir senha</button>' +
        '<p class="auth-troca"><button type="button" class="auth-link" data-ir="login">Voltar ao login</button></p>' +
      '</form>' +
    '</div>';
  document.body.appendChild(modal);

  function painel(nome) {
    return modal.querySelector('[data-painel="' + nome + '"]');
  }

  function mensagem(form, texto, sucesso) {
    var p = form.querySelector(".auth-msg");
    p.textContent = texto;
    p.className = "auth-msg" + (sucesso ? " ok" : "");
  }

  function mostrarPainel(nome) {
    modal.querySelectorAll(".auth-painel").forEach(function (f) {
      f.hidden = f.getAttribute("data-painel") !== nome;
      mensagem(f, "", false);
    });
    var campo = painel(nome).querySelector("input");
    if (campo) campo.focus();
  }

  function abrir(destino) {
    destinoPendente = destino || null;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    mostrarPainel("login");
  }

  function fechar() {
    modal.hidden = true;
    document.body.style.overflow = "";
    destinoPendente = null;
  }

  function iniciarSessao(usuario) {
    gravar(CHAVE_SESSAO, { nome: usuario.nome, email: usuario.email });

    var contaAtual = ler("conta", {});
    if (!contaAtual.nome) contaAtual.nome = usuario.nome;
    if (!contaAtual.email) contaAtual.email = usuario.email;
    gravar("conta", contaAtual);

    atualizarCabecalho();

    var destino = destinoPendente;
    fechar();

    if (!destino) return;

    var urlDestino = new URL(destino, window.location.href);
    var urlAtual = new URL(window.location.href);
    var mesmaPagina =
      urlDestino.origin + urlDestino.pathname + urlDestino.search ===
      urlAtual.origin + urlAtual.pathname + urlAtual.search;

    if (!mesmaPagina) {
      window.location.href = urlDestino.href;
    } else if (document.getElementById("form-conta")) {
      window.location.reload();
    }
  }

  var MSG_NAVEGADOR = "Não foi possível concluir neste navegador. Abra o site por um endereço seguro (https ou Live Server).";

  painel("login").addEventListener("submit", async function (e) {
    e.preventDefault();
    var form = e.currentTarget;
    var email = normalizar(form.querySelector("#login-email").value);
    var senha = form.querySelector("#login-senha").value;

    if (!email || !senha) return mensagem(form, "Preencha o e-mail e a senha.");

    var usuarios = ler(CHAVE_USUARIOS, {});
    var usuario = Object.prototype.hasOwnProperty.call(usuarios, email) ? usuarios[email] : null;

    try {
      if (!usuario) return mensagem(form, "E-mail ou senha incorretos.");
      var hash = await gerarHash(senha, usuario.sal);
      if (hash !== usuario.hash) return mensagem(form, "E-mail ou senha incorretos.");
      iniciarSessao(usuario);
    } catch (err) {
      mensagem(form, MSG_NAVEGADOR);
    }
  });

  painel("cadastro").addEventListener("submit", async function (e) {
    e.preventDefault();
    var form = e.currentTarget;
    var nome = form.querySelector("#cad-nome").value.trim();
    var email = normalizar(form.querySelector("#cad-email").value);
    var senha = form.querySelector("#cad-senha").value;
    var senha2 = form.querySelector("#cad-senha2").value;

    if (nome.length < 2) return mensagem(form, "Informe seu nome completo.");
    if (!emailValido(email)) return mensagem(form, "Informe um e-mail válido.");
    if (senha.length < 6) return mensagem(form, "A senha precisa ter pelo menos 6 caracteres.");
    if (senha !== senha2) return mensagem(form, "As senhas não são iguais.");

    var usuarios = ler(CHAVE_USUARIOS, {});
    if (Object.prototype.hasOwnProperty.call(usuarios, email)) {
      return mensagem(form, "Já existe uma conta com esse e-mail.");
    }

    try {
      var sal = gerarSal();
      var hash = await gerarHash(senha, sal);
      var usuario = { nome: nome, email: email, sal: sal, hash: hash };
      usuarios[email] = usuario;
      gravar(CHAVE_USUARIOS, usuarios);
      iniciarSessao(usuario);
    } catch (err) {
      mensagem(form, MSG_NAVEGADOR);
    }
  });

  painel("esqueci").addEventListener("submit", async function (e) {
    e.preventDefault();
    var form = e.currentTarget;
    var email = normalizar(form.querySelector("#esq-email").value);
    var senha = form.querySelector("#esq-senha").value;
    var senha2 = form.querySelector("#esq-senha2").value;

    if (!emailValido(email)) return mensagem(form, "Informe um e-mail válido.");
    if (senha.length < 6) return mensagem(form, "A senha precisa ter pelo menos 6 caracteres.");
    if (senha !== senha2) return mensagem(form, "As senhas não são iguais.");

    var usuarios = ler(CHAVE_USUARIOS, {});
    if (!Object.prototype.hasOwnProperty.call(usuarios, email)) {
      return mensagem(form, "Não encontramos uma conta com esse e-mail.");
    }

    try {
      var usuario = usuarios[email];
      usuario.sal = gerarSal();
      usuario.hash = await gerarHash(senha, usuario.sal);
      usuarios[email] = usuario;
      gravar(CHAVE_USUARIOS, usuarios);

      mostrarPainel("login");
      var login = painel("login");
      login.querySelector("#login-email").value = email;
      login.querySelector("#login-senha").focus();
      mensagem(login, "Senha redefinida! Entre com a nova senha.", true);
    } catch (err) {
      mensagem(form, MSG_NAVEGADOR);
    }
  });

  modal.addEventListener("click", function (e) {
    if (e.target === modal || e.target.classList.contains("auth-fechar")) fechar();

    var ir = e.target.getAttribute("data-ir");
    if (ir) mostrarPainel(ir);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) fechar();
  });

  document.addEventListener("click", function (e) {
    if (usuarioAtual()) return;

    var alvo = e.target.closest("a.produto, .menu-usuario a[href='minha-conta.html']");
    if (alvo) {
      e.preventDefault();
      abrir(alvo.href);
    }
  });

  atualizarCabecalho();

  window.Auth = { abrir: abrir, sair: sair, usuarioAtual: usuarioAtual };
})();
