/* Jogos de Aprendizagem em Fisiologia: régua Ação–Dedução.
   Usada pelos flashcards da Educação Física (Tutor EF) e da Fisioterapia.
   Os jogos são listados por tema, e não por número de unidade, porque a ordem
   das unidades muda de um curso para o outro. */
window.JAF = (() => {
  'use strict';
  const pasta = new URL('.', document.currentScript.src);
  const destino = 'https://lab-ra.dragongames.dev.br/';
  // Cada tema é uma tabela cruzada: em cima a régua (0 = ação, 1 = dedução),
  // na lateral o verbo que o jogo pede (0 lembrar · 1 compreender · 2 aplicar ·
  // 3 analisar · 4 avaliar · 5 criar). Um número é um verbo só; [de, até] é uma faixa.
  // Cada jogo: [ícone, nome, endereço ou partes, posição na régua, verbo].
  // O endereço é relativo ao LAB-RA; se começar por http, vale como está.
  // Partes: o mesmo jogo com mais de um banco de casos na unidade; o aluno escolhe ao tocar.
  const VERBOS = ['Lembrar', 'Compreender', 'Aplicar', 'Analisar', 'Avaliar', 'Criar'];
  const CORES = ['#7fe3d0', '#8fd0ff', '#ffd16b', '#ffa66b', '#ff8da3', '#c9a6ff'];
  const palavras = pasta => [
    ['fisioblocos', 'FisioBlocos', 'fisioblocos/' + pasta + '/', 0, 0],
    ['caca-palavras', 'Caça-Palavras', 'caca-palavras/' + pasta + '/', .5, 0],
    ['palavras-cruzadas', 'Palavras Cruzadas', 'palavras-cruzadas/' + pasta + '/', 1, 0]];
  // Três jogos iguais em todas as unidades: compreender, analisar e avaliar.
  const cartoes = u => [
    ['lado-certo', 'Lado Certo', 'cartoes/lado-certo/?u=' + u, .5, 1],
    ['efeito-domino', 'Efeito Dominó', 'cartoes/efeito-domino/?u=' + u, 1, 3],
    ['ponto-certo', 'Ponto Certo', 'cartoes/ponto-certo/?u=' + u, 1, 4]];
  const temas = {
    celular: [...palavras('celular'), ...cartoes('celular'),
      ['fisio-arena', 'Fisio Arena', 'fisio-arena/', 0, 2],
      ['fogo-cruzado', 'Fogo cruzado', 'fisiologia-na-mira/sinapse/', 0, 2],
      ['olho-na-figura', 'Olho na Figura', 'olho-na-figura/membrana/', .75, [1, 3]],
      ['deducao-membrana', 'Dedução Fisiológica', 'deducao-fisiologica/transporte-membrana/', 1, [1, 4]]],
    muscular: [...palavras('muscular'), ...cartoes('muscular'),
      ['rio-da-forca', 'Rio da Força', 'rio-da-forca/', 0, 2],
      ['golpe-tres-pulsos', 'O Golpe dos Três Pulsos', 'golpe-tres-pulsos/', .5, 3],
      ['deducao-musculo', 'Dedução Fisiológica', [['Do nervo à contração', 'deducao-fisiologica/nervo-musculo/'], ['Reflexos e controle motor', 'deducao-fisiologica/controle-motor/']], 1, [1, 4]]],
    osteoarticular: [...palavras('osteoarticular'), ...cartoes('osteoarticular'),
      ['osso-em-acao', 'Osso em ação', 'osso-em-acao/', 0, 2],
      ['sabotagem-calcio', 'Sabotagem do Cálcio', 'sabotagem-calcio/', .5, 4],
      ['deducao-osso', 'Dedução Fisiológica', [['Osso vivo e cálcio', 'deducao-fisiologica/osso-calcio/'], ['Articulações', 'deducao-fisiologica/articulacoes/']], 1, [1, 4]]],
    cardiovascular: [...palavras('cardiovascular'), ...cartoes('cardiovascular'),
      ['zona-de-invasao', 'Zona de invasão', 'fisiologia-na-mira/imune/', 0, 2],
      ['operacao-ruptura', 'Operação Ruptura', 'fisiologia-na-mira/ruptura/', 0, 2],
      ['precisao-cardiaca', 'Precisão cardíaca', 'fisiologia-na-mira/pulso/', 0, 2],
      ['sobe-ou-cai', 'Sobe ou Cai?', 'sobe-ou-cai/coracao/', .5, 3],
      ['deducao-sangue', 'Dedução Fisiológica', [['Sangue e defesa', 'deducao-fisiologica/sangue/'], ['Coração e vasos', 'deducao-fisiologica/coracao-vasos/']], 1, [1, 4]]],
    respiratorio: [...palavras('respiratorio'), ...cartoes('respiratorio'),
      ['missao-hematose', 'Missão Hematose', 'fisiologia-na-mira/hematose/', 0, 2],
      ['sobe-ou-cai', 'Sobe ou Cai?', 'sobe-ou-cai/respiracao/', .5, 3],
      ['deducao-respiracao', 'Dedução Fisiológica', 'deducao-fisiologica/respiracao/', 1, [1, 4]]],
    integracao: [
      ['palavras-cruzadas', 'Palavras Cruzadas', 'palavras-cruzadas/integracao/', 1, [1, 4]],
      ['deriva-fisiologico', 'DERIVA Fisiológico', 'deriva-fisiologico/?edicao=travessia', .25, 4],
      ['mosaico-alostase', 'Mosaico Alostase', 'mosaico-alostase/', .75, 5],
      ['mosaico-alostase-escola', 'Mosaico Alostase na Escola', 'mosaico-alostase/escola/', .75, 5],
      ['mosaico-homeodinamico', 'Mosaico Homeo\u00addinâmico', 'mosaico-lastro/', .75, 5]]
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
.jaf-linhas{margin-top:12px}
.jaf-jogo{position:absolute;box-sizing:border-box;width:30%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 4px 6px;border-radius:16px;text-decoration:none;text-align:center;color:#f3f8fc;background:linear-gradient(180deg,#1c2836,#111a25);border:1px solid color-mix(in srgb,var(--p) 65%,#1b2a3a);box-shadow:inset 0 2px 0 #ffffff1f,0 4px 0 #070d15,0 8px 12px #0006;transition:transform .08s,box-shadow .08s}
.jaf-jogo:active{transform:translateY(3px);box-shadow:inset 0 2px 0 #ffffff1f,0 1px 0 #070d15,0 3px 6px #0006}
.jaf-jogo:focus-visible{outline:3px solid #fff;outline-offset:3px}
.jaf-jogo::before{content:"";position:absolute;top:-9px;left:50%;margin-left:-7px;border:7px solid transparent;border-top:0;border-bottom:9px solid var(--p)}
.jaf-jogo img{width:58px;height:58px;border-radius:14px;object-fit:cover;box-shadow:inset 0 2px 1px #ffffff55,0 3px 0 #05090f,0 6px 9px #0007}
.jaf-jogo span{font-size:12px;font-weight:700;line-height:1.25;overflow-wrap:break-word;max-width:100%}
.jaf-tabela{--vw:26px}
.jaf-tabela.dupla{--vw:44px}
.jaf-topo,.jaf-base{margin-left:var(--vw)}
.jaf-base{margin-top:14px}
.jaf-base .jaf-pontas{margin:8px 0 0}
.jaf-linha{position:relative;display:flex;border-top:1px solid #ffffff24;background:linear-gradient(90deg,color-mix(in srgb,var(--v) 16%,transparent),transparent 62%)}
.jaf-linha:last-of-type{border-bottom:1px solid #ffffff24}
.jaf-verbo{flex:none;box-sizing:border-box;width:var(--vw);display:flex;align-items:center;justify-content:center;border-right:2px solid var(--v)}
.jaf-verbo span{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;text-align:center;font-size:12px;font-weight:800;letter-spacing:.09em;line-height:1.4;text-transform:uppercase;color:var(--v)}
.jaf-zona{position:relative;flex:1;min-width:0}
button.jaf-jogo{font:inherit;cursor:pointer}
.jaf-partes{border:1px solid #ffffff3d;border-radius:18px;padding:18px;width:min(92vw,340px);background:linear-gradient(180deg,#1c2836,#0f1823);color:#f3f8fc;box-shadow:0 18px 40px #000a}
.jaf-partes::backdrop{background:#000a}
.jaf-partes h4{margin:0 0 4px;font-size:17px}
.jaf-partes p{margin:0 0 12px;font-size:13px;color:#cad7df}
.jaf-partes a,.jaf-partes button{display:block;box-sizing:border-box;width:100%;min-height:46px;margin-top:10px;padding:12px;border-radius:14px;font:inherit;font-size:14px;font-weight:800;text-align:center;text-decoration:none;color:#0c1420;background:linear-gradient(180deg,#9fc6ff,#6f9fe8);border:0;box-shadow:inset 0 2px 0 #ffffff80,0 4px 0 #24406e;cursor:pointer}
.jaf-partes button{color:#f3f8fc;background:#1b2836;box-shadow:inset 0 2px 0 #ffffff1f,0 4px 0 #070d15}
.jaf-partes a:active,.jaf-partes button:active{transform:translateY(3px)}
.jaf-ico{border-radius:16px;flex:none;object-fit:cover;border:1px solid #ffffff3d;box-shadow:inset 0 2px 1px #ffffff55,0 4px 0 #071a33,0 8px 14px #0007}
@media(prefers-reduced-motion:reduce){.jaf-jogo{transition:none}}`;
  document.head.append(estilo);

  const cor = p => { const a = [[255, 77, 87], [197, 106, 214], [47, 139, 255]], i = p < .5 ? 0 : 1, t = (p - i * .5) * 2; return 'rgb(' + a[i].map((v, k) => Math.round(v + (a[i + 1][k] - v) * t)).join(',') + ')'; };
  const onde = p => p < .2 ? 'ação' : p > .8 ? 'dedução' : p === .5 ? 'meio ação, meio dedução' : p < .5 ? 'mais para ação' : 'mais para dedução';
  const montadas = new Set();

  const chave = v => Array.isArray(v) ? v : [v, v];

  function ajusta(sec) {
    if (!sec.offsetParent) return;
    const t = [...sec.querySelectorAll('.jaf-jogo')]; if (!t.length) return;
    const alto = Math.max(...t.map(a => a.offsetHeight));
    for (const linha of sec.querySelectorAll('.jaf-linha')) {
      const zona = linha.querySelector('.jaf-zona'), meus = [...zona.children];
      for (const a of meus) a.style.top = (14 + a.dataset.l * (alto + 18)) + 'px';
      const andares = Math.max(...meus.map(a => +a.dataset.l)) + 1;
      zona.style.height = Math.max(andares * (alto + 18) + 10, linha.querySelector('.jaf-verbo span').offsetHeight + 16) + 'px';
    }
  }

  // Monta a tabela de um tema dentro de `sec` (um elemento com a classe "jaf").
  function monta(sec, tema) {
    sec.textContent = '';
    const jogos = temas[tema]; if (!jogos) return false;
    sec.classList.add('jaf');
    const pontas = '<div class="jaf-pontas" aria-hidden="true"><span>Ação</span><span>Dedução</span></div>';
    sec.innerHTML = '<h3>Jogos de Aprendizagem em Fisiologia</h3><p class="jaf-sub">Em cima, o jeito de jogar: da ação à dedução. De lado, o que cada jogo pede de você. Comece pela primeira linha e vá descendo.</p><div class="jaf-tabela"><div class="jaf-topo">' + pontas + '<div class="jaf-regua" aria-hidden="true"></div></div><div class="jaf-linhas" role="list"></div><div class="jaf-base"><div class="jaf-regua" aria-hidden="true"></div>' + pontas + '</div></div>';
    const tabela = sec.querySelector('.jaf-tabela'), linhas = sec.querySelector('.jaf-linhas'), marcas = new Set();
    const grupos = new Map();
    for (const j of jogos) { const [de, ate] = chave(j[4]), k = ate * 10 + (de === ate ? de : 9); (grupos.get(k) || grupos.set(k, { de, ate, lista: [] }).get(k)).lista.push(j); }
    let caixa = null;
    for (const k of [...grupos.keys()].sort((a, b) => a - b)) {
      const { de, ate, lista } = grupos.get(k), faixa = de !== ate;
      if (faixa) tabela.classList.add('dupla');
      const verbo = faixa ? VERBOS[de] + ' até ' + VERBOS[ate] : VERBOS[de];
      const linha = document.createElement('div'); linha.className = 'jaf-linha'; linha.style.setProperty('--v', CORES[ate]);
      linha.innerHTML = '<div class="jaf-verbo" aria-hidden="true"><span>' + (faixa ? VERBOS[de] + '<br>→ ' + VERBOS[ate] : VERBOS[de]) + '</span></div><div class="jaf-zona"></div>';
      const zona = linha.querySelector('.jaf-zona'), andares = [];
      for (const [id, nome, rota, p] of [...lista].sort((a, b) => a[3] - b[3])) {
        let l = 0; while ((andares[l] || (andares[l] = [])).some(q => Math.abs(q - p) * 70 < 31)) l++;
        andares[l].push(p); marcas.add(p);
        const partes = Array.isArray(rota), a = document.createElement(partes ? 'button' : 'a'); a.className = 'jaf-jogo'; a.setAttribute('role', 'listitem');
        const url = r => /^https?:\/\//.test(r) ? r : destino + r;
        if (partes) {
          a.type = 'button';
          a.onclick = () => {
            if (!caixa) { caixa = document.createElement('dialog'); caixa.className = 'jaf-partes'; sec.append(caixa); caixa.addEventListener('click', e => { if (e.target === caixa || e.target.closest('button,a')) caixa.close(); }); }
            caixa.innerHTML = '<h4></h4><p>Escolha a parte da unidade.</p>'; caixa.querySelector('h4').textContent = nome;
            for (const [rotulo, r] of rota) { const link = document.createElement('a'); link.href = url(r); link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = rotulo; caixa.append(link); }
            const fechar = document.createElement('button'); fechar.type = 'button'; fechar.textContent = 'Fechar'; caixa.append(fechar);
            caixa.showModal ? caixa.showModal() : window.open(url(rota[0][1]), '_blank', 'noopener');
          };
        } else {
          a.href = url(rota); a.target = '_blank'; a.rel = 'noopener noreferrer';
          if (id === 'fisioblocos') {
            const perfil = new URLSearchParams(location.search).get('curso');
            const curso = location.pathname.includes('/fisioterapia/') ? 'fisio' : ['bach', 'lic'].includes(perfil) ? perfil : 'ef';
            a.search = '?curso=' + curso;
          }
        }
        a.style.setProperty('--p', cor(p)); a.style.left = (p * 70) + '%'; a.dataset.l = l;
        a.setAttribute('aria-label', nome.replace('\u00ad', '') + ' · ' + verbo + ' · ' + onde(p) + (partes ? ' · escolha a parte' : ''));
        const img = document.createElement('img'); img.alt = ''; img.width = 58; img.height = 58; img.loading = 'lazy'; img.src = new URL(id + '.webp?v=20261230', pasta);
        const t = document.createElement('span'); t.textContent = nome; a.append(img, t); zona.append(a);
      }
      linhas.append(linha);
    }
    for (const regua of sec.querySelectorAll('.jaf-regua')) for (const p of marcas) { const b = document.createElement('b'); b.style.left = (15 + p * 70) + '%'; regua.append(b); }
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
