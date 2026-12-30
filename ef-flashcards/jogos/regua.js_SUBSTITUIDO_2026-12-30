/* Jogos de Aprendizagem em Fisiologia: régua Ação–Dedução.
   Usada pelos flashcards da Educação Física (Tutor EF) e da Fisioterapia.
   Os jogos são listados por tema, e não por número de unidade, porque a ordem
   das unidades muda de um curso para o outro. */
window.JAF = (() => {
  'use strict';
  const pasta = new URL('.', document.currentScript.src);
  const destino = 'https://lab-ra.dragongames.dev.br/';
  // Cada tema: blocos na ordem do conteúdo, de cima para baixo.
  // Cada jogo: [ícone, nome, endereço, posição na régua (0 = ação, 1 = dedução)].
  // O endereço é relativo ao LAB-RA; se começar por http, vale como está.
  const temas = {
    celular: [
      ['Célula e membrana', [['fisio-arena', 'Fisio Arena', 'fisio-arena/', 0], ['deducao-membrana', 'Dedução Fisiológica · Membrana', 'deducao-fisiologica/transporte-membrana/', 1],
        ['caca-palavras', 'Caça-Palavras · Membrana', 'caca-palavras/celular/', .75],
        ['palavras-cruzadas', 'Palavras Cruzadas · Membrana', 'palavras-cruzadas/celular/', .75],
        ['fisioblocos', 'FisioBlocos · Membrana', 'fisioblocos/celular/', .50]]],
      ['Potenciais e sinapse', [['fogo-cruzado', 'Fogo cruzado', 'fisiologia-na-mira/sinapse/', 0], ['olho-na-figura', 'Olho na Figura · Membrana', 'olho-na-figura/membrana/', .75]]]],
    muscular: [
      ['Do nervo à contração', [['golpe-tres-pulsos', 'O Golpe dos Três Pulsos', 'golpe-tres-pulsos/', .5], ['deducao-musculo', 'Dedução Fisiológica · Músculo', 'deducao-fisiologica/nervo-musculo/', 1],
        ['caca-palavras', 'Caça-Palavras · Músculo', 'caca-palavras/muscular/', .75],
        ['palavras-cruzadas', 'Palavras Cruzadas · Músculo', 'palavras-cruzadas/muscular/', .75],
        ['fisioblocos', 'FisioBlocos · Músculo', 'fisioblocos/muscular/', .50]]],
      ['Fibras e energia', [['rio-da-forca', 'Rio da Força', 'rio-da-forca/', 0]]],
      ['Reflexos e controle motor', [['deducao-reflexos', 'Dedução Fisiológica · Reflexos', 'deducao-fisiologica/controle-motor/', 1]]]],
    osteoarticular: [
      ['Osso vivo e cálcio', [['osso-em-acao', 'Osso em ação', 'osso-em-acao/', 0], ['sabotagem-calcio', 'Sabotagem do Cálcio', 'sabotagem-calcio/', .5], ['deducao-osso', 'Dedução Fisiológica · Osso', 'deducao-fisiologica/osso-calcio/', 1],
        ['caca-palavras', 'Caça-Palavras · Osso', 'caca-palavras/osteoarticular/', .75],
        ['palavras-cruzadas', 'Palavras Cruzadas · Osso', 'palavras-cruzadas/osteoarticular/', .75],
        ['fisioblocos', 'FisioBlocos · Osso', 'fisioblocos/osteoarticular/', .50]]],
      ['Articulações', [['deducao-articulacoes', 'Dedução Fisiológica · Articulações', 'deducao-fisiologica/articulacoes/', 1]]]],
    cardiovascular: [
      ['Sangue e defesa', [['zona-de-invasao', 'Zona de invasão', 'fisiologia-na-mira/imune/', 0], ['deducao-sangue', 'Dedução Fisiológica · Sangue', 'deducao-fisiologica/sangue/', 1], ['operacao-ruptura', 'Operação Ruptura', 'fisiologia-na-mira/ruptura/', 0],
        ['caca-palavras', 'Caça-Palavras · Sangue e coração', 'caca-palavras/cardiovascular/', .75],
        ['palavras-cruzadas', 'Palavras Cruzadas · Sangue e coração', 'palavras-cruzadas/cardiovascular/', .75],
        ['fisioblocos', 'FisioBlocos · Sangue e coração', 'fisioblocos/cardiovascular/', .50]]],
      ['Coração e vasos', [['precisao-cardiaca', 'Precisão cardíaca', 'fisiologia-na-mira/pulso/', 0], ['sobe-ou-cai', 'Sobe ou Cai? · Coração', 'sobe-ou-cai/coracao/', .5], ['deducao-coracao', 'Dedução Fisiológica · Coração', 'deducao-fisiologica/coracao-vasos/', 1]]]],
    respiratorio: [
      ['Ventilação, hematose e gases', [['missao-hematose', 'Missão Hematose', 'fisiologia-na-mira/hematose/', 0], ['sobe-ou-cai', 'Sobe ou Cai? · Respiração', 'sobe-ou-cai/respiracao/', .5], ['deducao-respiracao', 'Dedução Fisiológica · Respiração', 'deducao-fisiologica/respiracao/', 1],
        ['caca-palavras', 'Caça-Palavras · Respiração', 'caca-palavras/respiratorio/', .75],
        ['palavras-cruzadas', 'Palavras Cruzadas · Respiração', 'palavras-cruzadas/respiratorio/', .75],
        ['fisioblocos', 'FisioBlocos · Respiração', 'fisioblocos/respiratorio/', .50]]]],
    integracao: [
      ['Rotina, esforço e adaptação', [['deriva-fisiologico', 'DERIVA Fisiológico', 'deriva-fisiologico/?edicao=travessia', .25], ['mosaico-alostase', 'Mosaico Alostase', 'mosaico-alostase/', .75], ['mosaico-homeodinamico', 'Mosaico Homeo\u00addinâmico', 'mosaico-lastro/', .75]]]]
  };

  const estilo = document.createElement('style');
  estilo.textContent = `
.jaf{min-width:0}
.jaf h3{margin:0;font-size:17px;line-height:1.25;color:#fafaff}
.jaf-sub{margin:3px 0 12px;font-size:13px;line-height:1.45;color:#cad7df}
.jaf-pontas{display:flex;justify-content:space-between;font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px}
.jaf-pontas span:first-child{color:#ff8d8d}
.jaf-pontas span:last-child{color:#8fbcff}
.jaf-regua{position:relative;height:18px;border-radius:10px;background:linear-gradient(90deg,#ff4d57,#ff7a59 22%,#c56ad6 50%,#6f86ff 78%,#2f8bff);border:1px solid #ffffff40;box-shadow:inset 0 3px 1px #ffffff70,inset 0 -4px 3px #00000055,0 4px 0 #0a1422,0 8px 12px #0006}
.jaf-regua b{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#dfe8f2 55%,#8a98a8);box-shadow:0 1px 2px #000a}
.jaf-trilho{position:relative;margin-top:12px}
.jaf-bloco{position:absolute;left:0;right:0;display:flex;align-items:center;gap:10px;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#dbe6ee}
.jaf-bloco::after{content:"";flex:1;height:1px;background:#ffffff2e}
.jaf-jogo{position:absolute;box-sizing:border-box;width:30%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 4px 6px;border-radius:16px;text-decoration:none;text-align:center;color:#f3f8fc;background:linear-gradient(180deg,#1c2836,#111a25);border:1px solid color-mix(in srgb,var(--p) 65%,#1b2a3a);box-shadow:inset 0 2px 0 #ffffff1f,0 4px 0 #070d15,0 8px 12px #0006;transition:transform .08s,box-shadow .08s}
.jaf-jogo:active{transform:translateY(3px);box-shadow:inset 0 2px 0 #ffffff1f,0 1px 0 #070d15,0 3px 6px #0006}
.jaf-jogo:focus-visible{outline:3px solid #fff;outline-offset:3px}
.jaf-jogo::before{content:"";position:absolute;top:-9px;left:50%;margin-left:-7px;border:7px solid transparent;border-top:0;border-bottom:9px solid var(--p)}
.jaf-jogo img{width:58px;height:58px;border-radius:14px;object-fit:cover;box-shadow:inset 0 2px 1px #ffffff55,0 3px 0 #05090f,0 6px 9px #0007}
.jaf-jogo span{font-size:12px;font-weight:700;line-height:1.25;overflow-wrap:break-word;max-width:100%}
.jaf-ico{border-radius:16px;flex:none;object-fit:cover;border:1px solid #ffffff3d;box-shadow:inset 0 2px 1px #ffffff55,0 4px 0 #071a33,0 8px 14px #0007}
@media(prefers-reduced-motion:reduce){.jaf-jogo{transition:none}}`;
  document.head.append(estilo);

  const cor = p => { const a = [[255, 77, 87], [197, 106, 214], [47, 139, 255]], i = p < .5 ? 0 : 1, t = (p - i * .5) * 2; return 'rgb(' + a[i].map((v, k) => Math.round(v + (a[i + 1][k] - v) * t)).join(',') + ')'; };
  const onde = p => p < .2 ? 'ação' : p > .8 ? 'dedução' : p === .5 ? 'meio ação, meio dedução' : p < .5 ? 'mais para ação' : 'mais para dedução';
  const montadas = new Set();

  function ajusta(sec) {
    const trilho = sec.querySelector('.jaf-trilho');
    if (!trilho || !sec.offsetParent) return;
    const t = [...trilho.querySelectorAll('.jaf-jogo')]; if (!t.length) return;
    const alto = Math.max(...t.map(a => a.offsetHeight)); let y = 0;
    for (const g of trilho.querySelectorAll('.jaf-bloco')) {
      g.style.top = y + 'px'; y += g.offsetHeight + 14;
      const meus = t.filter(a => a.dataset.g === g.dataset.g);
      for (const a of meus) a.style.top = (y + a.dataset.l * (alto + 20)) + 'px';
      y += (Math.max(...meus.map(a => +a.dataset.l)) + 1) * (alto + 20) + 2;
    }
    trilho.style.height = (y - 12) + 'px';
  }

  // Monta a régua de um tema dentro de `sec` (um elemento com a classe "jaf").
  function monta(sec, tema) {
    sec.textContent = '';
    const blocos = temas[tema]; if (!blocos) return false;
    sec.classList.add('jaf');
    sec.innerHTML = '<h3>Jogos de Aprendizagem em Fisiologia</h3><p class="jaf-sub">Da ação à dedução: escolha pelo que você quer fazer agora.</p><div class="jaf-pontas" aria-hidden="true"><span>Ação</span><span>Dedução</span></div><div class="jaf-regua" aria-hidden="true"></div><div class="jaf-trilho" role="list"></div>';
    const trilho = sec.querySelector('.jaf-trilho'), regua = sec.querySelector('.jaf-regua'), marcas = new Set();
    blocos.forEach(([bloco, lista], g) => {
      const h = document.createElement('div'); h.className = 'jaf-bloco'; h.dataset.g = g; h.textContent = bloco; trilho.append(h);
      const linhas = [];
      for (const [id, nome, rota, p] of lista) {
        let l = 0; while ((linhas[l] || (linhas[l] = [])).some(q => Math.abs(q - p) * 70 < 31)) l++;
        linhas[l].push(p); marcas.add(p);
        const a = document.createElement('a'); a.className = 'jaf-jogo'; a.href = /^https?:\/\//.test(rota) ? rota : destino + rota; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('role', 'listitem');
        if (id === 'fisioblocos') {
          const perfil = new URLSearchParams(location.search).get('curso');
          const curso = location.pathname.includes('/fisioterapia/') ? 'fisio' : ['bach', 'lic'].includes(perfil) ? perfil : 'ef';
          a.search = '?curso=' + curso;
        }
        a.style.setProperty('--p', cor(p)); a.style.left = (p * 70) + '%'; a.dataset.l = l; a.dataset.g = g;
        a.setAttribute('aria-label', nome.replace('\u00ad', '') + ' · ' + bloco + ' · ' + onde(p));
        const img = document.createElement('img'); img.alt = ''; img.width = 58; img.height = 58; img.loading = 'lazy'; img.src = new URL(id + '.webp', pasta);
        const t = document.createElement('span'); t.textContent = nome; a.append(img, t); trilho.append(a);
      }
    });
    for (const p of marcas) { const b = document.createElement('b'); b.style.left = (15 + p * 70) + '%'; regua.append(b); }
    montadas.add(sec); ajusta(sec);
    return true;
  }

  const todas = () => { for (const s of montadas) s.isConnected ? ajusta(s) : montadas.delete(s); };
  window.addEventListener('resize', todas);
  document.fonts?.ready.then(todas);

  return {
    tem: tema => !!temas[tema], monta, ajusta,
    icones: { jogos: new URL('jogos.webp', pasta).href, flashcards: new URL('flashcards.webp', pasta).href }
  };
})();
