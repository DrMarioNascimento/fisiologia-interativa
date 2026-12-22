// Interações observáveis. As condições de teste não dependem de chamadas às funções internas dos modelos.
module.exports = async function (page, id, variant) {
  let surface = page;
  if (id === 9) {
    surface = page.frameLocator("#simulator");
    await surface
      .locator("#state")
      .waitFor({ state: "attached", timeout: 10000 });
    surface = await (await page.$("#simulator")).contentFrame();
  }
  if (id === 13)
    await page.waitForSelector("#screen-intro", {
      state: "attached",
      timeout: 5000,
    });
  return surface.evaluate(
    ({ id, v }) => {
      const $ = (s) => document.querySelector(s),
        click = (s) => $(s).click(),
        txt = (s) =>
          Array.from($(s).childNodes, (n) => n.textContent)
            .join(" ")
            .trim()
            .replace(/\s+/g, " "),
        set = (s, a, ev = "input") => {
          const e = $(s);
          e.value = a;
          e.dispatchEvent(new Event(ev, { bubbles: true }));
        },
        num = (s) => parseFloat(txt(s).replace(",", ".")),
        steps = (s, n) => {
          for (let j = 0; j < n; j++) click(s);
        };
      const cases = [],
        add = (label, value, ok) =>
          cases.push({ label, value: String(value), ok: !!ok });
      if (id === 7) {
        const peak = () =>
          Math.max(
            ...Array.from({ length: 901 }, (_, i) =>
              window.__muscleModel.getForce(i),
            ),
          );
        const go = (k, n) => {
          click('[data-state="' + k + '"]');
          click("#btnReset");
          steps("#btnStep", n);
        };
        go("normal", v ? 4 : 3);
        const abalo = peak();
        add(
          "Excitação antes das pontes",
          "pico de força " + abalo.toFixed(1) + "% · " + txt("#eventText"),
          abalo > 0 &&
            /sítios da actina|aumento do ca/i.test(txt("#eventText")),
        );
        go(v ? "botulismo" : "curare", v ? 5 : 3);
        add(
          "Bloqueio na junção",
          txt("#eventText"),
          peak() === 0 &&
            /sem contração/i.test(txt("#eventText")) &&
            /basal/i.test(txt("#caText")),
        );
        go("rigor", 8);
        add(
          "Rigor e SERCA",
          txt("#eventText"),
          /rigidez/i.test(txt("#eventText")) &&
            /sem relaxamento/i.test(txt('[data-timeline="8"]')),
        );
        go("tetano", 8);
        const sust = peak();
        add(
          "Tétano sustentado no último passo",
          "pico de força " +
            sust.toFixed(1) +
            "% · " +
            txt('[data-timeline="8"]'),
          sust > abalo &&
            /tetânica/.test(txt("#eventText")) &&
            /mantêm|sustentado/.test(txt('[data-timeline="8"]')),
        );
      }
      if (id === 8) {
        const go = (k, n) => {
          click('[data-preset="' + k + '"]');
          click("#btnReset");
          steps("#btnStep", n);
          return { ...$("#graphCanvas").dataset };
        };
        const a = go("normal", 7),
          b = go("semca", 7);
        add(
          "Liberação parcial pelo RyR1",
          a.ca + " → " + b.ca + " u.r.",
          a.ca > 0 && Math.abs(+b.ca / +a.ca - 0.28) < 0.003,
        );
        const k = v ? "botulismo" : "curare",
          c = go(k, 5),
          d = go(k, 8);
        add(
          "Placa subliminar em " + k,
          c.placa + " u.r. de placa e " + d.encurtamento + "% de encurtamento",
          +c.placa > 0 && +c.placa < 30 && +d.encurtamento === 0,
        );
        const end = go("normal", 9);
        add(
          "Retorno ao basal após um estímulo",
          "placa " +
            end.placa +
            " · Ca " +
            end.ca +
            " · encurtamento " +
            end.encurtamento,
          +end.placa === 0 && +end.ca === 0 && +end.encurtamento === 0,
        );
        const tet = go("tetano", v ? 8 : 9);
        add(
          "Disparos repetidos",
          "sarcômero " + tet.sarcomero + " µm",
          +tet.sarcomero < +end.sarcomero && +tet.ca > 50,
        );
      }
      if (id === 9) {
        const go = (n) => {
          click("#reset");
          steps("#step", n);
        };
        click("#reset");
        steps("#next", v ? 6 : 5);
        add(
          "Sarcômero e filamentos",
          txt("#detailTitle"),
          v
            ? /troponina/i.test(txt("#detail"))
            : /linhas Z/.test(txt("#detailTitle")),
        );
        go(2);
        add(
          "Junção e limiar",
          txt("#phaseCopy"),
          /ACh/.test(txt("#phaseCopy")) && /limiar/.test(txt("#phaseCopy")),
        );
        go(4);
        const ca = txt("#phaseCopy");
        click("#step");
        add(
          "Ca²⁺ antes das pontes",
          txt("#state") + " · " + txt("#phaseCopy"),
          /troponina C/.test(ca) &&
            /banda A permanece constante/.test(txt("#phaseCopy")),
        );
        go(v ? 6 : 7);
        add(
          "Retorno",
          txt("#phaseCopy"),
          /SERCA/.test(txt("#phaseCopy")) && /relaxa/.test(txt("#phaseCopy")),
        );
      }
      if (id === 10) {
        click("#btnReset");
        click("#mechBtn1");
        set("#loadRange", v ? 25 : 20);
        click("#tabStatic");
        set("#angleRange", 90);
        add(
          "Sustentação a 90°",
          txt("#forceOut") + "% F₀ e " + txt("#velocityOut") + " °/s",
          Math.abs(num("#forceOut") - (v ? 29.5 : 24.5)) < 0.15 &&
            num("#velocityOut") === 0,
        );
        set("#angleRange", v ? 125 : 120);
        add(
          "Braço perpendicular após 90°",
          txt("#cgOut") + " cm",
          Math.abs(
            num("#cgOut") - 33 * Math.sin(((v ? 125 : 120) * Math.PI) / 180),
          ) < 0.1,
        );
        set("#activationRange", v ? 15 : 10);
        set("#loadRange", 95);
        set("#angleRange", 90);
        add(
          "Sobrecarga com ativação",
          txt("#typeOut") + " · " + txt("#velocityOut") + " °/s",
          /excêntrica/i.test(txt("#typeOut")) &&
            num("#velocityOut") < 0 &&
            num("#forceOut") > 0,
        );
        click("#tabIso");
        set("#activationRange", 0);
        set("#lengthRange", v ? 1.15 : 1.2);
        add(
          "Alongamento sem ativação",
          txt("#typeOut") +
            " · " +
            txt("#torqueOut") +
            "% · " +
            txt("#conditionOut"),
          num("#torqueOut") > 0 &&
            /passivo/i.test(txt("#conditionOut")) &&
            !/torque muscular é nulo/.test(txt("#conditionOut")),
        );
      }
      if (id === 11) {
        click("#btnReset");
        click('[data-hill="rest"]');
        const rest = num("#hillTotalForce");
        click('[data-hill="optimal"]');
        let speed = num("#hillVelocityOut");
        click('[data-hill="heavy"]');
        add(
          "Repouso e carga",
          "repouso " +
            rest +
            "% F₀ · " +
            speed +
            " → " +
            txt("#hillVelocityOut") +
            " Vmáx",
          rest === 0 &&
            Math.abs(speed - 0.2) < 0.01 &&
            num("#hillVelocityOut") === 0,
        );
        set("#hillActivation", v ? 78 : 75);
        set("#hillLoad", v ? 95 : 90);
        add(
          "Curva excêntrica distinta da concêntrica",
          txt("#hillVelocityOut") + " Vmáx · " + txt("#eqMain"),
          num("#hillVelocityOut") < 0 &&
            /\|v\|/.test(txt("#eqMain")) &&
            Math.abs(num("#hillTotalForce") - (v ? 95 : 90)) < 0.15,
        );
        set("#hillActivation", 0);
        set("#hillLoad", v ? 7 : 5);
        set("#hillLength", 1.2);
        add(
          "Recuo fora do domínio ativo",
          txt("#hillContractionType") + " · v " + txt("#hillVelocityOut"),
          num("#hillActiveForce") === 0 &&
            num("#hillPassiveForce") > 7 &&
            txt("#hillVelocityOut") === "—",
        );
        click("#modeSwitch");
        click(v ? '[data-iso="power"]' : '[data-iso="strength"]');
        add(
          "Velocidade imposta com pausa",
          txt("#isoVelocityOut") + " °/s",
          num("#isoVelocityOut") === (v ? 240 : 60),
        );
      }
      if (id === 12) {
        const go = (k) => set("#rum-task", k, "change");
        go("ramp");
        add(
          "Repouso inicial",
          txt("#pool-label") +
            " · " +
            txt("#m-force") +
            " · " +
            $("#m-drive").previousElementSibling.textContent,
          num("#pool-label") === 0 &&
            num("#m-force") === 0 &&
            /capacidade/i.test(
              $("#m-drive").previousElementSibling.textContent,
            ),
        );
        set("#s-int", v ? 95 : 85);
        click("#rum-step");
        const n = num("#pool-label");
        steps("#rum-step", 6);
        add(
          "Ordem de recrutamento",
          n + " → " + txt("#pool-label"),
          n > 0 && n <= 9 && num("#pool-label") > 17,
        );
        go("fine");
        click('[data-fusion="isolated"]');
        set("#s-dur", v ? 14 : 7);
        steps("#rum-step", 7);
        const pulses = +$('[data-lane="I"]').dataset.eventCount;
        add(
          "Disparos isolados a 1 Hz",
          pulses + " disparos em " + txt("#o-dur"),
          pulses === (v ? 14 : 7),
        );
        go("fatigue");
        set("#s-dur", v ? 12 : 8);
        steps("#rum-step", 7);
        const brief = num("#m-force");
        go("fatigue");
        set("#s-dur", v ? 47 : 38);
        steps("#rum-step", 7);
        add(
          "Fadiga em tarefa sustentada",
          brief + "% → " + txt("#m-force"),
          brief > num("#m-force") && num("#m-force") >= 0,
        );
      }
      if (id === 13) {
        click("#screen-intro .dim-btn-primary");
        document.querySelectorAll(".dim-task-card")[v ? 1 : 0].click();
        click("#dim-task-next");
        for (const k of ["motivation", "thalamus", "cereb", "drive"])
          set("#dim-" + k + "-slider", k === "drive" ? 65 : 80);
        click("#dim-filter-trunk");
        click("#dim-parallel-next");
        set("#dim-recruitment-slider", 0);
        set("#dim-rate-slider", v ? 40 : 30);
        add(
          "Nenhuma unidade recrutada",
          txt("#dim-force-preview"),
          /força 0%/.test(txt("#dim-force-preview")),
        );
        set("#dim-recruitment-slider", v ? 85 : 95);
        set("#dim-rate-slider", 1);
        const force = () =>
          parseFloat(txt("#dim-force-preview").match(/(\d+)%/)[1]);
        const low = force();
        set("#dim-rate-slider", v ? 35 : 40);
        add("Frequência e força", low + "% → " + force() + "%", force() > low);
        click("#dim-recruitment-next");
        set("#dim-ach-slider", v ? 45 : 55);
        set("#dim-calcium-slider", 100);
        set("#dim-cross-slider", 100);
        add(
          "Falha de transmissão com via preservada",
          txt("#dim-calcium-state") + " · " + txt("#dim-muscle-potential"),
          num("#dim-muscle-potential") === 0 &&
            /basal/.test(txt("#dim-calcium-state")),
        );
        set("#dim-ach-slider", 100);
        set("#dim-calcium-slider", 0);
        add(
          "Sem liberação de Ca²⁺",
          txt("#dim-cross-state") + " · " + txt("#dim-muscle-potential"),
          num("#dim-muscle-potential") === 0 &&
            /não se inicia/.test(txt("#dim-cross-state")),
        );
      }
      return { cases };
    },
    { id, v: variant },
  );
};
