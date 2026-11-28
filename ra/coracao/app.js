import * as THREE from 'three';
import {faseDoInstante,mmHgParaCmH2O} from './leituras.js?v=coracao-20261003';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
/* AS DUAS PEÇAS ENSINAM FISIOLOGIA — decisão do professor, e é o que traz
   estas quatro linhas para cá. O motor já era o mesmo; o que faltava eram as
   LEITURAS. Nada disto foi escrito aqui: `estruturaAtiva`, `CONDUCAO` e
   `tempoDiastolicoPorMinuto` já estavam em `fisica.js`, afinados contra o
   livro, e o Wiggers saiu de dentro da bancada esquemática para um módulo
   que as duas páginas leem. Duas réguas para a mesma medida é como uma delas
   passa a mentir sem que ninguém veja. */
import {
  simular, em, duracoes, faseDe,
  estruturaAtiva, CONDUCAO, tempoDiastolicoPorMinuto,
} from './fisica.js?v=coracao-20261003';
import { criarWiggers } from './wiggers.js?v=coracao-20261003';
import { prepararParaRA } from '../cores-para-ra.js';
import { assarCiclo } from '../ciclo-na-mesa.js';
import { LEGENDAS } from './legendas-b.js?v=coracao-20261003';
import { MARCAS_EXTERNAS, RESSALVA_EXTERNA } from './legendas-a.js?v=coracao-20261003';

/* ── ONDE MORAM OS MODELOS ──────────────────────────────────────────────
   O B é o EXPORT DA ESTEIRA, versionado neste repositório — a mesma peça de
   79 malhas que os testes travam.

   O A é *Realistic Human Heart*, de neshallads, do Sketchfab, sob CC BY 4.0.
   A licença permite redistribuir e modificar COM ATRIBUIÇÃO e indicação das
   alterações — por isso o arquivo está versionado aqui, e por isso o crédito
   aparece NA PRÓPRIA PÁGINA, que é onde o aluno o vê. Ver ATTRIBUTION.md
   para as alterações em detalhe. O carregamento continua tolerante: se o
   arquivo faltar, a página diz o que falta em vez de mostrar tela preta. */
const MODELO_B = '../assets/coracao-interno.glb';
const MODELO_A = '../assets/coracao.glb';
const MODELO_T = '../assets/torax-vasos-encaixe.glb';

const $ = id => document.getElementById(id);

/* Sem o A a página não pode ficar em silêncio: uma tela pela metade sem
   explicação é o tipo de coisa que faz alguém procurar defeito no código. */
THREE.DefaultLoadingManager.onError = url => {
  if (url.includes('torax-vasos-encaixe.glb')) return;
  if (document.getElementById('faltou')) return;
  const d = document.createElement('div');
  d.id = 'faltou';
  d.style.cssText = 'margin:0 18px 12px;padding:9px 13px;border-left:3px solid #d8a23a;' +
    'background:#1a1509;color:#e8d8b0;font-size:12.5px;max-width:96ch';
  d.textContent = 'Não foi possível carregar o modelo. Recarregue a página para tentar novamente.';
  document.body.insertBefore(d, document.body.children[2] || null);
  $('pA').disabled = true;
  $('pA').textContent = 'Vista Externa · ausente';
};

/* ── PALCO ──────────────────────────────────────────────────────────────
   ALTURA COMUM. As duas peças são normalizadas para 120 unidades de altura
   e centradas na origem, e a câmera NÃO se mexe ao trocar de peça — senão a
   comparação vira comparação de enquadramento. */
const ALTURA = 120;
const canvas = $('palco');
const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
r.setPixelRatio(Math.min(devicePixelRatio, 2));
r.outputColorSpace = THREE.SRGBColorSpace;
r.toneMapping = THREE.ACESFilmicToneMapping;
r.toneMappingExposure = 1.35;
const cena = new THREE.Scene();
cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
cena.environmentIntensity = .8;
cena.add(new THREE.HemisphereLight(0xffeede, 0x181016, 1.0));
const key = new THREE.DirectionalLight(0xfff2e6, 2.2); key.position.set(120, 180, 160);
const fill = new THREE.DirectionalLight(0xffcfc4, 1.3); fill.position.set(-140, 60, 100);
const rim = new THREE.DirectionalLight(0x9fb8ff, .45); rim.position.set(-80, 90, -180);
cena.add(key, fill, rim);
const cam = new THREE.PerspectiveCamera(32, 1, .1, 5000);
const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true;
/* ── MEDIR UMA VEZ NÃO BASTA, e isto deixou o palco PRETO ─────────────
   A versão anterior chamava `medir()` uma única vez, na avaliação do módulo,
   e depois só no `resize` da janela. Basta o layout não estar pronto naquele
   instante para o canvas medir 0 — e aí `cam.aspect = w / 0` vira Infinity,
   a matriz de projeção sai inútil e NADA é desenhado. Como nada mais chama
   `medir()`, fica preto até alguém redimensionar a janela na mão.

   O gatilho foi meu: esta página ganhou `laboratorio.css` e as fontes do
   Google quando virou bancada de verdade. Folha externa ainda pendente adia
   o layout, e o módulo (que é `defer` por natureza) pode correr antes dele.
   Em Chromium o layout chegava a tempo; na máquina do professor, não.

   Agora quem manda é o ResizeObserver, que dispara quando a CAIXA muda —
   inclusive na primeira vez que ela deixa de ser zero. A guarda contra
   tamanho nulo fica junto, para nunca mais existir um aspect Infinity. */
function medir() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;                 /* ainda sem layout: não estraga a câmera */
  r.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
addEventListener('resize', medir);
new ResizeObserver(() => { medir(); if (typeof desenhaAgora === 'function') desenhaAgora(); })
  .observe(canvas);
medir();
{
  const d = ALTURA / Math.tan(cam.fov * Math.PI / 360) * 1.12;
  cam.position.set(d * .18, d * .10, d * .95);
  ctl.target.set(0, 0, 0); ctl.update();
}



/* ── A COLORAÇÃO QUE O PROFESSOR APROVOU ────────────────────────────────
   Estas duas funções vinham só do `cor.html`, a página de calibração — e o
   `cor.html` não é o produto. Sem elas, o A volta a ser o "molhado demais com
   ápice preto" e o B volta a ser rosa uniforme. Ficam aqui porque é aqui que
   as peças aparecem. */

/* NO A HAVIA TRÊS CAUSAS DE BRILHO QUE SE ANULAVAM NA MEDIÇÃO:
   1. o material tem MAPA de aspereza e o three.js MULTIPLICA o escalar por
      ele. O mapa é quase preto, então subir o cursor não fazia quase nada.
   2. o glTF não declara `metallicFactor`, e o padrão do FORMATO é 1,0 — o
      coração estava sendo iluminado como METAL. Daí o realce branco e duro.
   3. o escuro do ápice está ASSADO na textura de cor: é pigmento, não sombra.
      Tingir não resolve, porque cor MULTIPLICA e multiplicar só escurece.
      Quem levanta é a EMISSIVA CHAPADA — soma igual em toda a superfície,
      ergue muito o escuro e quase nada o claro. Tingida com o vinho do B, ela
      puxa o A para a paleta dele no mesmo gesto.
   E a lição do primeiro ajuste: matar o brilho E baixar a luz ao mesmo tempo
   deixou o modelo escuro e sem forma. Superfície FOSCA precisa de MAIS luz. */
function corDoA(malha) {
  const m = malha.material; if (!m) return;
  m.userData.mapaOriginal = m.roughnessMap;
  m.roughnessMap = null;
  m.metalness = 0;
  m.roughness = 0.55;
  m.emissive = new THREE.Color('#a8494a');
  m.emissiveIntensity = 0.16;
  m.needsUpdate = true;
}

/* NO A o músculo é VINHO ESCURO e as coronárias são CLARAS, quase creme —
   gordura e adventícia por cima do músculo. O B nascia ao contrário:
   coronária escarlate sobre corpo rosa-claro. Invertida a relação, os dois
   se leem como a mesma coisa. */
/* ── COR **E** ASPEREZA ──────────────────────────────────────────────────
   A calibração anterior mexeu só na COR, e a aspereza ficou como a esteira a
   deixou — ninguém nunca olhou para ela. Na tela isso passou; na mesa, não.
   Medido no pacote que foi ao iPhone: a valva saía com aspereza 0,28 e a
   coronária com 0,24, que é superfície POLIDA. Branco quase puro e polido é
   plástico, e foi assim que ele chegou.

   E o miocárdio tinha luminância 0,064 — escuro de verdade. Na tela, com luz
   que eu escolhi, ele lia como vinho; no Quick Look, que estima a luz do
   cômodo, um quarto com pouca luz não tem o que revelar num vermelho desses.
   A RA cobra o que a tela perdoa: lá a iluminação é minha, aqui é do mundo. */
const PALETA_B = {
  //             cor         aspereza   por quê
  miocardio:   ['#a34240',   .82],   // músculo: fosco. Clareado de 0,064 para
                                     // ~0,12 de luminância, quase o dobro, para
                                     // sobreviver a um cômodo mal iluminado
  coronaria:   ['#e0a89c',   .62],   // gordura e adventícia por cima do músculo:
                                     // clara como no scan, e NADA polida
  valva:       ['#e9ded2',   .84],   // folheto: úmido, não envernizado. Sai do
                                     // branco quase puro para um creme de tecido
  vaso:        ['#c9615c',   .70],
  vaso_venoso: ['#6a70b0',   .72],
  endocardio:  ['#d9b5b8',   .78],
  cavidade:    ['#c33540',   .80],
};
function corDoB(malhas) {
  const vistos = new Set();
  for (const m of malhas) {
    const mat = m.material;
    if (!mat || !mat.name || vistos.has(mat) || !PALETA_B[mat.name]) continue;
    vistos.add(mat);
    const [cor, aspereza] = PALETA_B[mat.name];
    mat.color.set(cor);
    mat.roughness = aspereza;
    mat.metalness = 0;      // nenhuma destas superfícies é metal
    mat.needsUpdate = true;
  }
}

/* ── NORMALIZAR SEM ADIVINHAR ───────────────────────────────────────────
   `raiz.scale.setScalar(k)` SUBSTITUI a escala que o arquivo já trazia. O B
   não sofria porque nenhum nó dele tem transformação — conferido no GLB —,
   mas o scan A vinha com escala própria na raiz, e a peça saía com 59,9 de
   altura onde devia ter 120: quase exatamente metade, e nenhum erro na
   tela para denunciar, porque uma peça sozinha em fundo preto não tem com o
   que ser comparada. Foi o diagnóstico por caixa que apanhou.

   Medir a caixa DE MUNDO e multiplicar não depende de saber o que o arquivo
   traz — vale para os dois e para qualquer arquivo futuro. */
function normalizar(raiz) {
  raiz.updateMatrixWorld(true);
  let caixa = new THREE.Box3().setFromObject(raiz);
  const alt = caixa.getSize(new THREE.Vector3()).y || 1;
  raiz.scale.multiplyScalar(ALTURA / alt);
  raiz.updateMatrixWorld(true);
  caixa = new THREE.Box3().setFromObject(raiz);
  raiz.position.sub(caixa.getCenter(new THREE.Vector3()));
  raiz.updateMatrixWorld(true);
}

const suave = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const passo = (t, a, b) => suave((t - a) / (b - a));

/* ══ O RELÓGIO, UM SÓ PARA AS DUAS PEÇAS ═══════════════════════════════ */
let fc = 75, fase = .30, batendo = false, cicloRestante=0, sim = simular(75);
/* declarado JUNTO do relógio, e não lá embaixo: `aplicar()` usa-o, e um
   `const` só existe depois que a linha dele corre — pendurá-lo no fim do
   arquivo deixaria a primeira pintura tropeçando na zona morta. */
