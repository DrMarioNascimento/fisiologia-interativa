/* Ampliar a bancada sem instalar o site nem exigir orientação específica.
   Usa a API nativa onde disponível. Sem suporte nativo, amplia o palco
   dentro da área disponível da página, mantendo um controle de saída.
   Incluir como script clássico antes dos módulos da bancada. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  const simbolos = document.createElement('style');
  simbolos.textContent = `:is(button#fullscreen,button#telaCheia,button#exitFullscreen,button.sair-tela-cheia-simulada){--fi-screen-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M15%203h6v6m-12%2012H3v-6M21%203l-7%207M3%2021l7-7%22%2F%3E%3C%2Fsvg%3E");}
:is(button#fullscreen,button#telaCheia)[aria-pressed="true"],button#exitFullscreen,button.sair-tela-cheia-simulada{--fi-screen-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M21%203l-7%207m0-6v6h6M3%2021l7-7m0%206v-6H4%22%2F%3E%3C%2Fsvg%3E");}
:is(button#fullscreen,button#telaCheia,button#exitFullscreen,button.sair-tela-cheia-simulada)::before{content:"";display:inline-block;width:1.08em;height:1.08em;margin-inline-end:.4em;vertical-align:-.15em;background:currentColor;-webkit-mask:var(--fi-screen-icon) center/contain no-repeat;mask:var(--fi-screen-icon) center/contain no-repeat;}`;
  (document.head || raiz).appendChild(simbolos);
  function atualizarRotulos() {
    const ativa=Boolean(document.fullscreenElement||document.webkitFullscreenElement);
    for(const botao of document.querySelectorAll('button#fullscreen,button#telaCheia')){
      botao.setAttribute('aria-pressed', String(ativa));
      botao.setAttribute('aria-label', ativa?'Sair da tela cheia':'Tela cheia');
    }
    for(const botao of document.querySelectorAll('button#exitFullscreen')){
      botao.setAttribute('aria-label','Sair da tela cheia');
    }
  }
  document.addEventListener('fullscreenchange',atualizarRotulos);
  document.addEventListener('webkitfullscreenchange',atualizarRotulos);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',atualizarRotulos,{once:true});
  else atualizarRotulos();

  var forcar = false;
  try { forcar = new URLSearchParams(location.search).has('telacheiasimulada'); } catch (e) {}
  var nativa = typeof raiz.requestFullscreen === 'function' && document.fullscreenEnabled !== false;
  if (nativa && !forcar) return;

  var atual = null, sair = null;
  var estilo = document.createElement('style');
  estilo.textContent =
    '.tela-cheia-simulada{position:fixed!important;inset:0!important;left:0!important;top:0!important;width:100vw!important;' +
    'height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;min-height:0!important;' +
    'margin:0!important;border-radius:0!important;border:0!important;z-index:2147483000!important;box-sizing:border-box!important;' +
    'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)!important}' +
    'html.com-tela-cheia-simulada,html.com-tela-cheia-simulada body{overflow:hidden!important;overscroll-behavior:none}' +
    '.sair-tela-cheia-simulada{position:fixed;z-index:2147483001;top:max(10px,env(safe-area-inset-top));' +
    'right:max(10px,env(safe-area-inset-right));min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #ffffff55;' +
    'background:linear-gradient(#2c4b5e,#152c3a);color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer;' +
    'box-shadow:inset 0 2px 0 #ffffff30,0 4px 0 #07141c,0 8px 16px #0006;touch-action:manipulation}' +
    '.sair-tela-cheia-simulada:active{transform:translateY(3px);box-shadow:inset 0 1px 0 #ffffff30,0 1px 0 #07141c}';
  (document.head || raiz).appendChild(estilo);

  function avisar() {
    document.dispatchEvent(new Event('fullscreenchange', { bubbles: true }));
    window.dispatchEvent(new Event('resize'));
  }
  try {
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: function () { return atual; } });
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, get: function () { return true; } });
  } catch (e) { return; }

  function botaoSair() {
    if (sair) return sair;
    sair = document.createElement('button');
    sair.type = 'button'; sair.className = 'sair-tela-cheia-simulada'; sair.textContent = 'Sair da tela cheia';
    sair.setAttribute('aria-label', 'Sair da tela cheia');
    sair.addEventListener('click', function (e) { e.stopPropagation(); document.exitFullscreen(); });
    return sair;
  }

  Element.prototype.requestFullscreen = function () {
    if (atual && atual !== this) atual.classList.remove('tela-cheia-simulada');
    atual = this;
    this.classList.add('tela-cheia-simulada');
    raiz.classList.add('com-tela-cheia-simulada');
    /* Se o botão que pediu a tela cheia está dentro do palco, ele mesmo vira "Reduzir";
       senão, um botão próprio de saída fica visível. */
    var origem = document.activeElement;
    if (!(origem && this.contains(origem))) document.body.appendChild(botaoSair());
    try { window.scrollTo(0, 0); } catch (e) {}
    setTimeout(avisar, 0);
    return Promise.resolve();
  };
  document.exitFullscreen = function () {
    if (atual) {
      atual.classList.remove('tela-cheia-simulada');
      atual = null;
      raiz.classList.remove('com-tela-cheia-simulada');
      if (sair && sair.parentNode) sair.parentNode.removeChild(sair);
      setTimeout(avisar, 0);
    }
    return Promise.resolve();
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && atual) document.exitFullscreen(); });
})();
