/* filtros.js - Filtro unificado dos catálogos */
document.addEventListener("DOMContentLoaded", function () {
  var campo = document.getElementById("campo-busca");
  var produtos = document.querySelectorAll(".produto");
  var marcas = document.querySelectorAll(".filtro-marca");
  var precos = document.querySelectorAll(".filtro-preco");
  var btnLimpar = document.getElementById("btn-limpar-filtros");
  var avisoVazio = document.getElementById("sem-resultados");

  function aplicarFiltros() {
    var termo = campo ? campo.value.toLowerCase().trim() : "";
    var marcasAtivas = Array.from(marcas)
      .filter(function (m) { return m.checked; })
      .map(function (m) { return m.value; });
    var precosAtivos = Array.from(precos)
      .filter(function (p) { return p.checked; });

    var visiveis = 0;

    produtos.forEach(function (produto) {
      var nome = produto.querySelector(".nome").textContent.toLowerCase();
      var marca = produto.dataset.marca;
      var preco = parseFloat(produto.dataset.preco);

      var passaBusca = nome.includes(termo) || marca.toLowerCase().includes(termo);
      var passaMarca = marcasAtivas.length === 0 || marcasAtivas.includes(marca);
      var passaPreco = precosAtivos.length === 0 || precosAtivos.some(function (p) {
        return preco >= parseFloat(p.dataset.min) && preco <= parseFloat(p.dataset.max);
      });

      var mostrar = passaBusca && passaMarca && passaPreco;
      produto.style.display = mostrar ? "" : "none";
      if (mostrar) visiveis++;
    });

    if (avisoVazio) {
      avisoVazio.hidden = visiveis > 0;
    }
  }

  if (campo) campo.addEventListener("input", aplicarFiltros);
  marcas.forEach(function (m) { m.addEventListener("change", aplicarFiltros); });
  precos.forEach(function (p) { p.addEventListener("change", aplicarFiltros); });

  if (btnLimpar) {
    btnLimpar.addEventListener("click", function () {
      if (campo) campo.value = "";
      marcas.forEach(function (m) { m.checked = false; });
      precos.forEach(function (p) { p.checked = false; });
      aplicarFiltros();
    });
  }

  aplicarFiltros();
});