const desenharWiggers = criarWiggers($('wiggers'));
let vaeMax = 1, vaeMin = 0, vadMax = 1, vadMin = 0, vveMax = 1, vveMin = 0;

/* ── O IMPULSO: dP/dt, e por que não os outros dois ─────────────────────
   Relógio do ictus nas DUAS peças. O volume não serve: na contração
   isovolumétrica ele não muda — é a definição da fase — e o soco daria zero
   justo onde acontece. A ativação também não, e este é o erro mais fino:
   ela SATURA, fica cravada em 1,000 durante 15 dos 80 instantes do ciclo, e
   um ictus movido por ela vira planalto. A derivada da pressão pica na
   isovolumétrica (2.173 mmHg/s medidos) e já caiu pela metade na ejeção. */
let impulso = new Float32Array(1);
function escalas() {
  let a = -1e9, b = 1e9, c = -1e9, d = 1e9, e = -1e9, f = 1e9;
  for (const q of sim.quadro) {
    if (q.vAE > a) a = q.vAE; if (q.vAE < b) b = q.vAE;
    if (q.vAD > c) c = q.vAD; if (q.vAD < d) d = q.vAD;
    if (q.vVE > e) e = q.vVE; if (q.vVE < f) f = q.vVE;
  }
  vaeMax = a; vaeMin = b; vadMax = c; vadMin = d; vveMax = e; vveMin = f;
  const n = sim.quadro.length;
  impulso = new Float32Array(n);
  let pico = 1e-9;
  for (let i = 0; i < n; i++) {
    const dp = sim.quadro[i].pVE - sim.quadro[(i - 1 + n) % n].pVE;
    impulso[i] = dp > 0 ? dp : 0;          // só a subida; a descida não soca
    if (impulso[i] > pico) pico = impulso[i];
  }
  for (let i = 0; i < n; i++) impulso[i] /= pico;
}
escalas();
const indiceDe = f => {
  const n = sim.quadro.length;
  return Math.min(n - 1, Math.floor((((f % 1) + 1) % 1) * n));
};

const VALVAS = {
  mitral:     ['cuspide_anterior_mitral', 'cuspide_posterior_mitral'],
  tricuspide: ['cuspide_anterior_tricuspide', 'cuspide_posterior_tricuspide',
               'cuspide_septal_tricuspide'],
  aortica:    ['cuspide_anterior_aortica', 'cuspide_posterior_direita_aortica',
               'cuspide_posterior_esquerda_aortica'],
  pulmonar:   ['cuspide_anterior_esquerda_pulmonar', 'cuspide_anterior_direita_pulmonar',
               'cuspide_posterior_pulmonar'],
};
const NOMEV = { mitral: 'mitral', tricuspide: 'tricúspide', aortica: 'aórtica', pulmonar: 'pulmonar' };
const EH_CUSPIDE = new Set(Object.values(VALVAS).flat());
const FASE = { 'sistole atrial': 'sístole atrial', 'contracao isovolumetrica': 'contração isovolumétrica',
  'ejecao': 'ejeção', 'relaxamento isovolumetrico': 'relaxamento isovolumétrico',
  'enchimento': 'enchimento', 'diastase': 'diástase' };

for (const v of Object.keys(VALVAS)) {
  const l = document.createElement('div'); l.className = 'lin';
  l.innerHTML = `<span>${NOMEV[v]}</span><b id="e_${v}">—</b>`;
  $('estado').appendChild(l);
}

/* ══════════════════════════════════════════════════════════════════════
   PEÇA A · o scan: UMA casca fechada, sem peças por dentro
   ══════════════════════════════════════════════════════════════════════ */
function montarA(raiz, malha) {
  const pos = malha.geometry.attributes.position, n = pos.count;
  const base = new Float32Array(pos.array);
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity], soma = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) {
    const v = base[i * 3 + c];
    if (v < mn[c]) mn[c] = v; if (v > mx[c]) mx[c] = v; soma[c] += v;
  }
  const ext = mx.map((v, c) => v - mn[c]);
  const eixo = ext.indexOf(Math.max(...ext));
  let eixoY = ext[eixo], yApice = mn[eixo], cx = soma[0] / n;

  /* OS PESOS SE REPARTEM, NÃO SE SOMAM. O ventricular ia até 72% e o atrial
     começava em 56%: dezesseis por cento de altura em que o MESMO vértice
     obedecia às duas câmaras — e como elas apertam em momentos diferentes,
     aquele anel se contraía DUAS VEZES por ciclo. Na tela é uma extra-sístole
     atrial, e foi o professor quem a viu antes de mim. */
  const pesoV = new Float32Array(n), pesoA = new Float32Array(n), pesoP = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = (base[i * 3 + eixo] - yApice) / eixoY;
    const subir = passo(t, .58, .66);     // 0 no ventrículo, 1 no átrio
    const vaso  = passo(t, .80, .90);     // 1 já dentro dos grandes vasos, que não se mexem
    pesoV[i] = 1 - subir;
    pesoA[i] = subir * (1 - vaso);
    pesoP[i] = 1 - passo(t, .06, .26);    // a ponta de verdade
  }

  /* o recentro é da GEOMETRIA, e tem de refletir em `base`, `yApice` e `cx`,
     que são as referências dos pesos e dos apertos. A escala é da raiz e
     fica com `normalizar`. */
  malha.geometry.computeBoundingBox();
  const cen = malha.geometry.boundingBox.getCenter(new THREE.Vector3());
  malha.geometry.translate(-cen.x, -cen.y, -cen.z);
  base.set(malha.geometry.attributes.position.array);
  yApice -= cen.y; cx -= cen.x;
  normalizar(raiz);

  const ATRASOS = 24, SULCO = .62;
  const ondaF = new Float64Array(ATRASOS);

  return function aplicarA(q) {
    const a = pos.array;
    a.set(base);                                   // sempre do repouso
    const amp = +$('amp').value;
    const fA = (vaeMax - q.vAE) / Math.max(1e-6, vaeMax - vaeMin);

    /* 1 · CONTRAÇÃO ATRIAL — relógio `vAE`, e mais nada. */
    const apertaA = .17 * fA * amp * (+$('aA1').value);
    for (let i = 0; i < n; i++) {
      const wa = pesoA[i]; if (wa < 1e-4) continue;
      const j = i * 3, k = 1 - wa * apertaA;
      a[j] = cx + (base[j] - cx) * k;
      a[j + 1] = base[j + 1] - wa * apertaA * eixoY * .05;
      a[j + 2] = base[j + 2] * k;
    }

    /* 2+3 · CONTRAÇÃO VENTRICULAR, com a ONDA ápice→base. Não são dois
       efeitos: o 3 é o RELÓGIO do 2 deixando de ser um só. O caminho
       elétrico desce, mas o Purkinje entrega primeiro na PONTA, e a
       contração mecânica SOBE — tem de espremer o sangue para as valvas de
       saída, que estão em cima. VINTE E QUATRO amostras, não seis: com seis
       a onda saía em degraus e a medida acusava quatro contrações por ciclo
       onde havia uma. */
    const atrasoBase = (+$('aA3').value) / 1000, rr = duracoes(fc).rr;
    for (let k = 0; k < ATRASOS; k++) {
      const atras = (k / (ATRASOS - 1)) * atrasoBase;
      const qk = atras === 0 ? q : em(sim, (((fase - atras / rr) % 1) + 1) % 1);
      ondaF[k] = Math.min(1.2, Math.max(0, (sim.vdf - qk.vVE) / Math.max(1, sim.vdf - sim.vsf)));
    }
    const yAncora = yApice + eixoY * ((+$('aAnc').value) / 100);
    const gA2 = amp * (+$('aA2').value);
    for (let i = 0; i < n; i++) {
      const wv = pesoV[i]; if (wv < 1e-4) continue;
      const j = i * 3;
      const u = Math.min(1, Math.max(0, ((base[j + 1] - yApice) / eixoY) / SULCO));
      const kf = u * (ATRASOS - 1), k0 = Math.floor(kf), k1 = Math.min(ATRASOS - 1, k0 + 1);
      const fv = ondaF[k0] + (ondaF[k1] - ondaF[k0]) * (kf - k0);
      const k = 1 - wv * (.075 * fv * gA2);
      a[j] = cx + (a[j] - cx) * k;
      a[j + 1] = yAncora + (a[j + 1] - yAncora) * (1 - wv * (.13 * fv * gA2));
      a[j + 2] = a[j + 2] * k;
    }

    /* 4 · O PLANO VALVAR DESCE E ARRASTA O ÁTRIO. Aqui o átrio fica com dois
       relógios, e é correto: ele CONTRAI pelo próprio músculo (efeito 1) e é
       ARRASTADO pelo vizinho (relógio ventricular, este). Duas causas, dois
       tempos. E é TRANSLAÇÃO: o raio do átrio não muda com isto. */
    const descida = (yApice + eixoY * SULCO - yAncora) *
                    (.13 * ondaF[ATRASOS - 1] * amp * (+$('aA4').value));
    for (let i = 0; i < n; i++) {
      const wa = pesoA[i]; if (wa < 1e-4) continue;
      a[i * 3 + 1] -= wa * descida;
    }

    /* 5 · O CHOQUE DA PONTA, para a FRENTE (+Z), no relógio do IMPULSO. */
    const ictus = .055 * eixoY * impulso[indiceDe(fase)] * amp * (+$('aA5').value);
    for (let i = 0; i < n; i++) {
      const wp = pesoP[i]; if (wp < 1e-4) continue;
      a[i * 3 + 2] += wp * ictus;
    }

    pos.needsUpdate = true;
    malha.geometry.computeVertexNormals();
  };
}

/* ══════════════════════════════════════════════════════════════════════
   PEÇA B · a montagem: 79 malhas, movida por CAMPOS em coordenadas de mundo
   O deslocamento vem de ONDE o vértice está, não de que malha ele é — é o
   que faz a coronária acompanhar a parede sem rasgar a costura.
   ══════════════════════════════════════════════════════════════════════ */
