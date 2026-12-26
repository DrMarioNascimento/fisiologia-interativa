// Com o site servido na porta 4173, execute node tests/estabilidade-simuladores.cjs.
// BASE_URL, BROWSER (chromium ou webkit) e BROWSER_PATH são opcionais.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const engines = require('playwright');
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4173/');
let browser;
before(async () => {
  browser = await engines[process.env.BROWSER || 'chromium'].launch({
    executablePath: process.env.BROWSER_PATH || undefined
  });
});
after(async () => browser?.close());

const simuladores = [
  { url: 'loop-cardiaco-funcional.html', start: '#startBtn', speed: '#animSpeed',
    label: '#cyclePhase', states: 4, anchors: ['#cycleValves', '#cycleBar', '.scene-wrap', '.graphs-grid'] },
  { url: 'retorno-venoso.html', start: '#btnStart', speed: '#speed',
    label: '#readingText', states: 2, anchors: ['.reading-banner', '#view-graph', '#equationBox'] }
];

for (const sim of simuladores) {
  for (const width of [320, 390, 844, 1366]) {
    test(sim.url + ' a ' + width + ' px', { timeout: 80000 }, async () => {
      const mobile = width < 1000;
      const page = await browser.newPage({
        viewport: { width, height: width === 844 ? 390 : 844 }, isMobile: mobile, hasTouch: mobile
      });
      try {
        const url = new URL(sim.url, base);
        if (width === 390 || width === 844) url.searchParams.set('percurso', 'fisioterapia');
        await page.goto(url.href);
        await page.waitForSelector('html.fi-ef-ui', { state: 'attached' });
        await page.evaluate(() => document.fonts.ready);
        const speed = page.locator(sim.speed);
        await speed.fill(String(Number(await speed.getAttribute('max'))));
        await page.click(sim.start);
        await page.locator(sim.label).scrollIntoViewIfNeeded();
        // A rolagem automática do navegador pode mascarar um salto na tela.
        // Compare as posições no documento e exija que o ciclo esteja avançando.
        const result = await page.evaluate(async ({ anchors, label, states }) => {
          const nodes = anchors.map(s => document.querySelector(s));
          const positions = () => nodes.map(n => n.getBoundingClientRect().top + scrollY);
          const visible = nodes.every(n => n.offsetHeight && n.offsetWidth);
          const clipped = Array.from(document.querySelectorAll('.cycle-groups .grp'))
            .filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.id);
          const bar = document.querySelector('#cycleBar');
          if (bar) {
            const width = [...bar.querySelectorAll('.seg')].reduce((sum, el) => sum + el.getBoundingClientRect().width, 0);
            if (Math.abs(width - bar.clientWidth) > 1) clipped.push('cycleBar');
          }
          const samples = [], seen = new Set();
          const start = performance.now();
          do {
            await new Promise(requestAnimationFrame);
            seen.add(document.querySelector(label).textContent);
            samples.push(positions());
          } while (performance.now() - start < 45000 && (seen.size < states || performance.now() - start < 2500));
          function spread(rows) {
            return anchors.map((s, i) => {
              const values = rows.map(row => row[i]);
              return [s, Math.max(...values) - Math.min(...values)];
            });
          }
          const steps = [];
          const step = document.querySelector('#stepBtn');
          if (step) {
            for (let n = 0; n < 5; n++) {
              step.click();
              await new Promise(requestAnimationFrame);
              steps.push(positions());
            }
          }
          return { visible, clipped, count: seen.size, deltas: spread(samples), steps: steps.length ? spread(steps) : [] };
        }, sim);
        assert.deepEqual(result.clipped, [], 'A duração das fases deve aparecer por inteiro');
        assert.ok(result.visible, 'Os gráficos devem estar visíveis');
        assert.ok(result.count >= sim.states, 'Fases insuficientes para avaliar a animação');
        for (const [anchor, delta] of [...result.deltas, ...result.steps]) {
          assert.ok(delta < 1, anchor + ' se deslocou ' + delta + ' px');
        }
      } finally { await page.close(); }
    });
  }
}
