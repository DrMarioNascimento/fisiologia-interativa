const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright"),
  server = require("./server.cjs"),
  paths = require("./paths.json");
const screens = [
  [1440, 900],
  [390, 844],
  [1366, 850],
  [412, 915],
  [1280, 800],
  [768, 1024],
  [1536, 864],
  [375, 812],
  [1024, 768],
  [430, 932],
];
const groups = {
  celular: [1, 2, 3, 4, 5, 6],
  muscular: [7, 8, 9, 10, 11, 12, 13],
  endocrino: [30, 31, 32, 33, 34, 35],
  volumes: [41, 42],
  ritmo: [40, 43, 44],
  uti: [37, 39],
  outros: [14, 15, 19, 20, 22, 23, 27, 29, 36, 45, 46, 47],
};
let [root, stage, countArg, ...arg] = process.argv.slice(2),
  count = Number(countArg) || 10,
  variant = +["confirmacao", "variante"].includes(stage);
if (
  !root ||
  !["diagnostico", "reaplicacao", "confirmacao", "variante"].includes(stage) ||
  !(count >= 1 && count <= 10)
)
  throw new Error(
    "Consulte docs/auditoria-simuladores.md para escolher a pasta, a etapa e as telas.",
  );
const group = (id) => Object.keys(groups).find((k) => groups[k].includes(id)),
  ids = arg.flatMap((k) => groups[k] || [+k]);
if (!ids.length) ids.push(...Object.values(groups).flat());
function instrumentation() {
  const attempts = (window.__auditUI = []);
  function note(e) {
    let t = e.target?.closest?.(
      "button,input,select,[role=button],label,summary,a",
    );
    if (!t) return;
    if (t.matches("input[type=radio],input[type=checkbox]"))
      t = t.labels?.[0] || t;
    const b = t.getBoundingClientRect();
    if (b.width && b.height) {
      const key =
        t.id ||
        t.getAttribute("name") ||
        t.textContent.trim().slice(0, 36) ||
        t.tagName;
      if (!attempts.some((a) => a.key === key))
        attempts.push({ key, w: Math.round(b.width), h: Math.round(b.height) });
    }
  }
  for (let k of ["input", "change", "click"])
    document.addEventListener(k, note, true);
}
function inspect() {
  let all = [
    ...document.querySelectorAll(
      "button:not(:disabled),input:not(:disabled),select:not(:disabled),summary,[role=button]",
    ),
  ];
  const widgets = all.filter(
    (t) =>
      t.getBoundingClientRect().width > 0 &&
      t.getBoundingClientRect().height > 0 &&
      getComputedStyle(t).visibility != "hidden",
  );
  const t = document.body.innerText,
    dims = window.__auditUI || [],
    width = document.documentElement.clientWidth,
    extra = Math.max(0, document.documentElement.scrollWidth - width);
  let fallback = widgets
    .filter(
      (x) =>
        x.tagName === "BUTTON" && !x.hasAttribute("data-fi-fullscreen-ready"),
    )
    .slice(0, 8)
    .map((t) => ({
      key: t.id || t.textContent.trim().slice(0, 30),
      w: t.offsetWidth,
      h: t.offsetHeight,
    }));
  const screenKey = all.some((e) => e.id === "dashReset")
    ? document.querySelector('[data-stim][aria-pressed="true"]')?.dataset.stim
    : document.querySelector(".trip-title h2")?.textContent;
  return {
    screenKey,
    len: t.length,
    visible: widgets.length,
    extra,
    width,
    dims: dims.length ? dims : fallback,
    measured: dims.length,
    ok: !/(?:\bNaN\b|\bundefined\b|\bInfinity\b|não foi possível carregar o simulador)/i.test(
      t,
    ),
    ranges: all
      .filter((t) => t.type === "range")
      .every(
        (t) =>
          Number.isFinite(t.valueAsNumber) &&
          !t.validity.rangeUnderflow &&
          !t.validity.rangeOverflow,
      ),
    explain:
      /explic|porque|interpre|aument|dimin|reduz|orienta|ajuda|efeito|limite|modelo|compara|resposta|fisiol[oó]gic|consequ[eê]ncia|\bpor que\b|o que|\?/i.test(
        document.body.textContent,
      ),
  };
}
const average = (a) =>
  a.reduce((u, v) => u + Number(v), 0) / Math.max(1, a.length);