function montarB(raiz, malhas) {
  {
    raiz.updateMatrixWorld(true);
    const mm = new THREE.Box3().setFromObject(raiz).getSize(new THREE.Vector3());
    if (mm.y > 1) alturaRealM = mm.y / 1000;      // o arquivo está em milímetros
  }
  const porNome = new Map(malhas.map(m => [m.name, m]));
  const cuspDe = new Map();
  const pecas = [];

  for (const [valva, lista] of Object.entries(VALVAS)) {
    const centros = [];
    for (const nome of lista) {
      const m = porNome.get(nome); if (!m) continue;
      const pos = m.geometry.attributes.position;
      const c = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) c.add(new THREE.Vector3().fromBufferAttribute(pos, i));
      c.multiplyScalar(1 / pos.count);
      centros.push({ m, c });
    }
    if (!centros.length) continue;
    const cv = new THREE.Vector3();
    for (const x of centros) cv.add(x.c);
    cv.multiplyScalar(1 / centros.length);
    for (const x of centros) {
      const dir = x.c.clone().sub(cv);
      cuspDe.set(x.m.name, { dir: dir.clone().normalize(), dist: dir.length() || 1, valva });
    }
  }

  const CEL = 3, DENTRO = 2, FORA = 12;
  const anelDe = nomes => {
    let y = -1e9;
    for (const nome of nomes) {
      const m = porNome.get(nome); if (!m) continue;
      const pos = m.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) y = Math.max(y, pos.getY(i));
    }
    return y;
  };

  /* GRADE DE DISTÂNCIA por salpico, lida por interpolação trilinear — a
     interpolação é o que dá campo LISO; degrau rasgaria a malha. */
  function fazerCampo(nomeParede, yAnel) {
    const pw = porNome.get(nomeParede);
    const nuvem = [], centro = new THREE.Vector3();
    if (pw) {
      const pos = pw.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        if (y > yAnel) { const v = [pos.getX(i), y, pos.getZ(i)];
          nuvem.push(v); centro.add(new THREE.Vector3(v[0], v[1], v[2])); }
      }
      centro.multiplyScalar(1 / Math.max(1, nuvem.length));
    }
    const gmin = new THREE.Vector3(1e9, 1e9, 1e9), gmax = new THREE.Vector3(-1e9, -1e9, -1e9);
    for (const v of nuvem) {
      gmin.x = Math.min(gmin.x, v[0]); gmax.x = Math.max(gmax.x, v[0]);
      gmin.y = Math.min(gmin.y, v[1]); gmax.y = Math.max(gmax.y, v[1]);
      gmin.z = Math.min(gmin.z, v[2]); gmax.z = Math.max(gmax.z, v[2]);
    }
    gmin.subScalar(FORA + CEL); gmax.addScalar(FORA + CEL);
    const nx = Math.ceil((gmax.x - gmin.x) / CEL) + 1,
          ny = Math.ceil((gmax.y - gmin.y) / CEL) + 1,
          nz = Math.ceil((gmax.z - gmin.z) / CEL) + 1;
    const grade = new Float32Array(nx * ny * nz).fill(1e9);
    const rc = Math.ceil(FORA / CEL);
    for (const v of nuvem) {
      const ix = Math.round((v[0] - gmin.x) / CEL), iy = Math.round((v[1] - gmin.y) / CEL),
            iz = Math.round((v[2] - gmin.z) / CEL);
      for (let a = Math.max(0, ix - rc); a <= Math.min(nx - 1, ix + rc); a++)
        for (let b = Math.max(0, iy - rc); b <= Math.min(ny - 1, iy + rc); b++)
          for (let c = Math.max(0, iz - rc); c <= Math.min(nz - 1, iz + rc); c++) {
            const dx = gmin.x + a * CEL - v[0], dy = gmin.y + b * CEL - v[1],
                  dz = gmin.z + c * CEL - v[2];
            const dd = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const k = (a * ny + b) * nz + c;
            if (dd < grade[k]) grade[k] = dd;
          }
    }
    function distancia(x, y, z) {
      const fx = (x - gmin.x) / CEL, fy = (y - gmin.y) / CEL, fz = (z - gmin.z) / CEL;
      if (fx < 0 || fy < 0 || fz < 0 || fx > nx - 1 || fy > ny - 1 || fz > nz - 1) return 1e9;
      const a = Math.floor(fx), b = Math.floor(fy), c = Math.floor(fz);
      const a1 = Math.min(a + 1, nx - 1), b1 = Math.min(b + 1, ny - 1), c1 = Math.min(c + 1, nz - 1);
      const tx = fx - a, ty = fy - b, tz = fz - c;
      const G = (i, j, k) => grade[(i * ny + j) * nz + k];
      const l = (p, q, t) => p + (q - p) * t;
      return l(l(l(G(a,b,c), G(a1,b,c), tx), l(G(a,b1,c), G(a1,b1,c), tx), ty),
               l(l(G(a,b,c1), G(a1,b,c1), tx), l(G(a,b1,c1), G(a1,b1,c1), tx), ty), tz);
    }
    const peso = (x, y, z) =>
      (1 - suave((distancia(x, y, z) - DENTRO) / (FORA - DENTRO))) * suave((y - yAnel) / 18);
    return { peso, centro, yAnel };
  }

  const campoE = fazerCampo('parede_ae', anelDe(VALVAS.mitral));
  const campoD = fazerCampo('parede_ad', anelDe(VALVAS.tricuspide));

  /* O ventrículo: tudo abaixo do plano valvar, e sem portão de distância —
     abaixo do plano não existe nada que não seja território ventricular. O
     portão é literalmente `1 − portão atrial`, então os pesos se REPARTEM. */
  const yPlano = Math.min(anelDe(VALVAS.mitral), anelDe(VALVAS.tricuspide));
  const portaoVent = y => 1 - suave((y - yPlano) / 18);

  const abaixo = [];
  for (const m of malhas) {
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < yPlano) abaixo.push([pos.getX(i), y, pos.getZ(i)]);
    }
  }
  abaixo.sort((a, b) => a[1] - b[1]);
  const nApice = Math.max(1, Math.round(abaixo.length * .02));
  const apice = new THREE.Vector3();
  for (let i = 0; i < nApice; i++) apice.add(new THREE.Vector3(...abaixo[i]));
  apice.multiplyScalar(1 / nApice);

  const centroBase = new THREE.Vector3(); let nb = 0;
  for (const nome of [...VALVAS.mitral, ...VALVAS.tricuspide]) {
    const m = porNome.get(nome); if (!m) continue;
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > yPlano - 8) { centroBase.add(new THREE.Vector3(pos.getX(i), y, pos.getZ(i))); nb++; }
    }
  }
  centroBase.multiplyScalar(1 / Math.max(1, nb));
  const eixo = centroBase.clone().sub(apice);
  const compEixo = eixo.length() || 1;
  eixo.normalize();

  /* ICTUS: direção anterior PERPENDICULAR ao eixo longo. Escolher à mão um
     vetor "para a frente" seria eu decidindo pela anatomia; tirar a
     componente do eixo do +Z do modelo é derivar a direção da peça. */
  const dirIctus = new THREE.Vector3(0, 0, 1);
  dirIctus.addScaledVector(eixo, -dirIctus.dot(eixo)).normalize();
  const BANDA_ICTUS = compEixo / 3;

  const rad = new THREE.Vector3(), rel = new THREE.Vector3();
  for (const m of malhas) {
    const pos = m.geometry.attributes.position;
    const base0 = new Float32Array(pos.array);
    const cusp = cuspDe.get(m.name) || null;
    const campos = {};
    /* AS ONZE CÚSPIDES FICAM FORA DOS CAMPOS ATRIAIS. Medido, a cúspide
       posterior direita da aórtica encosta na parede do átrio esquerdo a
       0,2 mm — é a continuidade mitro-aórtica, anatomia de verdade — e por
       distância ela seria arrastada pela sístole atrial. Mas a cúspide não
       obedece à parede que toca: obedece à PRESSÃO. Já no campo VENTRICULAR
       elas ENTRAM, porque ali o anel que as segura é que desce, e descer com
       o anel é a física do pistão. */
    if (!EH_CUSPIDE.has(m.name)) {
      for (const par of [['E', campoE], ['D', campoD]]) {
        const id = par[0], campo = par[1];
        let algum = 0;
        const tmp = new Float32Array(pos.count * 3);
        for (let i = 0; i < pos.count; i++) {
          const j = i * 3, x = base0[j], y = base0[j + 1], z = base0[j + 2];
          const w = campo.peso(x, y, z);
          if (w > .002) {
            algum++;
            tmp[j]     = -(x - campo.centro.x) * w;
            tmp[j + 1] = -(y - campo.centro.y) * w;
            tmp[j + 2] = -(z - campo.centro.z) * w;
          }
        }
        if (algum) campos[id] = tmp;
      }
    }
    let dI = null, algumI = 0;
    {
      const ti = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const j = i * 3;
        rel.set(base0[j] - apice.x, base0[j + 1] - apice.y, base0[j + 2] - apice.z);
        const w = 1 - suave(rel.dot(eixo) / BANDA_ICTUS);
        if (w <= .002) continue;
        algumI++;
        ti[j] = dirIctus.x * w; ti[j + 1] = dirIctus.y * w; ti[j + 2] = dirIctus.z * w;
      }
      if (algumI) dI = ti;
    }
    let dV = null, dL = null, algumV = 0;
    {
      const tv = new Float32Array(pos.count * 3), tl = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const j = i * 3;
        const w = portaoVent(base0[j + 1]);
        if (w <= .002) continue;
        algumV++;
        rel.set(base0[j] - apice.x, base0[j + 1] - apice.y, base0[j + 2] - apice.z);
        const s = rel.dot(eixo);                     // 0 no ápice, cresce até a base
        rad.copy(rel).addScaledVector(eixo, -s);     // o braço perpendicular ao eixo
        tv[j] = -rad.x * w; tv[j + 1] = -rad.y * w; tv[j + 2] = -rad.z * w;
        tl[j] = -eixo.x * s * w; tl[j + 1] = -eixo.y * s * w; tl[j + 2] = -eixo.z * s * w;
      }
      if (algumV) { dV = tv; dL = tl; }
    }
    if (cusp || campos.E || campos.D || dV || dI)
      pecas.push({ malha: m, base: base0, cusp,
                   dE: campos.E || null, dD: campos.D || null, dV, dL, dI });
  }

  normalizar(raiz);

  const abertura = { mitral: 1, tricuspide: 1, aortica: 0, pulmonar: 0 };

  /* O CICLO NA MESA precisa GUARDAR e DEVOLVER a inércia dos folhetos: ele
     roda o motor por dois ciclos para amostrar e, no fim, a tela tem de voltar
     exatamente como estava. Só exposição do estado; nenhuma conta muda. */
  aplicarB.abertura = abertura;
  return aplicarB;

  function aplicarB(q, dt) {
    const amp = +$('amp').value;
    const curso = amp * (+$('bB1').value);
    for (const v of Object.keys(VALVAS)) {
      /* o folheto tem inércia: a abertura persegue o estado do motor */
      const alvo = q[v] ? 1 : 0;
      const k = Math.min(1, (dt || .016) * 26);
      abertura[v] += (alvo - abertura[v]) * k;
    }
    const fE = (vaeMax - q.vAE) / Math.max(1e-6, vaeMax - vaeMin);
    const fD = (vadMax - q.vAD) / Math.max(1e-6, vadMax - vadMin);
    const fV = (vveMax - q.vVE) / Math.max(1e-6, vveMax - vveMin);
    const gA = amp * (+$('bB2').value);
    const gE = gA * fE, gD = gA * fD;
    const gV = amp * (+$('bB3').value) * fV;
    const gL = amp * (+$('bB4').value) * fV;
    const gI = amp * (+$('bB5').value) * impulso[indiceDe(fase)];

    for (const p of pecas) {
      const pos = p.malha.geometry.attributes.position, arr = pos.array;
      const base = p.base, dE = p.dE, dD = p.dD, dV = p.dV, dL = p.dL, dI = p.dI, c = p.cusp;
      let cx = 0, cy = 0, cz = 0;
      if (c) {
        /* ABERTA = recuada contra a parede; FECHADA = convergida no centro */
        const k = c.dist * 0.55 * abertura[c.valva] * curso;
        cx = c.dir.x * k; cy = c.dir.y * k; cz = c.dir.z * k;
      }
      for (let i = 0; i < pos.count; i++) {
        const j = i * 3;
        arr[j]     = base[j]     + cx + (dE ? dE[j]     * gE : 0) + (dD ? dD[j]     * gD : 0)
                                      + (dV ? dV[j]     * gV : 0) + (dL ? dL[j]     * gL : 0)
                                      + (dI ? dI[j]     * gI : 0);
        arr[j + 1] = base[j + 1] + cy + (dE ? dE[j + 1] * gE : 0) + (dD ? dD[j + 1] * gD : 0)
                                      + (dV ? dV[j + 1] * gV : 0) + (dL ? dL[j + 1] * gL : 0)
                                      + (dI ? dI[j + 1] * gI : 0);
        arr[j + 2] = base[j + 2] + cz + (dE ? dE[j + 2] * gE : 0) + (dD ? dD[j + 2] * gD : 0)
                                      + (dV ? dV[j + 2] * gV : 0) + (dL ? dL[j + 2] * gL : 0)
                                      + (dI ? dI[j + 2] * gI : 0);
      }
      pos.needsUpdate = true;
    }
  }
}

