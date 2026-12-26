// Mede as variantes no próprio contexto tipográfico. A reserva é um mínimo:
// zoom, fontes maiores ou textos novos ainda podem crescer sem corte.
export function reservaTexto(variantes) {
  const regras = document.createElement('style');
  document.head.append(regras);
  function medir() {
    const grupos = [];
    for (const [seletor, textos] of Object.entries(variantes())) {
      const alvo = document.querySelector(seletor);
      if (!alvo?.offsetWidth) continue;
      const estilo = getComputedStyle(alvo);
      const margem = eixo => ['padding', 'border'].reduce((s, tipo) =>
        s + parseFloat(estilo[tipo + eixo + (tipo === 'border' ? 'Width' : '')]), 0);
      const largura = alvo.getBoundingClientRect().width - margem('Left') - margem('Right');
      const extra = estilo.boxSizing === 'border-box' ? margem('Top') + margem('Bottom') : 0;
      const amostras = [...new Set(textos)].map(html => {
        const amostra = document.createElement('div');
        amostra.setAttribute('aria-hidden','true');
        amostra.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;margin:0;padding:0;border:none';
        amostra.style.width = largura + 'px';
        amostra.style.display = estilo.display === 'grid' ? 'grid' : 'flow-root';
        amostra.style.gap = estilo.gap;
        // As variantes usam os mesmos modelos de apresentação do simulador.
        amostra.innerHTML = html;
        return amostra;
      });
      grupos.push({seletor, alvo, amostras, extra});
    }
    for (const g of grupos) g.alvo.append(...g.amostras);
    const css = grupos.map(({seletor, amostras, extra}) => {
      const altura = Math.max(...amostras.map(a => a.getBoundingClientRect().height));
      return seletor+'{min-height:'+Math.ceil(altura+extra)+'px}';
    });
    for (const g of grupos) for (const a of g.amostras) a.remove();
    regras.textContent = css.join('\n');
  }
  window.addEventListener('resize', medir);
  window.addEventListener('load', medir);
  document.fonts.ready.then(medir);
  return medir;
}
