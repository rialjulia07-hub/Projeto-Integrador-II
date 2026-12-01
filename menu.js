/* menu.js - Navegação unificada, busca global, contadores e favoritos nos cards */
document.addEventListener("DOMContentLoaded", function () {
  var menu = document.getElementById("menu-lateral");
  var fundo = document.getElementById("fundo-menu");
  var btnAbrir = document.getElementById("abrir-menu");
  var btnFechar = document.getElementById("fechar-menu");

  /* 1. Padroniza os links do menu lateral e destaca a página atual */
  if (menu) {
    var nav = menu.querySelector("nav");
    if (nav) {
      var paginaAtual = window.location.pathname.split("/").pop() || "index.html";
      nav.innerHTML =
        '<a href="index.html">Home</a>' +
        '<a href="feminino.html">Perfumes Árabes Femininos</a>' +
        '<a href="masculino.html">Perfumes Árabes Masculinos</a>' +
        '<a href="unissex.html">Perfumes Árabes Unissex</a>' +
        '<a href="noticias.html" class="separador">Notícias</a>' +
        '<a href="quem-somos.html">Quem somos?</a>' +
        '<a href="contato.html">Contatos</a>';

      nav.querySelectorAll("a").forEach(function (link) {
        if (link.getAttribute("href") === paginaAtual) {
          link.classList.add("pagina-ativa");
        }
      });
    }
  }

  function abrirMenu() {
    if (!menu || !fundo) return;
    menu.classList.add("aberto");
    fundo.classList.add("ativo");
    menu.setAttribute("aria-hidden", "false");
  }

  function fecharMenu() {
    if (!menu || !fundo) return;
    menu.classList.remove("aberto");
    fundo.classList.remove("ativo");
    menu.setAttribute("aria-hidden", "true");
  }

  if (btnAbrir) btnAbrir.addEventListener("click", abrirMenu);
  if (btnFechar) btnFechar.addEventListener("click", fecharMenu);
  if (fundo) fundo.addEventListener("click", fecharMenu);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") fecharMenu();
  });

  /* 2. Toast elegante para feedback visual */
  var toastEl = document.createElement("div");
  toastEl.className = "toast-aviso";
  document.body.appendChild(toastEl);
  var toastTimer = null;

  window.mostrarToast = function (texto) {
    toastEl.textContent = texto;
    toastEl.classList.add("visivel");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("visivel");
    }, 2200);
  };

  /* 3. Contadores dinâmicos nos ícones do cabeçalho (Favoritos e Sacola/Carrinho) */
  window.atualizarContadoresTopo = function () {
    var favs = JSON.parse(localStorage.getItem("favoritos")) || [];
    var carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    var totalCarrinho = carrinho.reduce(function (acc, item) {
      return acc + (item.qtd || 1);
    }, 0);

    document.querySelectorAll('.menu-usuario a[href="favoritos.html"]').forEach(function (link) {
      var badge = link.querySelector(".badge-contador");
      if (favs.length > 0) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "badge-contador";
          link.appendChild(badge);
        }
        badge.textContent = favs.length;
      } else if (badge) {
        badge.remove();
      }
    });

    document.querySelectorAll('.menu-usuario a[href="carrinho.html"]').forEach(function (link) {
      var badge = link.querySelector(".badge-contador");
      if (totalCarrinho > 0) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "badge-contador";
          link.appendChild(badge);
        }
        badge.textContent = totalCarrinho;
      } else if (badge) {
        badge.remove();
      }
    });
  };

  atualizarContadoresTopo();

  /* 4. Botão de favoritar direto nos cards das vitrines + animação em cascata */
  var cardsProduto = document.querySelectorAll("a.produto");
  cardsProduto.forEach(function (card, index) {
    card.style.animationDelay = Math.min(index * 0.06, 0.45) + "s";

    var href = card.getAttribute("href") || "";
    var match = href.match(/[?&]id=([^&]+)/);
    if (!match) return;
    var prodId = decodeURIComponent(match[1]);

    if (!card.querySelector(".btn-favorito")) {
      var btnFav = document.createElement("button");
      btnFav.type = "button";
      btnFav.className = "btn-favorito";
      btnFav.setAttribute("aria-label", "Favoritar produto");

      function sincronizarCoracao() {
        var favs = JSON.parse(localStorage.getItem("favoritos")) || [];
        var ativo = favs.some(function (f) { return f.id === prodId; });
        btnFav.classList.toggle("ativo", ativo);
        btnFav.textContent = ativo ? "♥" : "♡";
      }

      sincronizarCoracao();

      btnFav.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();

        var favs = JSON.parse(localStorage.getItem("favoritos")) || [];
        var existe = favs.some(function (f) { return f.id === prodId; });

        if (existe) {
          favs = favs.filter(function (f) { return f.id !== prodId; });
          mostrarToast("Removido dos favoritos");
        } else {
          var dadosProd = (window.PRODUTOS && window.PRODUTOS[prodId]) || null;
          var nomeCard = card.querySelector(".nome") ? card.querySelector(".nome").textContent.trim() : "";
          var precoCard = card.querySelector(".preco") ? card.querySelector(".preco").textContent.trim() : "";
          var imgCard = card.querySelector("img") ? card.querySelector("img").getAttribute("src") : "";

          favs.push({
            id: prodId,
            nome: dadosProd ? dadosProd.nome : nomeCard,
            preco: dadosProd && window.formatarPreco ? window.formatarPreco(dadosProd.preco) : precoCard,
            imagem: dadosProd ? dadosProd.imagens[0] : imgCard
          });
          mostrarToast("♥ Adicionado aos favoritos!");
        }

        localStorage.setItem("favoritos", JSON.stringify(favs));
        document.querySelectorAll("a.produto").forEach(function (outroCard) {
          if ((outroCard.getAttribute("href") || "").indexOf("id=" + prodId) !== -1) {
            var b = outroCard.querySelector(".btn-favorito");
            if (b) {
              var agoraAtivo = favs.some(function (f) { return f.id === prodId; });
              b.classList.toggle("ativo", agoraAtivo);
              b.textContent = agoraAtivo ? "♥" : "♡";
            }
          }
        });
        atualizarContadoresTopo();
      });

      card.appendChild(btnFav);
    }
  });

  /* 5. Busca interligada: filtra na página atual se houver produtos/notícias, ou redireciona para a Home com ?q= */
  var formBusca = document.querySelector(".busca");
  var inputBusca = formBusca ? formBusca.querySelector("input") : null;

  if (formBusca && inputBusca) {
    var paramsUrl = new URLSearchParams(window.location.search);
    var termoUrl = paramsUrl.get("q");
    if (termoUrl && !inputBusca.value) {
      inputBusca.value = termoUrl;
      inputBusca.dispatchEvent(new Event("input"));
    }

    formBusca.addEventListener("submit", function (e) {
      e.preventDefault();
      var temVitrineLocal = document.querySelector(".produto") || document.getElementById("feed");
      if (!temVitrineLocal && inputBusca.value.trim()) {
        window.location.href = "index.html?q=" + encodeURIComponent(inputBusca.value.trim());
      }
    });
  }
});