/* ══ AS LEGENDAS TRIDIMENSIONAIS ═══════════════════════════════════════
   O rótulo é HTML posicionado por projeção, não sprite dentro da cena. Duas
   razões: texto de sprite fica borrado ou custa uma textura por rótulo, e
   aqui o texto precisa continuar legível com o coração do tamanho de um
   coração. A camada não recebe toque, senão o rótulo rouba o arrasto de quem
   gira a peça.

   A ÂNCORA É UM VÉRTICE, não um centroide fixo. Se fosse ponto congelado, o
   rótulo descolaria da peça assim que ela começasse a bater — e é justamente
   batendo que alguém vai querer ler "cúspide anterior da mitral". Escolho na
   carga o vértice mais próximo do centro do grupo e passo a ler a posição
   DELE a cada quadro: a legenda acompanha a contração de graça, pelo mesmo
   campo que move a malha.

   Peça repetida é fragmento do mesmo vaso: dez malhas podem ser um ramo só,
   e a legenda é do GRUPO. Por isso a âncora se escolhe sobre a união das
   malhas do grupo, não sobre uma delas. */
const grupoAtivo = { valvas: false, vasos: false };
let ancoras = [];          // { el, malha, indice, grupo }

function montarLegendas(porNome, camada) {
  const v = new THREE.Vector3(), c = new THREE.Vector3();
  for (const grupo of ['valvas', 'vasos']) {
    for (const [rotulo, nomes] of LEGENDAS[grupo]) {
      const malhas = nomes.map(n => porNome.get(n)).filter(Boolean);
      if (!malhas.length) continue;

      /* centro do GRUPO, ponderado por número de vértices — assim um
         fragmento de 100 vértices não puxa a legenda tanto quanto um de
         2.000, e o rótulo cai onde o vaso realmente tem massa */
      c.set(0, 0, 0); let total = 0;
      for (const m of malhas) {
        const pos = m.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) { c.x += pos.getX(i); c.y += pos.getY(i); c.z += pos.getZ(i); }
        total += pos.count;
      }
      c.multiplyScalar(1 / Math.max(1, total));

      let melhor = null, dist = Infinity;
      for (const m of malhas) {
        const pos = m.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
          const d = v.distanceToSquared(c);
          if (d < dist) { dist = d; melhor = { malha: m, indice: i }; }
        }
      }
      const el = document.createElement('div');
      el.className = 'rotulo ' + (grupo === 'valvas' ? 'valva' : 'vaso');
      el.textContent = rotulo;
      el.hidden = true;
      camada.appendChild(el);
      ancoras.push({ el, malha: melhor.malha, indice: melhor.indice, grupo, peca: 'B' });
    }
  }
}

/* A VISTA EXTERNA USA O MESMO APARELHO. Nada aqui é próprio dela a não ser
   de onde vem a coordenada: lá o ponto é o vértice mais próximo do centro de
   um GRUPO de malhas nomeadas; aqui é o vértice mais próximo de uma
   coordenada escolhida a olho. Daí para a frente — caixinha, fio, cotovelo,
   coluna, brilho, ancoragem — é a mesma função, e é isso que faz as duas
   peças falarem a mesma língua. */
function montarMarcacoesExternas(malha, camada) {
  const pos = malha.geometry.attributes.position;
  for (const [rotulo, grupo, alvo] of MARCAS_EXTERNAS) {
    let indice = 0, menor = Infinity;
    for (let i = 0; i < pos.count; i++) {
      const dx = pos.getX(i) - alvo[0], dy = pos.getY(i) - alvo[1], dz = pos.getZ(i) - alvo[2];
      const d = dx * dx + dy * dy + dz * dz;
      if (d < menor) { menor = d; indice = i; }
    }
    const el = document.createElement('div');
    el.className = 'rotulo ' + (grupo === 'valvas' ? 'valva' : 'vaso');
    el.textContent = rotulo;
    el.hidden = true;
    camada.appendChild(el);
    ancoras.push({ el, malha, indice, grupo, peca: 'A' });
  }
}

const _p = new THREE.Vector3(), _pw = new THREE.Vector3();
const SVGNS = 'http://www.w3.org/2000/svg';
const MARGEM = 6;          // do rótulo à borda do quadro
const RESPIRO = 4;         // entre dois rótulos da mesma coluna

/* ── O FIO GUARDA A VERDADE ─────────────────────────────────────────────
   A versão anterior empurrava o rótulo para não bater no vizinho e não dizia
   nada: "Coronária direita" descia vinte pixels e passava a apontar para um
   lugar onde ela não está. Mentira silenciosa, e das piores, porque parece
   informação.

   Com fio, o rótulo pode ir para ONDE COUBER — a margem —, porque quem
   aponta é a linha, e a linha chega ao vértice exato. Foi ideia do professor,
   e é como os atlas fazem: legenda na borda, chamada até a peça.

   E resolve o "passando por trás": o ponto atrás da peça continua sendo o
   ponto certo. O fio só muda de traço — TRACEJADO quando o ponto está do
   outro lado —, então o aluno sabe que aquilo está oculto sem perder onde é. */
function desenharLegendas() {
  const camada = $('legendas'), svg = $('fios');
  const ligadas = grupoAtivo.valvas || grupoAtivo.vasos;
  if (!ligadas) {
    for (const a of ancoras) { a.el.hidden = true; if (a.fio) a.fio.style.display = 'none'; }
    return;
  }
  const w = canvas.clientWidth, h = canvas.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

  const postos = [];
  for (const a of ancoras) {
    if (a.peca !== atual || !grupoAtivo[a.grupo]) {
      a.el.hidden = true; if (a.fio) a.fio.style.display = 'none'; continue; }
    const pos = a.malha.geometry.attributes.position;
    _p.set(pos.getX(a.indice), pos.getY(a.indice), pos.getZ(a.indice));
    a.malha.localToWorld(_p);
    _pw.copy(_p);                       // guarda o mundo ANTES de projetar
    _p.project(cam);
    /* ATRÁS DA CÂMERA O PROJETADO VIRA ESPELHO: sem esta guarda o rótulo de
       uma peça que ficou às costas do observador aparece do lado oposto da
       tela, apontando para o nada. */
    if (_p.z > 1 || _p.z < -1) { a.el.hidden = true; if (a.fio) a.fio.style.display = 'none'; continue; }
    postos.push({ a, ax: (_p.x * .5 + .5) * w, ay: (-_p.y * .5 + .5) * h,
                  d: cam.position.distanceTo(_pw) });
  }

  /* ── DUAS COLUNAS ────────────────────────────────────────────────────
     O rótulo vai para a margem do lado em que o ponto está, e lá dentro só
     desliza na vertical. Assim o fio nunca atravessa a peça inteira para
     buscar legenda do outro lado, que era o risco de mandar tudo para uma
     coluna só. */
  const dCentro = cam.position.length(), raio = ALTURA * .6;
  for (const lado of ['esq', 'dir']) {
    const meus = postos.filter(t => (t.ax < w / 2) === (lado === 'esq'))
                       .sort((p, q) => p.ay - q.ay);
    let ultimo = -Infinity;
    for (const t of meus) {
      const el = t.a.el;
      el.hidden = false;
      el.classList.toggle('esq', lado === 'esq');
      el.classList.toggle('dir', lado === 'dir');
      if (!el.dataset.alt) { el.dataset.larg = el.offsetWidth || 120;
                             el.dataset.alt = el.offsetHeight || 18; }
      const lh = +el.dataset.alt, lw = +el.dataset.larg;
      /* empilha de cima para baixo respeitando a ordem vertical dos PONTOS:
         assim os fios não se cruzam, que é o que embaralha a leitura */
      let y = Math.max(t.ay, ultimo + lh + RESPIRO);
      y = Math.min(y, h - lh / 2 - 2);
      ultimo = y;
      const x = lado === 'esq' ? MARGEM : w - MARGEM;
      el.style.left = x + 'px';
      el.style.top = y + 'px';

      const frente = Math.max(0, Math.min(1, (dCentro + raio - t.d) / (2 * raio)));
      /* a profundidade continua no BRILHO, que é pista honesta: mais perto,
         mais aceso. Só saiu de cima do traço. */
      el.style.opacity = (.5 + frente * .5).toFixed(2);

      if (!t.a.fio) {
        const g = document.createElementNS(SVGNS, 'g');
        const linha = document.createElementNS(SVGNS, 'polyline');
        const ponto = document.createElementNS(SVGNS, 'circle');
        /* O MIOLO PRETO marca o ponto EXATO. O halo diz "é por aqui" e o
           miolo diz "é aqui": um chama o olho de longe, o outro dá a
           precisão de perto. Ele vem DEPOIS do ponto no grupo, para ficar
           por cima, e sem o filtro — se levasse o glow junto, brilharia e
           sumiria dentro da própria luz.

           CINZA, não preto: contra o halo aceso, o preto abria um poço e
           puxava demais; o cinza marca sem furar. */
        const miolo = document.createElementNS(SVGNS, 'circle');
        miolo.setAttribute('r', 1.8);
        miolo.setAttribute('fill', '#909490');
        /* O PONTO PRECISA SER MAIOR — pedido do professor, e ele tem razão:
           com 2,5 px ele sumia dentro da textura da peça e a chamada parecia
           terminar no nada.

           SEM ANEL PRETO. Ele existia para separar o ponto do fundo, e o glow
           passou a fazer isso melhor: o halo separa por LUZ, não por buraco.
           O anel, com o brilho por cima, ficava um vazio escuro no meio da
           luz — lia como furo, não como marca. */
        ponto.setAttribute('r', 5);
        g.append(linha, ponto, miolo); svg.appendChild(g);
        t.a.fio = g; t.a.linha = linha; t.a.ponto = ponto; t.a.miolo = miolo;
      }
      const cor = t.a.grupo === 'valvas' ? '#86efac' : '#ff9c8f';
      /* COTOVELO: um trecho horizontal curto saindo do rótulo antes de
         seguir para o ponto. Sem ele a linha nasce em diagonal colada no
         texto e parece rabisco; com ele, lê-se como chamada de atlas. */
      const xr = lado === 'esq' ? x + lw : x - lw;
      const xc = lado === 'esq' ? xr + 14 : xr - 14;
      t.a.linha.setAttribute('points', `${xr},${y} ${xc},${y} ${t.ax},${t.ay}`);
      t.a.linha.setAttribute('fill', 'none');
      t.a.linha.setAttribute('stroke', cor);
      t.a.linha.setAttribute('stroke-width', '2');    // fio mais marcado, a pedido
      /* ── O TRAÇO PASSOU A SER DO GRUPO, NÃO DA PROFUNDIDADE ──────────
         Antes o tracejado dizia "está atrás", e MEDIDO ele errava em 5 de 8:
         ele testava se o ponto estava na metade de trás da peça, que não é a
         mesma pergunta que "tem carne na frente". Trocar por oclusão de
         verdade seria pior — no mesmo instante, 7 dos 8 pontos estavam
         realmente ocultos, então quase toda linha ficaria tracejada e a
         distinção deixaria de distinguir. E custava 21,8 ms para oito raios,
         o que sozinho derrubaria a taxa de quadros.

         Agora o traço marca a FAMÍLIA, junto com a cor: valva verde e
         tracejada, vaso vermelho e contínuo. Deixa de prometer o que não
         cumpria, e de quebra a leitura para de depender só de cor — quem não
         distingue verde de vermelho continua distinguindo valva de vaso. */
      t.a.linha.setAttribute('stroke-dasharray',
        t.a.grupo === 'valvas' ? '4 3' : 'none');
      t.a.ponto.setAttribute('cx', t.ax);
      t.a.ponto.setAttribute('cy', t.ay);
      t.a.ponto.setAttribute('fill', cor);
      t.a.miolo.setAttribute('cx', t.ax);
      t.a.miolo.setAttribute('cy', t.ay);
      /* GLOW, a pedido — e ele trabalha, não só enfeita: dois halos, um
         apertado e um largo, na COR do grupo. O ponto passa a se destacar de
         qualquer carne embaixo sem precisar crescer mais, e o halo largo
         puxa o olho para a extremidade da chamada, que é onde a informação
         está. Mais apagado quando o ponto está atrás, pela opacidade do
         grupo, então o brilho não desmente o tracejado. */
      t.a.ponto.style.filter =
        `drop-shadow(0 0 3px ${cor}) drop-shadow(0 0 8px ${cor})`;
      t.a.fio.style.display = '';
      t.a.fio.style.opacity = (.55 + frente * .45).toFixed(2);
    }
  }
}

