/* Mede só ao mudar a largura, a fonte ou o cenário. Nunca a cada quadro. */
window.reservarFases = function (opcoes) {
  function medir() {
    const cartoes = opcoes().map(([alvo, textos]) => ({
      alvo, textos, largura: getComputedStyle(alvo).width
    }));
    for (const item of cartoes) {
      const { alvo, textos, largura } = item;
      const amostra = item.amostra = alvo.cloneNode(false);
      amostra.removeAttribute('id');
      amostra.setAttribute('aria-hidden', 'true');
      amostra.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;inset:0 auto auto 0;min-height:0;width:' + largura;
      for (const [titulo, descricao] of textos) {
        const nome = document.createElement('span');
        const detalhe = document.createElement('small');
        nome.style.gridArea = '1 / 1';
        detalhe.style.gridArea = '2 / 1';
        if (window.semanticHTML) nome.innerHTML = semanticHTML(titulo);
        else nome.textContent = titulo;
        if (item.alvo.dataset.ions && window.semanticHTML) detalhe.innerHTML = semanticHTML(descricao);
        else detalhe.textContent = descricao;
        amostra.append(nome, detalhe);
      }
      alvo.after(amostra);
    }
    const medidas = cartoes.map(({amostra}) => getComputedStyle(amostra).gridTemplateRows.split(' '));
    cartoes.forEach(({alvo, amostra}, i) => {
      amostra.remove();
      const [titulo, descricao] = medidas[i];
      alvo.style.setProperty('--titulo', titulo);
      alvo.style.setProperty('--descricao', descricao);
    });
  }
  document.addEventListener('DOMContentLoaded', medir, { once: true });
  window.addEventListener('resize', medir);
  document.fonts?.addEventListener('loadingdone', medir);
  document.addEventListener('change', medir);
  document.addEventListener('click', e => {
    if (e.target.closest('[data-state],[data-preset]')) medir();
  });
};
