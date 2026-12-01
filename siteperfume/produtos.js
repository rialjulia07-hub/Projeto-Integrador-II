/* produtos.js - Catálogo centralizado da Martins Essence */
window.PRODUTOS = {
  "sabah-al-ward": {
    id: "sabah-al-ward",
    nome: "Sabah Al Ward EDP 100ml",
    marca: "Al Wataniah",
    categoria: "Femininos",
    pagina: "feminino.html",
    preco: 259.99,
    volume: "100 ml",
    concentracao: "Eau de Parfum (EDP)",
    imagens: ["img/sabah-al-ward.jpg"],
    descricao: "O mais desejado. Uma fragrância floral oriental envolvente que combina notas frescas e adocicadas com elegância marcante."
  },
  "thahaani": {
    id: "thahaani",
    nome: "Al Wataniah Thahaani EDP 100ml",
    marca: "Al Wataniah",
    categoria: "Unissex",
    pagina: "unissex.html",
    preco: 299.90,
    volume: "100 ml",
    concentracao: "Eau de Parfum (EDP)",
    imagens: ["img/wataniah-thahaani.webp"],
    descricao: "O melhor dos dois mundos. Sofisticação equilibrada com acordes ambarados e florais para qualquer ocasião."
  },
  "oud-mystery": {
    id: "oud-mystery",
    nome: "Al Wataniah Oud Mystery Intense EDP 100ml",
    marca: "Al Wataniah",
    categoria: "Masculinos",
    pagina: "masculino.html",
    preco: 329.99,
    volume: "100 ml",
    concentracao: "Eau de Parfum (EDP)",
    imagens: ["img/oud-mystery.webp"],
    descricao: "O mistério do ouro. Intenso, amadeirado e especiado, feito para deixar presença por onde passa."
  },
  "amber-rouge": {
    id: "amber-rouge",
    nome: "Orientica Amber Rouge EDP 80ml",
    marca: "Orientica",
    categoria: "Unissex",
    pagina: "unissex.html",
    preco: 549.99,
    volume: "80 ml",
    concentracao: "Eau de Parfum (EDP)",
    imagens: ["img/amber-rouge.webp"],
    descricao: "O aroma da sedução. Notas luxuosas de açafrão, jasmim e âmbar cinzento com altíssima fixação."
  },
  "khamrah": {
    id: "khamrah",
    nome: "Lattafa Khamrah EDP 100ml",
    marca: "Lattafa",
    categoria: "Unissex",
    pagina: "unissex.html",
    preco: 299.99,
    volume: "100 ml",
    concentracao: "Eau de Parfum (EDP)",
    imagens: ["img/khamrah.png"],
    descricao: "O aroma da paixão. Especiarias quentes, canela, tâmara e baunilha em uma assinatura inesquecível."
  },
  "fakhar-gold": {
    id: "fakhar-gold",
    nome: "Lattafa Fakhar Gold EDP 100ml",
    marca: "Lattafa",
    categoria: "Masculinos",
    pagina: "masculino.html",
    preco: 199.99,
    volume: "100 ml",
    concentracao: "Eau de Parfum (EDP)",
    imagens: ["img/fakhar-gold.webp"],
    descricao: "O aroma do ouro. Vibrante e moderno, unindo frescor aromático com fundo amadeirado quente."
  },
  "oud-sublime": {
    id: "oud-sublime",
    nome: "Lattafa Bade'e Al Oud Sublime EDP 100ml",
    marca: "Lattafa",
    categoria: "Femininos",
    pagina: "feminino.html",
    preco: 499.99,
    volume: "100 ml",
    concentracao: "Eau de Parfum (EDP)",
    imagens: ["img/oud-sublime.png"],
    descricao: "O aroma da sublimeza. Frutado suculento com rosa, ameixa e um toque sofisticado de musgo e baunilha."
  },
  "emaan": {
    id: "emaan",
    nome: "Lattafa Emaan EDP 100ml",
    marca: "Lattafa",
    categoria: "Femininos",
    pagina: "feminino.html",
    preco: 249.99,
    volume: "100 ml",
    concentracao: "Eau de Parfum (EDP)",
    imagens: ["img/emaan.webp"],
    descricao: "O aroma da beleza. Flores brancas radiantes envoltas em baunilha cremosa e almíscar suave."
  },
  "fakhar-rosa": {
    id: "fakhar-rosa",
    nome: "Arabic Collection Fakhar Rosa 25ml",
    marca: "Arabic Collection",
    categoria: "Femininos",
    pagina: "feminino.html",
    preco: 79.99,
    volume: "25 ml",
    concentracao: null,
    imagens: ["img/fakhar-rosa.webp"],
    descricao: "O aroma da paixão em versão prática de 25ml, ideal para levar na bolsa no dia a dia."
  },
  "kenz-al-malik": {
    id: "kenz-al-malik",
    nome: "Al Wataniah Kenz Al Malik 100ml",
    marca: "Al Wataniah",
    categoria: "Masculinos",
    pagina: "masculino.html",
    preco: 199.99,
    volume: "100 ml",
    concentracao: null,
    imagens: ["img/al-malik.webp"],
    descricao: "O aroma do poder. Cítrico amadeirado nobre e refinado para homens de atitude."
  }
};

window.formatarPreco = function (valor) {
  return "R$ " + Number(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};