function pintarBotoesLegenda() {
  if (atual === 'T') {
    $('legValvas').disabled = $('legVasos').disabled = true;
    $('notaLegendas').textContent = 'Vista anatômica do tórax: use a atenuação para observar coração e vasos. Os rótulos das vistas cardíacas não são aplicados a este modelo.';
    return;
  }
  $('legValvas').setAttribute('aria-pressed', grupoAtivo.valvas);
  $('legVasos').setAttribute('aria-pressed', grupoAtivo.vasos);
  const ehInterna = atual === 'B';
  $('legValvas').disabled = $('legVasos').disabled = false;
  /* POR DENTRO É A VALVA, POR FORA É A SAÍDA. Mesmo interruptor, mesma cor,
     mesmo traço — muda o que se pode ver de cada lado da parede. */
  $('legValvas').textContent = ehInterna ? 'Valvas' : 'Saídas';
  const meus = ancoras.filter(a => a.peca === atual);
  const n = meus.filter(a => grupoAtivo[a.grupo]).length;
  $('notaLegendas').textContent = !n
    ? 'Dois interruptores independentes: um, o outro, ou os dois.'
    : n + ' de ' + meus.length + ' rótulos à vista. ' + (ehInterna
        ? 'As três paredes não recebem legenda — nenhuma delas é parede de átrio.'
        : RESSALVA_EXTERNA);
}
/* mede o quanto o teste por PROFUNDIDADE discorda da oclusão de verdade */
window.__oculto = () => {
  const raio = new THREE.Raycaster();
  const alvos = pecaB.raiz ? [pecaB.raiz] : [];
  const dCentro = cam.position.length(), R = ALTURA * .6;
  const dir = new THREE.Vector3(), pw = new THREE.Vector3();
  const t0 = performance.now();
  const linhas = [];
  for (const a of ancoras) {
    if (!grupoAtivo[a.grupo]) continue;
    const pos = a.malha.geometry.attributes.position;
    pw.set(pos.getX(a.indice), pos.getY(a.indice), pos.getZ(a.indice));
    a.malha.localToWorld(pw);
    const d = cam.position.distanceTo(pw);
    const porProfundidade = ((dCentro + R - d) / (2 * R)) < .5;
    dir.copy(pw).sub(cam.position).normalize();
    raio.set(cam.position, dir);
    const hits = raio.intersectObjects(alvos, true);
    const primeiro = hits.length ? hits[0].distance : Infinity;
    const porOclusao = primeiro < d - 1.5;
    linhas.push({ rotulo: a.el.textContent, dist: +d.toFixed(1),
                  profundidade: porProfundidade, oclusao: porOclusao,
                  discorda: porProfundidade !== porOclusao });
  }
  return { ms: +(performance.now() - t0).toFixed(1), n: linhas.length,
           discordam: linhas.filter(l => l.discorda).length, linhas };
};

/* Ferramenta de marcação da Vista Externa: recebe um ponto da TELA em
   fração (0..1) e devolve onde ele cai na malha, em coordenada LOCAL — que é
   a que sobrevive a girar a câmera. Sem isto eu estaria escolhendo âncora por
   palpite; com ela, escolho olhando e o número sai medido. */
window.pegarPonto = (fx, fy) => {
  if (!pecaA.raiz) return null;
  const raio = new THREE.Raycaster();
  raio.setFromCamera(new THREE.Vector2(fx * 2 - 1, -(fy * 2 - 1)), cam);
  const hits = raio.intersectObject(pecaA.raiz, true);
  if (!hits.length) return null;
  const h = hits[0];
  const local = h.object.worldToLocal(h.point.clone());
  return { malha: h.object.name || '(sem nome)',
           local: [local.x, local.y, local.z].map(v => +v.toFixed(3)),
           dist: +h.distance.toFixed(1) };
};
window.aproximar = k => { cam.position.multiplyScalar(k); ctl.update(); desenhaAgora(); };
window.girar = (h, v) => {   /* h e v em graus, em torno do alvo */
  const p = cam.position.clone().sub(ctl.target);
  const e = new THREE.Spherical().setFromVector3(p);
  e.theta += h * Math.PI / 180; e.phi = Math.max(.05, Math.min(Math.PI - .05, e.phi + v * Math.PI / 180));
  cam.position.copy(ctl.target).add(new THREE.Vector3().setFromSpherical(e));
  cam.lookAt(ctl.target); ctl.update(); desenhaAgora();
};
/* ── O RELATÓRIO DE PALCO ─────────────────────────────────────────────
   Escrito porque eu passei cinco rodadas adivinhando a causa de um palco
   preto na máquina do professor, com o navegador dele sabendo a resposta o
   tempo todo. Isto não pede console: escreve na moldura, e ele fotografa.

   Mede as cinco coisas que separam as causas possíveis — tamanho do desenho,
   onde está a câmera, o que está VISÍVEL na cena (e não só carregado), onde
   aquilo está no mundo, e se o WebGL entregou pixels. */
function relatorioDoPalco() {
  const caixa = canvas.getBoundingClientRect();
  const linhas = [];
  const diz = (k, v) => linhas.push(k + ': ' + v);

  diz('caixa na tela', Math.round(caixa.width) + ' x ' + Math.round(caixa.height));
  diz('buffer de desenho', canvas.width + ' x ' + canvas.height);
  diz('devicePixelRatio', devicePixelRatio);
  diz('camera', cam.position.toArray().map(v => v.toFixed(1)).join(', ')
      + '  aspect ' + (isFinite(cam.aspect) ? cam.aspect.toFixed(2) : String(cam.aspect)));
  diz('alvo', ctl.target.toArray().map(v => v.toFixed(1)).join(', '));

  /* VISÍVEL não é o mesmo que CARREGADO — e foi essa confusão que me custou
     uma rodada: o caminho da RA força `visible = true` num clone, então ele
     funciona mesmo com a cena inteira invisível. */
  let malhas = 0, visiveis = 0;
  const bb = new THREE.Box3();
  cena.traverse(o => {
    if (!o.isMesh) return;
    malhas++;
    let v = o, ok = true;
    while (v) { if (!v.visible) { ok = false; break; } v = v.parent; }
    if (!ok) return;
    visiveis++;
    bb.expandByObject(o);
  });
  diz('malhas na cena', malhas + ', visíveis ' + visiveis);
  diz('peça atual', atual + '  (A carregada: ' + !!pecaA.raiz + ', B carregada: ' + !!pecaB.raiz + ')');
  if (visiveis && !bb.isEmpty()) {
    const t = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    diz('caixa do que se vê', t.toArray().map(v => v.toFixed(1)).join(' x '));
    diz('centro dela', c.toArray().map(v => v.toFixed(1)).join(', '));
    diz('distância da câmera', cam.position.distanceTo(c).toFixed(1));
  } else {
    diz('caixa do que se vê', 'NADA VISÍVEL');
  }

  /* o teste final: o WebGL entregou pixel com cor? Precisa de leitura logo
     após um desenho, senão o buffer já foi limpo. */
  let pintados = 'não medido';
  try {
    r.render(cena, cam);
    const gl = r.getContext();
    const w = Math.min(canvas.width, 400), h = Math.min(canvas.height, 400);
    const buf = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    let n = 0;
    for (let i = 0; i < buf.length; i += 4)
      if (buf[i] > 12 || buf[i + 1] > 12 || buf[i + 2] > 12) n++;
    pintados = n + ' de ' + (w * h);
  } catch (e) { pintados = 'erro: ' + e.message; }
  diz('pixels com cor', pintados);

  try {
    const gl = r.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    diz('webgl', (gl.getParameter(gl.VERSION) || '') + (ext ? ' · ' + gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''));
    diz('contexto perdido', gl.isContextLost());
  } catch (e) { diz('webgl', 'não consegui ler: ' + e.message); }

  diz('navegador', navigator.userAgent);

  const el = $('falha');
  el.hidden = false;
  /* `String.fromCharCode(10)` e não uma quebra escrita à mão: este arquivo já
     foi editado por script duas vezes, e nas duas a contrabarra não
     sobreviveu — virou quebra de linha DENTRO da string e derrubou a página
     inteira com "Invalid or unexpected token". */
  el.innerHTML = '<b>Relatório do palco</b><code>' + linhas.join(String.fromCharCode(10)) + '</code>' +
    '<p class="pedido">Fotografe esta caixa inteira — é ela que diz onde quebrou.</p>';
}
$('diag')?.addEventListener('click', relatorioDoPalco);
window.relatorioDoPalco = relatorioDoPalco;

window.camAtual = () => ({ pos: cam.position.toArray().map(v=>+v.toFixed(1)),
                           alvo: ctl.target.toArray().map(v=>+v.toFixed(1)) });

window.legendas = () => ({ ...grupoAtivo, rotulos: ancoras.length,
  visiveis: ancoras.filter(a => !a.el.hidden).length });

/* ══ CARGA DAS DUAS PEÇAS ══════════════════════════════════════════════ */
const pecaA = { raiz: null, aplicar: null }, pecaB = { raiz: null, aplicar: null };
const pecaT = { raiz: null, aplicar: null, alturaM: .4 };
const pecaDe = qual => qual === 'T' ? pecaT : qual === 'A' ? pecaA : pecaB;
const nomeDaVista = qual => qual === 'T' ? 'Vista no tórax' : qual === 'A' ? 'Vista Externa' : 'Vista Interna';
let cargaTorax = null;
let vistaPedida = 'B';

function atenuarTorax() {
  pecaT.raiz?.traverse(o => {
    if (!o.isMesh || !o.userData.contextoToracico) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      const atenuar = $('atenuarTorax').checked;
      m.opacity = atenuar ? .16 : o.userData.opacidadeOriginal;
      m.transparent = atenuar || o.userData.transparenciaOriginal;
      m.depthWrite = !atenuar;
      m.needsUpdate = true;
    }
  });
  desenhaAgora();
}

async function abrirTorax() {
  vistaPedida = 'T';
  if (!pecaT.raiz) {
    $('pT').disabled = true;
    $('toraxStatus').textContent = 'Carregando a vista no tórax…';
    cargaTorax ??= carregador.loadAsync(MODELO_T).then(g => {
      const raiz = g.scene;
      raiz.updateMatrixWorld(true);
      const caixa = new THREE.Box3().setFromObject(raiz);
      const altura = caixa.getSize(new THREE.Vector3()).y;
      pecaT.alturaM = altura > 1 ? altura / 1000 : altura;
      raiz.scale.multiplyScalar(ALTURA / altura);
      raiz.updateMatrixWorld(true);
      raiz.position.sub(new THREE.Box3().setFromObject(raiz).getCenter(new THREE.Vector3()));
      raiz.traverse(o => {
        if (!o.isMesh) return;
        o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone();
        if (/^(lobo_|costela_|cartilages_|sternum_|vertebra_|clavicula_|escapula_|diafragma_)/.test(o.name)) {
          o.userData.contextoToracico = true;
          const m = Array.isArray(o.material) ? o.material[0] : o.material;
          o.userData.opacidadeOriginal = m.opacity;
          o.userData.transparenciaOriginal = m.transparent;
        }
      });
      pecaT.raiz = raiz;
      pecaT.aplicar = () => {};
      raiz.visible = false;
      cena.add(raiz);
      atenuarTorax();
    }).catch(err => { cargaTorax = null; throw err; });
    try {
      await cargaTorax;
      $('toraxStatus').textContent = '';
    } catch (err) {
      $('toraxStatus').textContent = 'Não foi possível carregar o tórax. As vistas interna e externa continuam disponíveis; toque em Vista no tórax para tentar novamente.';
      return;
    } finally { $('pT').disabled = false; }
  }
  if (vistaPedida === 'T') { trocar('T'); prepararRA(); }
}
let atual = 'B';
/* O TAMANHO NA MESA sai do arquivo: o BodyParts3D é milimétrico, então a
   caixa do B mede a própria altura anatômica. Fica aqui um valor de partida
   caso o B não carregue; `montarB` o substitui pelo medido. */
