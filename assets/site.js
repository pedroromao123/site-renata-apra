(function () {
  var dados = window.ESCOLHAS || {};
  var botoes = document.querySelectorAll('.opcao');
  var caixa = document.getElementById('resposta');
  if (!caixa || !botoes.length) return;
  var titulo = caixa.querySelector('.resposta__titulo');
  var texto = caixa.querySelector('.resposta__texto');
  var link = caixa.querySelector('.resposta__link');
  botoes.forEach(function (b) {
    b.addEventListener('click', function () {
      var d = dados[b.dataset.k];
      if (!d) return;
      botoes.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      titulo.textContent = d.titulo;
      texto.textContent = d.texto;
      link.href = d.link;
      caixa.hidden = false;
    });
  });
})();