async function run(b, base, id, idx) {
  const [width, height] = screens[idx],
    page = await b.newPage({
      viewport: { width, height },
      hasTouch: width <= 768,
      locale: "pt-BR",
      reducedMotion: "no-preference",
    });
  page.setDefaultTimeout(15500);
  let result = {
      stage,
      id,
      idx,
      width,
      height,
      errors: [],
      cases: [],
      c1: [],
      c2: [],
    },
    errors = result.errors;
  const fetchpath = paths[id];
  let routine = require("./" + group(id) + ".cjs");
  await page.route("**/*", (r) =>
    r.request().url().startsWith(base) ? r.continue() : r.abort(),
  );
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 220)));
  page.on("response", (r) => {
    if (
      r.status() >= 400 &&
      /\.(js|css|mjs|json|txt|html)(?:[?#]|$)/.test(r.url())
    )
      errors.push("HTTP " + r.status() + " " + r.url().replace(base, ""));
  });
  await page.addInitScript(instrumentation);
  const frame = async () => {
    if ([9, 14, 15].includes(id)) {
      // O HTML do sarcômero pode exibir os primeiros botões antes de terminar a leitura.
      await page.waitForFunction(() => {
        const doc = document.querySelector("iframe")?.contentDocument;
        return doc?.readyState === "complete" && !!doc.querySelector("button,input");
      });
      return page.frames()[1];
    }
    return page;
  };
  try {
    await page.goto(base + fetchpath, { waitUntil: "load", timeout: 18000 });
    await page.waitForTimeout(id === 14 ? 1000 : 450);
    let f = await frame();
    let pre = await f.evaluate(inspect);
    result.pre = pre;
    let z = await routine(page, id, variant);
    let cases = (result.cases = z.cases);
    if (z.notes) result.notes = z.notes;
    await page.waitForTimeout(85);
    let post = await f.evaluate(inspect);
    result.post = post;
    await page.reload({ waitUntil: "load", timeout: 15000 });
    await page.waitForTimeout(id === 14 ? 720 : 280);
    let ref = await (await frame()).evaluate(inspect);
    result.ref = ref;
    let vs = cases.map((t) => String(t.value).trim()),
      valid = vs.map((t) => !!t && !/NaN|Infinity|undefined|null|^—$/.test(t)),
      ok = cases.map((t) => !!t.ok),
      different = vs.map((v, i) => valid[i] && (!i || v !== vs[i - 1])),
      freq = (a) => a.reduce((s, v) => s + Number(v), 0) / 4;
    result.c1 = [
      freq(valid),
      freq(different),
      freq(ok),
      new Set(vs.filter((_, i) => valid[i])).size / 4,
      (freq(cases.map((c, i) => valid[i] && !!c.label)) +
        Number(post.explain)) /
        2,
    ];
    let target = average(post.dims.map((t) => t.w >= 44 && t.h >= 44));
    result.c2 = [
      pre.visible > 0 && pre.len > 35,
      Math.max(pre.extra, post.extra) <= 3,
      target,
      freq(cases.map((c, i) => (c.label && valid[i] ? 1 : 0))),
      pre.ranges && post.ranges,
      ref.visible > 0 && ref.len > 35,
      pre.ok && post.ok && ref.ok,
      errors.length === 0,
      ref.ranges &&
        ref.visible > 0 &&
        (id === 27
          ? !!post.screenKey && ref.screenKey === post.screenKey
          : id === 20
            ? ref.screenKey === "basal"
            : Math.abs(ref.visible - pre.visible) <=
              Math.max(2, pre.visible * 0.2)),
      freq(ok),
    ].map(Number);
  } catch (e) {
    errors.push(e.stack.slice(0, 600));
    result.c1 = Array(5).fill(0);
    result.c2 = Array(10).fill(0);
  } finally {
    await page.close().catch(() => {});
  }
  result.a = result.c1.reduce((s, v) => s + v, 0);
  result.b = result.c2.reduce((s, v) => s + v, 0);
  result.blocked = !!(
    result.errors.length ||
    result.cases.length !== 4 ||
    result.cases.some((c) => !c.ok)
  );
  return result;
}
(async () => {
  let s = server(root);
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  let base = "http://127.0.0.1:" + s.address().port + "/";
  let b = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--disable-backgrounding-occluded-windows",
    ],
  });
  fs.mkdirSync("results/" + stage, { recursive: true });
  let resultados = [];
  let q = Array.from({ length: count }, (_, i) =>
    ids.map((id) => [id, i]),
  ).flat();
  let ps = Array.from(
    { length: Math.min(q.length, Number(process.env.PAR || 4)) },
    async () => {
      while (q.length) {
        let [id, i] = q.shift();
        let r = await run(b, base, id, i);
        resultados.push(r);
        fs.writeFileSync(
          "results/" + stage + "/" + id + "-" + i + ".json",
          JSON.stringify(r),
        );
        console.log(
          id,
          i,
          r.a.toFixed(2),
          r.b.toFixed(2),
          r.blocked ? "BLOQ" : "OK",
          r.errors.join(" ").slice(0, 125),
          r.cases
            .filter((x) => !x.ok)
            .map((x) => x.label)
            .join(" "),
        );
      }
    },
  );
  await Promise.all(ps);
  await b.close();
  s.close();
  for (let id of ids) {
    const sessions = resultados.filter((r) => r.id === id);
    const c1 = average(sessions.map((r) => r.a)),
      c2 = average(sessions.map((r) => r.b));
    const ok =
      c1 >= 4.5 &&
      c2 >= 9 &&
      !sessions.some((r) => r.blocked) &&
      sessions.length === count;
    console.log(paths[id], c1.toFixed(3), c2.toFixed(3), ok ? "OK" : "REVER");
    if (!ok) process.exitCode = 1;
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