let alturaRealM = .105;

const carregador = new GLTFLoader();
carregador.load(MODELO_B, g => {
  g.scene.updateMatrixWorld(true);
  const malhas = [];
  g.scene.traverse(o => { if (o.isMesh && o.name) { o.geometry = o.geometry.clone(); malhas.push(o); } });
  $('pB').disabled=false;
  pecaB.raiz = g.scene;
  corDoB(malhas);
  pecaB.aplicar = montarB(g.scene, malhas);
  montarLegendas(new Map(malhas.map(m => [m.name, m])), $('legendas'));
  cena.add(g.scene);
  if (vistaPedida === 'B') trocar('B');
});
carregador.load(MODELO_A, g => {
  let malha = null;
  g.scene.traverse(o => { if (o.isMesh && !malha) { o.geometry = o.geometry.clone(); malha = o; } });
  if (!malha) return;
  pecaA.raiz = g.scene;
  corDoA(malha);
  pecaA.aplicar = montarA(g.scene, malha);
  montarMarcacoesExternas(malha, $('legendas'));
  g.scene.visible = false;
  cena.add(g.scene);
  $('pA').disabled = false;
  desenhaAgora();
});

function trocar(qual) {
  vistaPedida = qual;
  if (qual === 'T' && !pecaT.aplicar) return;
  if (qual === 'A' && !pecaA.aplicar) return;
  if (qual === 'B' && !pecaB.aplicar) return;
  atual = qual;
  $('modeloStatus').hidden=true;
  if (pecaA.raiz) pecaA.raiz.visible = qual === 'A';
  if (pecaB.raiz) pecaB.raiz.visible = qual === 'B';
  if (pecaT.raiz) pecaT.raiz.visible = qual === 'T';
  $('pT').setAttribute('aria-pressed', qual === 'T');
  $('toraxControls').hidden = qual !== 'T';
  $('cicloTesteBox').hidden = qual === 'T' || !/Android/i.test(navigator.userAgent);
  $('pA').setAttribute('aria-pressed', qual === 'A');
  $('pB').setAttribute('aria-pressed', qual === 'B');
  $('avA').hidden = qual !== 'A';
  $('avB').hidden = qual !== 'B';
  // As duas fontes permanecem identificadas abaixo da RA, independentemente da vista.
  pintarBotoesLegenda();
  $('notaValvas').textContent = qual === 'B'
    ? 'Aqui as onze cúspides estão desenhadas: elas obedecem a estes estados, que o motor deriva das PRESSÕES.'
    : 'A Vista Externa é casca fechada e não tem cúspides para desenhar. Os estados abaixo continuam sendo os do motor.';
  if (qual === 'T') $('notaValvas').textContent = 'O tórax é um modelo anatômico estático; as valvas e pressões abaixo são leituras do motor, não movimentos deste arquivo.';
  $('vistaLabel').textContent=nomeDaVista(qual);atualizarExecucao();
  desenhaAgora();
}

/* ══ O QUADRO ══════════════════════════════════════════════════════════ */
function aplicar(dt) {
  const q = em(sim, fase);
  const peca = pecaDe(atual);
  if (peca.aplicar) peca.aplicar(q, dt);

  for (const v of Object.keys(VALVAS)) {
    const el = $('e_' + v);
    el.textContent = q[v] ? 'aberta' : 'fechada';
    el.className = q[v] ? 'aberta' : 'fechada';
  }
  const fE = (vaeMax - q.vAE) / Math.max(1e-6, vaeMax - vaeMin);
  const fV = (vveMax - q.vVE) / Math.max(1e-6, vveMax - vveMin);
  $('lfase').textContent = FASE[faseDe(q, em(sim, (fase - .004 + 1) % 1))] || '—';
  $('lpve').textContent = q.pVE.toFixed(0) + ' mmHg';
  $('lpae').textContent = q.pAE.toFixed(0) + ' mmHg';
  for(const [id,p] of [['uPve',q.pVE],['uPae',q.pAE],['uPao',q.pAo]])$(id).textContent=mmHgParaCmH2O(p).toFixed(1).replace('.',',')+' cmH₂O';
  $('lpao').textContent = q.pAo.toFixed(0) + ' mmHg';
  $('lvve').textContent = q.vVE.toFixed(0) + ' ml  (' + (fV * 100).toFixed(0) + '% esvaziado)';
  $('lvae').textContent = q.vAE.toFixed(0) + ' / ' + q.vAD.toFixed(0) + ' ml';
  $('limp').textContent = (impulso[indiceDe(fase)] * 100).toFixed(0) + '%';
  $('vfase').textContent = fase.toFixed(3);
  $('fase').value = fase.toFixed(3);

  /* AS TRÊS LEITURAS NO MESMO RELÓGIO. O cursor do Wiggers é a MESMA `fase`
     que move a peça — não há um segundo tempo onde guardar um desencontro. */
  desenharWiggers(sim, fase);
  $('leletrico').textContent = estruturaAtiva(q.t)
    .map(id => (CONDUCAO.find(c => c.id === id) || {}).nome)
    .filter(Boolean).join(' · ') || 'em repouso';
  const d = duracoes(fc);
  $('lsisdia').textContent =
    (d.sistole * 1000).toFixed(0) + ' / ' + (d.diastole * 1000).toFixed(0) + ' ms';
  /* a coronária esquerda só enche na diástole: é esta linha que mostra o que
     a taquicardia come. Medido na própria função, e não de memória: 39,0 s
     por minuto a 60 bpm contra 23,6 s a 180. */
  $('lcoronaria').textContent = tempoDiastolicoPorMinuto(fc).toFixed(0) + ' s';
}

/* DESENHA POR CONTA PRÓPRIA. O painel do navegador congela o
   requestAnimationFrame, e se a única atualização estiver dentro do laço a
   página parece morta — é a regra da casa, e já custou caro antes. */
/* `__vivo` avisa ao vigia lá de cima que o palco chegou a desenhar. Sem
   isto, os 20 s disparariam mesmo com a página inteira funcionando. */
function desenhaAgora() { window.__vivo = true; aplicar(.016); r.render(cena, cam); desenharLegendas(); prepararRA(); }
window.poeFase = f => { fase = ((f % 1) + 1) % 1; desenhaAgora(); };
window.trocaPeca = trocar;
window.pecaAtual = () => atual;
/* DIAGNÓSTICO. O painel do navegador devolve quadro velho no screenshot, e
   já custou meia dúzia de idas e vindas neste repositório. Aqui a pergunta
   "o que está na tela" se responde por DADO: quantas malhas visíveis, e que
   caixa elas ocupam. A tem uma malha; B tem 79. */
window.diag = () => {
  let n = 0; const caixa = new THREE.Box3();
  cena.traverse(o => { if (o.isMesh && o.visible && o.parent && o.parent.visible !== false) {
    let v = o, ok = true;
    while (v) { if (!v.visible) { ok = false; break; } v = v.parent; }
    if (ok) { n++; caixa.expandByObject(o); } } });
  const t = caixa.getSize(new THREE.Vector3());
  return { atual, malhasVisiveis: n,
    caixa: [t.x, t.y, t.z].map(v => +v.toFixed(1)),
    aCarregou: !!pecaA.aplicar, bCarregou: !!pecaB.aplicar };
};

/* ── A RÉGUA DESTA PÁGINA ───────────────────────────────────────────────
   As páginas de efeito mediram cada campo sozinho; aqui a pergunta é outra e
   mais simples: A PEÇA SE MEXE, e quanto? Guarda a pose de repouso, varre o
   ciclo e devolve o quanto o vértice mais empurrado andou — em unidades de
   tela, onde as duas peças têm 120 de altura e portanto são comparáveis.
   Também conta quantos instantes ficam acima de 10% do máximo: é o que
   separa um batimento de um espasmo. */
window.excursao = (qual = atual, n = 40) => {
  const guarda = { fase, batendo };
  batendo = false;
  trocar(qual);
  const alvos = [];
  cena.traverse(o => {
    if (!o.isMesh) return;
    let v = o, ok = true;
    while (v) { if (!v.visible) { ok = false; break; } v = v.parent; }
    if (ok) alvos.push(o);
  });
  const repouso = alvos.map(m => null);
  const maxPorQuadro = [];
  for (let k = 0; k < n; k++) {
    fase = k / n; aplicar(.016);
    let pior = 0;
    alvos.forEach((m, i) => {
      const arr = m.geometry.attributes.position.array;
      if (!repouso[i]) { repouso[i] = new Float32Array(arr); return; }
      const e = m.matrixWorld.elements;
      const esc = Math.hypot(e[0], e[1], e[2]);      // as peças vivem em escalas diferentes
      for (let j = 0; j < arr.length; j += 3) {
        const d = Math.hypot(arr[j] - repouso[i][j], arr[j+1] - repouso[i][j+1],
                             arr[j+2] - repouso[i][j+2]) * esc;
        if (d > pior) pior = d;
      }
    });
    maxPorQuadro.push(pior);
  }
  fase = guarda.fase; batendo = guarda.batendo; desenhaAgora();
  const pico = Math.max(...maxPorQuadro);
  return { peca: qual, malhas: alvos.length,
           excursaoMaxUn: +pico.toFixed(2),
           instantesAtivos: maxPorQuadro.filter(v => v > pico * .1).length + '/' + n,
           faseDoPico: +(maxPorQuadro.indexOf(pico) / n).toFixed(3),
           traco: maxPorQuadro.map(v => +v.toFixed(1)) };
};

for (const [id, grupo] of [['legValvas', 'valvas'], ['legVasos', 'vasos']]) {
  $(id).onclick = () => {
    grupoAtivo[grupo] = !grupoAtivo[grupo];
    pintarBotoesLegenda();
    desenhaAgora();
  };
}
pintarBotoesLegenda();

/* ── DOIS INSTANTES QUE VALEM UMA AULA ──────────────────────────────────
   A RA manda uma FOTO — o USDZ não carrega animação. Mas o professor viu o
   que fazer com isso: se dá para ampliar, o aluno põe as DUAS fotos na mesa e
   anda entre elas. Não é a valva batendo; é a valva em dois estados, do
   tamanho real, com o corpo em volta.

   As fases não foram escolhidas a olho: varri o ciclo procurando o instante
   em que cada par de valvas está aberto COM O VENTRÍCULO O MAIS CHEIO
   POSSÍVEL. Isso importa porque, se um dos instantes fosse de coração vazio,
   o aluno atribuiria à valva uma diferença que é de VOLUME — assim os dois
   vão à mesa praticamente do mesmo tamanho (119 e 113 ml) e a única coisa que
   muda é qual par está aberto. Medido: enchimento em 0,250, ejeção em 0,367.

   E param a peça antes, porque batendo não se manda. */
