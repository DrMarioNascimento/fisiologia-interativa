// Ensaios por controles reais em Chromium. O relógio de desenho pode ser avançado
// de forma determinística. Os valores comparados vêm dos próprios visores.
module.exports = async function (page, id, variant) {
  return page.evaluate(
    async ([id, v]) => {
      const $ = (s) => document.querySelector(s),
        txt = (s) => $(s).textContent.trim(),
        click = (s) => $(s).click();
      const cases = [],
        test = (label, value, ok) =>
          cases.push({ label, value: String(value), ok: Boolean(ok) });
      const set = (s, value) => {
        let e = $(s);
        e.value = value;
        e.dispatchEvent(new Event("input", { bubbles: true }));
        e.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const num = (t) =>
        Number(
          t
            .replace("−", "-")
            .replace(",", ".")
            .match(/[+-]?\d+(?:\.\d+)?/)?.[0],
        );
      const n = (s) => num(txt(s)),
        fmt = (x) => String(x).replace(".", ","),
        rest = (ms) => new Promise((r) => setTimeout(r, ms));
      const advance = (k) => {
          while (k-- > 0) click("#btnStep");
        },
        drug = (k) => {
          click("#btnReset");
          click('[name="pharm"][value="' + k + '"]');
        };
      if (id === 1) {
        // Executar o integrador original sem aguardar a pintura de todos os quadros.
        const run = () => {
          for (let i = 0; i < 16000 && !atEquilibrium(); i++) step(1 / 360);
          render();
        };
        const pair = (i) =>
          [...$("#readoutBody").rows[i].cells]
            .slice(1)
            .map((c) => num(c.textContent));
        const scenario = (key) =>
          click('#scenarios button[data-key="' + key + '"]');
        scenario("iso");
        for (const [k, z] of v
          ? [
              ["cl", 135],
              ["na", 170],
            ]
          : [
              ["na", 170],
              ["cl", 135],
            ])
          set("#ctl-B-" + k, z);
        run();
        let [a, b] = pair(0),
          [x, y] = pair(9);
        test(
          "Na⁺ 170 e Cl⁻ 135 no LEC",
          fmt(a) + " + " + fmt(b) + " L",
          Math.abs(a - 26.3) < 0.05 &&
            Math.abs(a + b - 42) < 0.015 &&
            Math.abs(x - y) < 0.11,
        );
        scenario(v ? "desidratacao" : "hipo");
        run();
        [a, b] = pair(0);
        test(
          v ? "Perda de 2 L de água" : "Ganho de 2 L de água",
          "LIC " + fmt(a) + " L",
          Math.abs(a - ((v ? 40 : 44) * 2) / 3) < 0.02 &&
            Math.abs(a + b - (v ? 40 : 44)) < 0.015,
        );
        scenario("ureia");
        if (v) set("#ctl-B-ureia", 30);
        run();
        [a, b] = pair(0);
        [x, y] = pair(8);
        test(
          "Ureia permeante",
          fmt(y) + " mOsm/kg, LIC " + fmt(a) + " L",
          Math.abs(x - y) < 0.11 &&
            Math.abs(a - 28) < 0.01 &&
            y > 295 &&
            Math.abs(pair(9)[0] - 285) < 0.11,
        );
        scenario(v ? "hipo" : "hiper");
        click("#rigidWalls");
        let t = txt("#status"),
          before = pair(0);
        run();
        test(
          "Parede rígida",
          t.includes("sai das células") || t.includes("entra nas células")
            ? "Texto prevê água em movimento com volumes fixos"
            : "Δπ com LIC de " + fmt(pair(0)[0]) + " L",
          pair(0).every((z, i) => z === before[i]) &&
            /Δπ/.test(t) &&
            !/entra nas células|sai das células/.test(t),
        );
        scenario("iso");
      }
      if (id === 2) {
        const mode = (i) => click(".modes button:nth-of-type(" + i + ")");
        mode(1);
        let pump = n("#pump-read"),
          vm = n("#vm"),
          k = n("#sci-nernst-k"),
          na = n("#sci-nernst-na");
        test(
          "Reinício em repouso",
          "Vm " + fmt(vm) + " mV, bomba " + pump + "%",
          k < vm && vm < -70 && na > 55 && pump === 100,
        );
        set("#na-perm", v ? 0.09 : 0.07);
        for (let i = 0; i < 16 && num(txt("#clock")) < 72; i++) await rest(50);
        let vm2 = n("#vm");
        test(
          "Aumento da permeabilidade ao Na⁺",
          fmt(vm) + " → " + fmt(vm2) + " mV em " + txt("#clock"),
          vm2 - vm > 15 && vm2 < na,
        );
        mode(2);
        const blocked = v
          ? '[data-scenario="hypotonic"]'
          : '[data-scenario="hypertonic"]';
        set("#water-perm", 0);
        click(blocked);
        await rest(220);
        let dv = n("#mx-i-vol"),
          f = n("#water-flux-out"),
          o = n("#mx-e-osm") - n("#mx-i-osm");
        test(
          "Permeabilidade à água igual a zero",
          "Fluxo " +
            fmt(f) +
            " L/min, ΔOsm " +
            fmt(+o.toFixed(1)) +
            " mOsm/kg. " +
            txt("#sci-osm-text"),
          dv === 28 &&
            f === 0 &&
            Math.abs(o) > 0.1 &&
            !txt("#sci-osm-text").includes("Sem gradiente"),
        );
        mode(3);
        const dose = v ? "water" : "na";
        click('[data-action="' + dose + '"]');
        await rest(440);
        const vol = ["p", "e", "i"].map((k) => n("#mx-" + k + "-vol")),
          water = txt("#water-flow");
        test(
          v ? "Água no plasma" : "Sal no plasma",
          vol.map(fmt).join(" / ") + " L, " + water,
          (v ? /Interst.*→LIC/ : /LIC→Interst/).test(water) &&
            Math.abs(vol.reduce((a, b) => a + b) - (v ? 42.6 : 42)) < 0.05,
        );
        mode(1);
      }
      if (id === 3) {
        drug("normal");
        const mv = () => n("#valueText");
        const base = mv();
        advance(2);
        const thr = mv();
        advance(2);
        const peak = mv();
        advance(2);
        const trough = mv();
        advance(1);
        test(
          "Disparo e retorno",
          [base, thr, peak, trough, mv()].join(" → ") + " mV",
          base === -70 &&
            thr === -55 &&
            peak === 32 &&
            trough === -82 &&
            mv() === -70,
        );
        click("#btnReset");
        click("#subthresholdToggle");
        advance(2);
        const local = mv();
        test(
          "Resposta sublimiar",
          local + " mV, " + $("#flowText").firstChild.textContent,
          local < thr && local > base && /Sem disparo/.test(txt("#flowText")),
        );
        click("#subthresholdToggle");
        drug(v ? "ttx" : "lido");
        advance(2);
        test(
          v ? "TTX" : "Lidocaína",
          mv() + " mV, " + $("#phaseText").firstChild.textContent,
          mv() === local && /Sem potencial de ação/.test(txt("#modeBadge")),
        );
        drug("tea");
        advance(4);
        let event = $("#flowText").firstChild.textContent;
        advance(1);
        test(
          "Bloqueio parcial de K⁺",
          event + ", " + $("#phaseText").firstChild.textContent,
          /prolongada/.test(txt("#phaseText")) &&
            mv() === -70 &&
            /reduzido|reduzida|atenuad/.test(event),
        );
        drug("normal");
      }
      if (id === 4) {
        click("#btnReset");
        set("#speedRange", v ? 1.6 : 1.2);
        const mv = () => n("#mvText");
        const base = mv();
        advance(2);
        const thr = mv();
        test(
          "Do repouso ao limiar",
          base + " → " + thr + " mV",
          base === -70 && thr === -55,
        );
        // Avançar uma fração de quadro logo após o limiar ou logo após o pico.
        if (v) advance(1);
        const request = window.requestAnimationFrame;
        let callback;
        try {
          window.requestAnimationFrame = (fn) => {
            callback = fn;
            return 0;
          };
          click("#btnStart");
          callback(100);
          callback(106);
          click("#btnPause");
          const phase = $("#phaseText").firstChild.textContent;
          test(
            v ? "Imediatamente após o pico" : "Imediatamente após o limiar",
            phase,
            phase === (v ? "Repolarização" : "Despolarização"),
          );
        } finally {
          window.requestAnimationFrame = request;
        }
        click("#btnReset");
        advance(3);
        const peak = mv();
        advance(1);
        const rep = mv();
        test(
          "Pico e repolarização",
          peak + " → " + rep + " mV",
          peak === 30 && rep === -70 && /K\+|K⁺/.test(txt("#flowText")),
        );
        advance(1);
        const hyp = mv();
        advance(1);
        test(
          "Pós-hiperpolarização",
          hyp + " → " + mv() + " mV",
          hyp === -85 && mv() === base,
        );
        click("#btnReset");
      }
      if (id === 5) {
        click("#pauseBtn");
        const graph = $("#graphCanvas"),
          read = () => +graph.dataset.flux,
          g = () => +graph.dataset.gradient;
        const j = () => fmt(read()) + "% de Jmáx, gradiente " + fmt(g()) + "%";
        const target = v ? 95 : 82;
        set("#gradient", target);
        click("#scNormal");
        set("#isoform", "sglt1");
        const full = read();
        test(
          "SGLT1 com bomba ativa",
          j(),
          g() === target &&
            full > 80 &&
            full < 92 &&
            /2 Na/.test($("#isoform").selectedOptions[0].textContent),
        );
        click(v ? "#scGlycosides" : "#scHypoxia");
        test(
          v ? "Digitálico" : "Hipóxia",
          j(),
          read() > 0 && read() < full * 0.6 && g() < target * 0.5,
        );
        click("#scNormal");
        set("#isoform", "sglt2");
        const j2 = read();
        click("#scGliflozin");
        test(
          "Gliflozina no SGLT2",
          j(),
          g() === target &&
            read() > 0 &&
            read() < j2 * 0.1 &&
            /1 Na/.test($("#isoform").selectedOptions[0].textContent),
        );
        click("#scNormal");
        set("#isoform", v ? "sglt2" : "sglt1");
        click("#atpase");
        click("#resetBtn");
        test(
          "Equilíbrio sem ATPase",
          j(),
          g() === 0 &&
            read() === 0 &&
            !txt("#eventText").includes("Na⁺ sai da célula"),
        );
        click("#atpase");
        set("#isoform", "sglt1");
        set("#gradient", 82);
        click("#resetBtn");
      }
      if (id === 6) {
        const d = JSON.parse($("#graphCanvas").dataset.apd),
          mv = () => n("#valueText");
        drug("normal");
        advance(3);
        const peak = mv();
        test(
          "Potencial ventricular basal",
          "Pico " + peak + " mV, DPA₉₀ " + fmt(d.normal) + " ms",
          peak === 28 && Math.abs(d.normal - 258.8) < 0.2,
        );
        drug("flec");
        advance(3);
        let t = txt("#phaseDesc");
        test(
          "Flecainida na fase 0",
          "Pico " + mv() + " mV, " + t,
          mv() < peak &&
            mv() === 14 &&
            /3,5 ms/.test(t) &&
            /Fase 0/.test(txt("#phaseText")),
        );
        for (const key of v ? ["amio", "vera"] : ["vera", "amio"]) {
          drug(key);
          advance(5);
          const plat = mv();
          if (key === "vera")
            test(
              "Verapamil no platô",
              "Fim do platô " + plat + " mV, DPA₉₀ " + fmt(d.vera) + " ms",
              plat === -12 &&
                d.vera < d.normal &&
                /Platô/.test(txt("#phaseText")),
            );
          else {
            advance(1);
            test(
              "Amiodarona na repolarização",
              "Retorno " + mv() + " mV, DPA₉₀ " + fmt(d.amio) + " ms",
              mv() === -90 &&
                /Fase 3/.test(txt("#phaseText")) &&
                d.amio > d.normal,
            );
          }
        }
        drug("normal");
      }
      return { cases };
    },
    [id, variant],
  );
};
