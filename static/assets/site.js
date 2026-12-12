(function () {
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Por onde começar
  var dados = window.ESCOLHAS || {};
  var botoes = document.querySelectorAll('.opcao');
  var caixa = document.getElementById('resposta');
  if (caixa && botoes.length) {
    var titulo = caixa.querySelector('.resposta__titulo');
    var texto = caixa.querySelector('.resposta__texto');
    var link = caixa.querySelector('.resposta__link');
    botoes.forEach(function (b) {
      b.addEventListener('click', function () {
        var d = dados[b.dataset.k];
        if (!d) return;
        botoes.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var primeira = caixa.hidden;
        titulo.textContent = d.titulo;
        texto.textContent = d.texto;
        link.href = d.link;
        caixa.hidden = false;
        if (calmo || !caixa.animate) return;
        if (primeira) {
          caixa.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
            { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
        } else {
          [titulo, texto].forEach(function (el, i) {
            el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
              { duration: 300, delay: i * 60, easing: 'ease-out', fill: 'backwards' });
          });
        }
      });
    });
  }

  // Linhas dos atendimentos se desenham ao aparecer
  var lista = document.querySelector('.servicos');
  if (lista) {
    if (calmo || !('IntersectionObserver' in window)) {
      lista.classList.add('visivel');
    } else {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) { lista.classList.add('visivel'); obs.disconnect(); }
        });
      }, { threshold: 0.2 });
      obs.observe(lista);
    }
  }
})();