function instante(f) {
  pausar();
  window.poeFase(f);
}
$('arEnche').onclick=()=>instante(faseDoInstante(sim,'enchimento'));
$('arEjeta').onclick=()=>instante(faseDoInstante(sim,'ejecao'));

$('pA').onclick = () => trocar('A');
$('pB').onclick = () => trocar('B');
$('pT').onclick = abrirTorax;
$('atenuarTorax').onchange = () => { atenuarTorax(); prepararRA(); };
function atualizarExecucao(){
 $('iniciar').disabled=batendo;$('pausar').disabled=!batendo;
 $('cicloEstado').textContent=(batendo?(cicloRestante>0?'Executando um ciclo':'Em execução'):'Pausado')+' · '+nomeDaVista(atual)+(atual==='T'?' · anatomia estática':'');
}
function executarCiclo(dt){
 if(!batendo)return;
 let passo=Math.max(0,dt)/duracoes(fc).rr*(+$('lento').value);
 if(cicloRestante>0){passo=Math.min(passo,cicloRestante);cicloRestante-=passo;if(cicloRestante<1e-9){cicloRestante=0;batendo=false}}
 fase=(fase+passo)%1;aplicar(dt);atualizarExecucao();if(!batendo)prepararRA();
}
function pausar(){batendo=false;cicloRestante=0;atualizarExecucao();desenhaAgora()}
$('iniciar').onclick=()=>{cicloRestante=0;batendo=true;atualizarExecucao();prepararRA()};
$('pausar').onclick=pausar;
$('umCiclo').onclick=()=>{cicloRestante=1;batendo=true;atualizarExecucao();prepararRA()};
$('reiniciar').onclick=()=>{pausar();fase=.3;desenhaAgora()};
const parametros=['fase','bpm','lento','amp','aA1','aA2','aA3','aA4','aA5','aAnc','bB1','bB2','bB3','bB4','bB5'];
const padroes=Object.fromEntries(parametros.map(id=>[id,$(id).defaultValue]));
$('restaurarParametros').onclick=()=>{pausar();for(const id of parametros)$(id).value=padroes[id];for(const id of parametros)$(id).dispatchEvent(new Event('input'));trocar('B');restaurarVista()};
$('fase').addEventListener('input',e=>{const escolhida=+e.currentTarget.value;pausar();fase=escolhida;desenhaAgora()});
$('bpm').addEventListener('input', e => {
  fc = parseInt(e.currentTarget.value, 10); $('vbpm').textContent = fc;
  sim = simular(fc); escalas(); desenhaAgora();
});
$('lento').addEventListener('input', e => { $('vlento').textContent = (+e.currentTarget.value).toFixed(2); });
for (const [id, alvo, casas] of [['amp','vamp',2],
    ['aA1','vaA1',2],['aA2','vaA2',2],['aA3','vaA3',0],['aA4','vaA4',2],['aA5','vaA5',2],['aAnc','vaAnc',0],
    ['bB1','vbB1',2],['bB2','vbB2',3],['bB3','vbB3',3],['bB4','vbB4',3],['bB5','vbB5',1]]) {
  $(id).addEventListener('input', e => {
    $(alvo).textContent = (+e.currentTarget.value).toFixed(casas); desenhaAgora();
  });
}

/* ══ A RA · UM INSTANTE, PORQUE O FORMATO NÃO CARREGA MAIS QUE ISSO ═════
   Conferido no arquivo vivo, não de memória: o `USDZExporter` do three.js
   r0.180 tem ZERO ocorrências de `timeSamples`, `animation`, `skel` e
   `morph`. O modelo que chega ao iPhone é sempre uma FOTO. Não há contorno
   por código nosso, e fingir batimento em RA seria mentir para o aluno.

   Então a RA recebe O INSTANTE QUE ESTÁ NA TELA. A página abre parada na
   fase 0,300 — ventrículo cheio, 120 ml, as quatro valvas fechadas —, que é
   o instante fixo da mesa e a pose que os atlas usam. Mas como o cursor de
   fase pára em qualquer ponto, sai de graça a lição melhor: pare na sístole
   final, mande para a mesa, pare na diástole, mande de novo, e ponha os dois
   lado a lado. Dois instantes do mesmo coração, do tamanho de verdade.

   BATENDO NÃO SE MANDA. Não é limitação de código — é que um instante só faz
   sentido se alguém o escolheu. Com a peça batendo o botão desliga e diz por
   quê.

   O TAMANHO SAI DO ARQUIVO. O BodyParts3D é milimétrico, e a caixa do B mede
   a própria altura anatômica; é ela que vira metro. O A não tem escala
   própria (é scan), então herda a mesma altura — que é justamente o que
   torna as duas comparáveis quando ficam lado a lado na mesa. Conferido no
   pacote exportado: matriz do nó raiz com escala 0,001, caixa final de
   0,116 x 0,103 x 0,106 m, base a 0,3 mm do chão.

   `ar-scale="auto"`, e não "fixed". Eu tinha travado a escala com um
   argumento que era estético disfarçado de pedagógico — "um coração que se
   estica com pinça vira brinquedo". O professor derrubou: *"aprender é
   brincar e se aprende assim"*, e ampliar até a valva, no ponto exato, é uma
   experiência que só a RA dá. O modelo NASCE em 10 cm, que é a escala
   verdadeira e é o que ensina; a partir dali o aluno estica se quiser. */
let arUrl = null, prepId = 0, temporizador = null;
const ehQuickLook = /iPad|iPhone|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* O QUICK LOOK ABRE NO MODO OBJETO, não na câmera. O iOS antigo abria direto,
   e a frase "toque para abrir a câmera" virou mentira sozinha — custou um
   diagnóstico inteiro, com o professor tocando e recebendo objeto parado. */
const COMO_ABRIR = ehQuickLook
  ? 'Toque, e depois em "AR" no alto da tela para ir à câmera.'
  : 'Toque para abrir a câmera.';

/* ══ BATENDO → A RA ABRE O CICLO EM MOVIMENTO (como a Célula viva) ══════
   Com a peça batendo, o botão principal deixa de pedir uma pausa e abre os
   arquivos públicos do ciclo (ciclos/nivel-1 = Vista Externa, nivel-2 = Vista
   Interna), os mesmos de "Ciclo em movimento". No iPhone o movimento vai no
   USDZ por esqueleto (scripts/esqueleto-ios.py): o Quick Look não toca blend
   shapes, e era por isso que os dois corações chegavam parados. Pausado,
   continua tudo como antes: o instante escolhido vai à mesa. A vista no tórax
   é anatômica e segue estática. */
/* var, e não let: prepararRA pode rodar antes desta linha (sem zona morta). */
var VERSAO_CICLO_RA = 'esqueleto-20261030b';
var cicloRA = null, cicloCarregado = '';
/* Na mesa: 'ciclo' (padrão) manda o batimento; 'instante' manda a fase escolhida, parada. */
var modoMesa = 'ciclo';
function querCiclo() { return atual !== 'T' && (batendo || modoMesa === 'ciclo'); }
function prepararCicloRA() {
  const n = atual === 'A' ? 1 : 2;
  const base = new URL('./ciclos/nivel-' + n, import.meta.url).href, versao = VERSAO_CICLO_RA || 'esqueleto-20261030b';
  const links = { glb: base + '.glb?v=' + versao, usdz: base + '.usdz?v=' + versao };
  cicloRA = links;
  const v = $('arViewer');
  v.setAttribute('ios-src', links.usdz);
  if (v.src !== links.glb || v.getAttribute('src') !== links.glb) { v.removeAttribute('src'); v.setAttribute('src', links.glb); }
  const pronto = ehQuickLook || (cicloCarregado === links.glb && v.canActivateAR);
  $('launchAR').disabled = !pronto;
  $('raStatus').textContent = pronto
    ? 'Ciclo em movimento: a RA abre o ciclo cardíaco batendo (75 bpm, parâmetros de referência; os ajustes da página não mudam o arquivo). ' + COMO_ABRIR
    : cicloCarregado === links.glb
      ? 'Ciclo em movimento pronto, mas este navegador não abre RA. Use o Safari no iPhone/iPad ou o Chrome no Android.'
      : 'Carregando o ciclo em movimento para a RA…';
}
function abrirCicloIOS() {
  let doc = document; try { if (top.document) doc = top.document; } catch {}
  const a = doc.createElement('a'); a.rel = 'ar'; a.href = cicloRA.usdz; a.append(doc.createElement('img'));
  a.style.display = 'none'; doc.body.append(a); a.click(); setTimeout(() => a.remove(), 4000);
}

function prepararRA() {
  clearTimeout(temporizador);
  if (typeof atualizarModoMesa === 'function') atualizarModoMesa();
  const id=++prepId;
  if (querCiclo()) { prepararCicloRA(); return; }
  if (batendo) {
    cicloRA = null;
    $('launchAR').disabled = true;
    $('raStatus').textContent = 'A peça está batendo. Pare em um instante para mandá-lo à mesa.';
    return;
  }
  if (cicloRA) { $('arViewer').removeAttribute('ios-src'); $('arViewer').removeAttribute('src'); }
  cicloRA = null;
  $('launchAR').disabled = true;
  $('raStatus').textContent = 'Preparando o instante para a câmera…';
  temporizador = setTimeout(async () => {
    try {
      const peca = pecaDe(atual);
      const alturaExportada = atual === 'T' ? pecaT.alturaM : alturaRealM;
      if (!peca.raiz) return;
      /* clone(true) COMPARTILHA geometria e material com a cena da tela — e é
         o que se quer aqui, porque a geometria já está deformada no instante
         escolhido. Quem precisar mexer (a paleta, as gêmeas) clona por conta
         própria dentro de `prepararParaRA`. */
      const clone = peca.raiz.clone(true);
      clone.visible = true;
      clone.traverse(o => { o.visible = true; });
      clone.updateMatrixWorld(true);
      const caixa = new THREE.Box3().setFromObject(clone);
      const tam = caixa.getSize(new THREE.Vector3());
      clone.scale.multiplyScalar(alturaExportada / (tam.y || 1));
      clone.updateMatrixWorld(true);
      /* de pé no chão: centrado em x e z, e a BASE em y = 0 — senão o Quick
         Look afunda metade da peça no piso */
      const c2 = new THREE.Box3().setFromObject(clone);
      clone.position.set(clone.position.x - (c2.min.x + c2.max.x) / 2,
                         clone.position.y - c2.min.y,
                         clone.position.z - (c2.min.z + c2.max.z) / 2);
      /* ── SEM NORMAL NÃO HÁ SOMBRA ────────────────────────────────────
         O GLB do BodyParts3D traz só POSITION. Na tela isso não aparece
         porque o GLTFLoader compensa marcando `flatShading`, e o shader
         calcula a normal por derivada — muleta que existe no three.js e NÃO
         existe no USDZ. Medido no pacote exportado: 79 de 79 malhas saíam sem
         NORMAL, e o coração chegava ao iPhone CHAPADO, como recorte de papel.
         A cor estava certa o tempo todo; o que faltava era com o que sombrear.

         A geometria é clonada antes, porque `clone(true)` COMPARTILHA a
         geometria com a cena da tela — calcular normal direto nela mudaria o
         que está sendo mostrado, e o que se manda para a mesa tem de ser o
         que se vê, sem efeito colateral no sentido contrário.

         Normal SUAVE, não plana: a malha é indexada, então a média por
         vértice sai contínua, e um coração é superfície orgânica. O facetado
         da tela é artefato de arquivo, não escolha de desenho. */
      let semNormal = 0;
      clone.traverse(o => {
        if (!o.isMesh || o.geometry.attributes.normal) return;
        o.geometry = o.geometry.clone();
        o.geometry.computeVertexNormals();
        semNormal++;
      });
      const conta = prepararParaRA(clone);
      conta.normaisCalculadas = semNormal;
      const wrap = new THREE.Group(); wrap.add(clone);
      const buf = await new GLTFExporter().parseAsync(wrap, { binary: true, onlyVisible: true });
      if (id !== prepId) return;
      if (arUrl) URL.revokeObjectURL(arUrl);
      arUrl = URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' }));
      ultimoPacote = { id, bytes: buf.byteLength, conta, peca: atual, fase: +fase.toFixed(3),
                       alturaM: alturaExportada };
      $('arViewer').src = arUrl;
    } catch (err) {
      console.error(err);
      $('raStatus').textContent = 'Não foi possível preparar o instante para RA.';
    }
  }, 350);
}
let ultimoPacote = null;
window.pacoteRA = () => ultimoPacote;

