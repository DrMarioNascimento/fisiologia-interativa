// Verificações na interface. Usar a entrada do catálogo e a respectiva query string.
module.exports = async function (page, id, variant) {
  return page.evaluate(
    ([id, v]) => {
      const cases = [],
        reg = (label, value, ok) => cases.push({ label, value, ok: !!ok });
      const el = (s) => document.getElementById(s),
        txt = (s) => el(s).textContent.trim(),
        click = (s) => el(s).click(),
        set = (s, x, type = "input") => {
          const n = el(s);
          n.value = x;
          n.dispatchEvent(new Event(type, { bubbles: true }));
        },
        change = (s, x) => set(s, x, "change"),
        select = (x) => change("scenario", x),
        val = (s) =>
          Number(s.split("%")[0].trim().replaceAll(".", "").replace(",", ".")),
        read = (selector = "#labs .lab b") =>
          Array.from(document.querySelectorAll(selector), (n) =>
            val(n.textContent),
          ),
        step = (n = 1) => {
          for (let i = 0; i < n; i++) click("step");
        },
        fmt = (n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
      if (id === 30) {
        const axis = (x) =>
          document.querySelector('[data-axis="' + x + '"]').click();
        axis("tireoide");
        select("central");
        step(v ? 2 : 1);
        let [, tsh, t4] = read();
        reg(
          "Deficiência central",
          "Tireotrofos " +
            fmt(+el("p-thyrotropeFn").value * 100) +
            "%, TSH " +
            fmt(tsh) +
            " mUI/L, T4L " +
            fmt(t4) +
            " ng/dL",
          +el("p-thyrotropeFn").value === 0.05 && tsh < 2 && t4 < 1.25,
        );
        select("levo-excesso");
        step(v ? 2 : 1);
        [, tsh, t4] = read();
        reg(
          "Excesso de T4",
          "Entrada " +
            fmt(+el("p-levothyroxine").value * 100) +
            "%, TSH " +
            fmt(tsh) +
            " mUI/L, T4L " +
            fmt(t4) +
            " ng/dL",
          +el("p-levothyroxine").value === 2 && tsh < 2 && t4 > 1.25,
        );
        axis("adrenal");
        select(v ? "cushing-exo" : "addison");
        step();
        const [, acth, c, g] = read();
        reg(
          v ? "Sinal exógeno" : "Falha adrenal",
          "ACTH " +
            fmt(acth) +
            " pg/mL, cortisol " +
            fmt(c) +
            " µg/dL, efeito " +
            fmt(g) +
            "%",
          c < 12 && (v ? acth < 20 && g >= 250 : acth > 60 && g < 50),
        );
        axis("neuro");
        select(v ? "di-nefrogenico" : "di-central");
        step();
        const [, , adh, uo, ur] = read();
        reg(
          v ? "Resistência à vasopressina" : "Deficiência de vasopressina",
          "ADH " +
            fmt(adh) +
            " pg/mL, urina " +
            fmt(uo) +
            " mOsm/kg, " +
            fmt(ur) +
            " L/dia",
          (v ? adh > 2 : adh < 2) && uo < 300 && ur > 2.5,
        );
      }
      if (id === 31) {
        const len = v ? 21 : 35,
          ov = len - 14;
        set("length", len);
        const day = (x) => {
          set("day", x);
          return read();
        };
        const baseline = day(0),
          estr = day(ov - 1.25),
          sur = day(ov - 0.5),
          prog = day(ov + 7);
        reg(
          "Menstruação em ciclo de " + len + " dias",
          "P4 " +
            fmt(baseline[6]) +
            " ng/mL, E2 " +
            fmt(baseline[5]) +
            " pg/mL",
          baseline[5] < 80 && baseline[6] < 1,
        );
        day(ov - 1.25);
        reg(
          "Fase pré-ovulatória",
          txt("phase-title") +
            ", " +
            txt("clock") +
            ", E2 " +
            fmt(estr[5]) +
            " pg/mL",
          estr[5] > 200 &&
            estr[5] > sur[5] &&
            estr[2] < sur[2] &&
            /folicular/i.test(txt("phase-title")) &&
            !/liberação do oócito/i.test(txt("tissues")),
        );
        day(ov - 0.5);
        reg(
          "Pico antes da ruptura",
          "LH " + fmt(sur[2]) + ", FSH " + fmt(sur[1]) + " mUI/mL",
          sur[2] > 35 &&
            sur[2] > sur[1] &&
            !/liberação do oócito/i.test(txt("tissues")),
        );
        day(ov + 7);
        reg(
          "Produção lútea",
          "P4 " + fmt(prog[6]) + " ng/mL, LH " + fmt(prog[2]) + " mUI/mL",
          prog[6] > 10 && prog[2] < sur[2] && /secretora/i.test(txt("tissues")),
        );
      }
      if (id === 32) {
        const day = (x) => {
          set("day", x);
          return read();
        };
        const a = v ? 9 : 10,
          b = v ? 18 : 20,
          g = day(a * 7),
          later = day(b * 7);
        reg(
          "hCG em " + a + " semanas",
          "hCG " + fmt(g[7]) + " mUI/mL",
          Math.abs(g[7] - (v ? 75494 : 74655)) < 1 && g[6] > 10,
        );
        reg(
          "hCG em " + b + " semanas",
          "hCG " + fmt(later[7]) + " mUI/mL, P4 " + fmt(later[6]) + " ng/mL",
          Math.abs(later[7] - (v ? 20693 : 17354)) < 1 &&
            later[6] > g[6] &&
            later[7] < g[7],
        );
        day(v ? 281 : 280);
        reg(
          "Após a dequitação",
          txt("clock") + " • " + txt("phase-title"),
          /puerpério/i.test(txt("clock")) &&
            /puerpério/i.test(txt("phase-title")),
        );
        const pt = day(v ? 336 : 322);
        click("breast");
        const no = read();
        reg(
          "Com e sem sucção",
          "PRL " +
            fmt(pt[3]) +
            " e " +
            fmt(no[3]) +
            " ng/mL, LH " +
            fmt(pt[2]) +
            " e " +
            fmt(no[2]) +
            " mUI/mL",
          pt[3] > no[3] && pt[2] < no[2] && pt[6] < 1,
        );
      }
      if (id === 33) {
        const stage = (x) =>
          document.querySelector('[data-stage="' + x + '"]').click();
        stage("reprodutiva");
        step(v ? 3 : 2);
        const [, p4] = read();
        reg(
          v ? "Lútea média" : "Janela ovulatória",
          "P4 " + fmt(p4) + " ng/mL em " + (v ? 21 : 14) + " dias",
          v ? p4 > 8 : p4 < 2,
        );
        stage("peri-tardia");
        step(v ? 6 : 5);
        const [, low] = read();
        reg(
          "Primeiro intervalo anovulatório",
          "P4 " + fmt(low) + " ng/mL",
          low < 1 && !/Ovulação ocorreu neste ciclo/.test(txt("organs")),
        );
        stage(v ? "menopausa" : "pos");
        const [e0, , f0] = read();
        click("fix-e2");
        reg(
          "E2 fixado no próprio basal",
          "E2 " + fmt(e0) + " pg/mL e FSH " + fmt(f0) + " mUI/mL",
          e0 < 25 &&
            f0 > 40 &&
            !/E2 imposto está (acima|abaixo)/i.test(txt("response")),
        );
        set("h-e2", v ? 180 : 120);
        step(2);
        const [e, , f] = read();
        reg(
          "Retroalimentação sem reserva folicular",
          "E2 " + fmt(e) + " pg/mL, FSH " + fmt(f) + " mUI/mL",
          f < f0 && f > 0 && /Sem ciclo ovulatório/i.test(txt("organs")),
        );
      }
      if (id === 34) {
        const run = (x) => {
          select(x);
          step(v ? 2 : 1);
          return ["tsh", "t4", "t3"].map((s) => val(txt(s)));
        };
        const desc = ([s, t, j]) =>
          "TSH " +
          fmt(s) +
          "%, T4 " +
          fmt(t) +
          "%, T3 " +
          fmt(j) +
          "% do basal";
        const grave = run("graves");
        reg(
          "Graves com o mesmo estímulo nos dois módulos",
          "TRAb " + el("trab").value + "%, " + desc(grave),
          +el("trab").value === 250 &&
            grave[0] < 100 &&
            grave[1] > 100 &&
            grave[2] > 100,
        );
        const no = run("absent");
        reg(
          "Ausência da tireoide",
          desc(no),
          no[0] > 100 &&
            no[1] < 100 &&
            no[2] < 100 &&
            val(txt("pool-store4")) === 0,
        );
        const central = run("central");
        reg(
          "Falha central",
          desc(central),
          central[0] < 100 && central[1] < 100,
        );
        const rec = run("replacement");
        reg(
          "T4 externo após deficiência",
          desc(rec),
          rec[1] > 0 && rec[2] > 0 && val(txt("pool-tissue")) === 0,
        );
      }
      if (id === 35) {
        const at = (t) => {
          set("cursor", t / 10);
          return read("#metrics strong");
        };
        const m = at(v ? 480 : 510),
          n = at(v ? 1350 : 1380);
        reg(
          "Ritmo em repouso",
          "Cortisol de manhã " +
            fmt(m[0]) +
            " e à noite " +
            fmt(n[0]) +
            " u.r.",
          m[0] > n[0],
        );
        select("exercise");
        change("exerciseHour", v ? 22 : 23);
        change("duration", v ? 180 : 120);
        const before = at(30);
        reg(
          "Primeiro dia antes da sessão noturna",
          "00h30, índice simpático " + fmt(before[2]) + " u.r.",
          !/Exercício em curso/i.test(txt("interpretation")) && before[2] < 20,
        );
        select("exercise");
        const a = at(970),
          b = at(v ? 1000 : 1010);
        reg(
          "Resposta tardia ao exercício",
          "Índice simpático inicial " +
            fmt(a[2]) +
            ", cortisol " +
            fmt(a[0]) +
            " → " +
            fmt(b[0]) +
            " u.r.",
          a[2] > 50 &&
            b[0] > a[0] &&
            /acima do basal/.test(txt("interpretation")),
        );
        select(v ? "secondary" : "primary");
        const [c, acth] = at(720);
        reg(
          v ? "Redução hipofisária" : "Redução adrenal",
          "Cortisol " + fmt(c) + ", ACTH " + fmt(acth) + " u.r.",
          c < 80 && (v ? acth < 60 : acth > 100),
        );
      }
      return { cases };
    },
    [id, variant],
  );
};