$('arViewer').addEventListener('load', () => {
  if (cicloRA && $('arViewer').getAttribute('src') === cicloRA.glb) { cicloCarregado = cicloRA.glb; if (querCiclo()) prepararCicloRA(); return; }
  if(querCiclo()||batendo||!ultimoPacote||ultimoPacote.id!==prepId)return;
  const mb = ultimoPacote ? (ultimoPacote.bytes / 1048576).toFixed(1) : '?';
  if ($('arViewer').canActivateAR) {
    $('launchAR').disabled = false;
    $('raStatus').textContent = `Pronto · fase ${fase.toFixed(3)} · ${ultimoPacote.alturaM.toFixed(3)} m ` +
      `· ${mb} MB. ${COMO_ABRIR}`;
  } else {
    $('launchAR').disabled = true;
    $('raStatus').textContent = `Instante pronto (${mb} MB), mas este navegador não abre RA. ` +
      'Use o Safari no iPhone/iPad ou o Chrome no Android.';
  }
});
$('arViewer').addEventListener('error', () => {
  $('raStatus').textContent = 'O instante não carregou no visualizador de RA.';
});
function atualizarModoMesa() {
  const ehT = atual === 'T';
  for (const [id, m] of [['mesaCiclo', 'ciclo'], ['mesaInstante', 'instante']]) {
    const b = $(id); if (!b) continue;
    b.setAttribute('aria-pressed', String(!ehT && modoMesa === m));
    b.disabled = ehT && m === 'ciclo';
  }
}
for (const [id, m] of [['mesaCiclo', 'ciclo'], ['mesaInstante', 'instante']]) {
  const b = $(id); if (b) b.addEventListener('click', () => { modoMesa = m; atualizarModoMesa(); prepararRA(); });
}
$('launchAR').addEventListener('click', () => {
  if (cicloRA && ehQuickLook) { abrirCicloIOS(); return; }
  try { $('arViewer').activateAR(); }
  catch (err) { $('raStatus').textContent = 'A câmera não abriu. Verifique a permissão do navegador.'; }
});

/* ══ CICLO NA MESA (protótipo, Android) ═════════════════════════════════
   O instante continua igual, em todos os aparelhos: é o modo de cima. Este é
   um SEGUNDO modo, separado: o batimento de verdade, AMOSTRADO DO MOTOR e
   gravado no GLB como blend shapes (morph targets) com uma animação em loop.

   POR QUE SÓ NO ANDROID. Lá, a WebXR do model-viewer desenha com o three.js,
   que toca a animação de morph do glTF. O iPhone (AR Quick Look) só lê USDZ, e
   a conversão automática do model-viewer não leva animação — no iPhone vale o
   instante escolhido, como sempre. Atenção registrada: o Scene Viewer do
   Google também NÃO aceita morph targets (MORPH_TARGET_USED na especificação
   dele); o ciclo depende da WebXR do Chrome.

   COMO SE AMOSTRA. Exatamente o desenho da tela: fase k/(2N) no relógio
   global, `peca.aplicar(em(sim, fase), dt)` — a mesma função, os mesmos
   controles. A Vista Interna tem um estado que depende do tempo, a INÉRCIA
   dos folhetos (abertura persegue o motor a 26/s). Para reproduzir a tela a
   1×, o motor anda em quadros de dt = RR/M, com M múltiplo de 2N e dt ≤ 1/60 s
   (a 75 bpm, exatamente 60 quadros/s): um ciclo inteiro de aquecimento, e as
   amostras saem do segundo. Pares são alvos; ímpares conferem a interpolação;
   uma amostra a mais (fase 1) confere o fechamento do laço. No fim, fase,
   execução, inércia e geometria da tela voltam exatamente como estavam.

   REPOUSO. É a peça com a amplitude visual em zero: todo deslocamento das
   duas vistas é multiplicado por ela, então amplitude 0 devolve a geometria
   do arquivo. O controle volta ao valor da tela antes de qualquer amostra. */
const N_CICLO = 24;
const ehAndroid = /Android/i.test(navigator.userAgent);
let ultimoCiclo = null, cicloUrl = null;

function amostrarCiclo(qual, N) {
  const peca = qual === 'A' ? pecaA : pecaB;
  if (!peca.aplicar) throw new Error('peça ainda não carregada');
  const malhas = [];
  peca.raiz.traverse(o => { if (o.isMesh) malhas.push(o); });
  const guarda = {
    fase, batendo, amp: $('amp').value,
    abertura: peca.aplicar.abertura ? { ...peca.aplicar.abertura } : null,
    pos: malhas.map(m => new Float32Array(m.geometry.attributes.position.array)),
    nor: malhas.map(m => m.geometry.attributes.normal ? new Float32Array(m.geometry.attributes.normal.array) : null),
  };
  const copia = () => malhas.map(m => new Float32Array(m.geometry.attributes.position.array));
  batendo = false;
  try {
    $('amp').value = '0';
    peca.aplicar(em(sim, fase), .016);
    const repouso = copia();
    $('amp').value = guarda.amp;

    const rr = duracoes(fc).rr, J = 2 * N;
    const porAmostra = Math.max(1, Math.ceil(rr * 60 / J)), M = J * porAmostra, dt = rr / M;
    const quadros = malhas.map(() => new Array(J + 1));
    for (let volta = 0; volta < 2; volta++) {
      for (let m = 0; m < M; m++) {
        fase = m / M;
        peca.aplicar(em(sim, fase), dt);
        if (volta === 1 && m % porAmostra === 0) {
          const j = m / porAmostra, c = copia();
          c.forEach((a, i) => { quadros[i][j] = a; });
        }
      }
    }
    fase = 0; peca.aplicar(em(sim, 0), dt);                 // fase 1 = fechamento do laço
    copia().forEach((a, i) => { quadros[i][J] = a; });
    return { malhas, repouso, quadros, rr, quadrosPorCiclo: M, dtS: dt };
  } finally {
    $('amp').value = guarda.amp;
    fase = guarda.fase; batendo = guarda.batendo;
    if (guarda.abertura) Object.assign(peca.aplicar.abertura, guarda.abertura);
    malhas.forEach((m, i) => {
      m.geometry.attributes.position.array.set(guarda.pos[i]);
      m.geometry.attributes.position.needsUpdate = true;
      if (guarda.nor[i] && m.geometry.attributes.normal) {
        m.geometry.attributes.normal.array.set(guarda.nor[i]);
        m.geometry.attributes.normal.needsUpdate = true;
      }
    });
  }
}

/* Diagnóstico: gera o ciclo de uma vista e devolve as medições. Não toca a
   interface; serve ao console e aos testes. */
async function gerarCiclo({ vista = atual, N = N_CICLO, normais = true, limiarMm = .05 } = {}) {
  if (vista === 'T') throw new Error('A Vista no tórax é anatômica e estática; use a exportação RA da vista selecionada.');
  const t0 = performance.now();
  const a = amostrarCiclo(vista, N);
  const t1 = performance.now();
  const { glb, medidas } = await assarCiclo({
    raiz: (vista === 'A' ? pecaA : pecaB).raiz, malhas: a.malhas, repouso: a.repouso,
    quadros: a.quadros, N, duracao: a.rr, alturaRealM, preparar: prepararParaRA, normais, limiarMm,
  });
  const t2 = performance.now();
  const pacote = {
    vista: vista === 'A' ? 'Vista Externa' : 'Vista Interna', fc, ...medidas,
    quadrosPorCiclo: a.quadrosPorCiclo, dtMotorS: +a.dtS.toFixed(5),
    msAmostrar: +(t1 - t0).toFixed(1), msTotal: +(t2 - t0).toFixed(1),
    aparelho: navigator.userAgent,
  };
  return { glb, pacote };
}
window.pacoteCiclo = () => ultimoCiclo;
window.medirCiclo = async (op = {}) => { const { pacote } = await gerarCiclo(op); console.info('[ciclo na mesa]', pacote); return pacote; };

if (ehAndroid) {
  $('cicloTesteBox').hidden = false;
  $('cicloTeste').addEventListener('click', async () => {
    $('cicloTeste').disabled = true; $('cicloAbrir').disabled = true;
    $('cicloStatus').textContent = 'Preparando o ciclo para a câmera…';
    await new Promise(res => setTimeout(res, 30));          // deixa a frase aparecer
    try {
      const { glb, pacote } = await gerarCiclo();
      ultimoCiclo = pacote;
      console.info('[ciclo na mesa]', pacote);
      if (cicloUrl) URL.revokeObjectURL(cicloUrl);
      cicloUrl = URL.createObjectURL(new Blob([glb], { type: 'model/gltf-binary' }));
      $('cicloVisor').hidden = false;
      $('arCiclo').src = cicloUrl;
    } catch (err) {
      console.error(err);
      $('cicloStatus').textContent = 'Não foi possível preparar o ciclo.';
    } finally { $('cicloTeste').disabled = false; }
  });
  $('arCiclo').addEventListener('load', () => {
    if ($('arCiclo').canActivateAR) {
      $('cicloAbrir').disabled = false;
      $('cicloStatus').textContent = 'Ciclo pronto. Toque para abrir a câmera.';
    } else {
      $('cicloStatus').textContent = 'Ciclo pronto, mas este navegador não abre a RA com animação.';
    }
  });
  $('arCiclo').addEventListener('error', () => { $('cicloStatus').textContent = 'O ciclo não carregou no visualizador de RA.'; });
  $('cicloAbrir').addEventListener('click', () => {
    try { $('arCiclo').activateAR(); }
    catch (err) { $('cicloStatus').textContent = 'A câmera não abriu. Verifique a permissão do navegador.'; }
  });
}

let palcoVisivel=true;
new IntersectionObserver(entries=>{palcoVisivel=entries[0].isIntersecting;}).observe(canvas);
let antes = performance.now();
r.setAnimationLoop(agora => {
  window.__vivo = true;
  const dt = Math.min(.1, (agora - antes) / 1000); antes = agora;
  executarCiclo(dt);
  if(palcoVisivel&&!document.hidden){ctl.update(); r.render(cena, cam); desenharLegendas();}
});

const vistaInicial={pos:cam.position.clone(),alvo:ctl.target.clone()};
function restaurarVista(){cam.position.copy(vistaInicial.pos);ctl.target.copy(vistaInicial.alvo);ctl.update();desenhaAgora()}
$('resetView').onclick=restaurarVista;
$('telaCheia').onclick=async()=>{const palco=$('stage');if(document.fullscreenElement)await document.exitFullscreen();else await palco.requestFullscreen();medir()};
addEventListener('fullscreenchange',()=>{medir();$('telaCheia').textContent=document.fullscreenElement?'Reduzir':'Ampliar'});
atualizarExecucao();

// A mesma exportação é usada na compilação dos arquivos públicos.
window.__compilarCiclo=gerarCiclo;
window.__cicloPronto=()=>Boolean(pecaA.aplicar&&pecaB.aplicar);

import {instalarCicloPortatil} from '../ciclo-portatil.js?v=mesa-20261128';
instalarCicloPortatil({experiencia:'coracao',nivel:()=>atual==='A'?1:2,niveis:[1,2]});
