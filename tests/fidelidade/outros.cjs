module.exports = async function (page, id, variant) {
  const f = [14, 15].includes(id) ? page.frames()[1] : page;
  return f.evaluate(
    async ([id, v]) => {
      let cases = [];
      const $ = (s) => document.querySelector(s),
        txt = (s) => $(s).textContent.trim(),
        click = (s) => $(s).click(),
        set = (s, x, k = "input") => {
          $(s).value = x;
          $(s).dispatchEvent(new Event(k, { bubbles: true }));
        },
        n = (s) =>
          Number(
            (String(s)
              .replaceAll("−", "-")
              .replace(",", ".")
              .match(/-?\d+(?:\.\d+)?/) || [NaN])[0],
          ),
        num = (s) => n(txt(s)),
        fmt = (x) => String(x).replace(".", ","),
        put = (label, value, ok) => cases.push({ label, value, ok: !!ok }),
        wait = (ms) => new Promise((r) => setTimeout(r, ms)),
        choose = (k) => click('[name=preset][value="' + k + '"]');
      if (id === 14) {
        for (let k of v
          ? ["hiperpara", "hipopara", "hipercalcemia", "hipocalcemia"]
          : ["normal", "hipocalcemia", "hipercalcemia", "hipopara"]) {
          choose(k);
          let ca = num("#summary-calcium"),
            ion = num("#summary-ionized"),
            p = num("#summary-pth"),
            a = num("#summary-phosphate");
          const ok = {
            normal: ca === 9.4 && ion === 1.17,
            hipocalcemia: ion === 0.95 && p >= 35,
            hipercalcemia: ion > 1.4 && a < 4,
            hipopara: p <= 5 && ion < 1 && a > 4,
            hiperpara: ion > 1.35 && p >= 100 && a < 3,
          }[k];
          put(
            {
              normal: "Basal",
              hipocalcemia: "Hipocalcemia inicial",
              hipercalcemia: "Hipercalcemia inicial",
              hipopara: "PTH baixo",
              hiperpara: "PTH autônomo",
            }[k],
            fmt(ion) +
              " mmol/L, PTH " +
              p +
              " pg/mL, fosfato " +
              fmt(a) +
              " mg/dL",
            ok && Math.abs(ca * 0.1248 - ion) < 0.006,
          );
        }
      }
      if (id === 15) {
        for (let k of v
          ? ["leito", "domestico", "caminhada", "sedentarismo"]
          : ["sedentarismo", "caminhada", "domestico", "leito"]) {
          set("#activitySelect", k, "change");
          await wait(30);
          let s = txt("#strainValue"),
            u = n(s);
          put(
            $("#activitySelect").selectedOptions[0].text,
            s,
            k === "leito"
              ? u < 100
              : k === "sedentarismo"
                ? u === 600
                : k === "caminhada"
                  ? u > 600 && u < 900
                  : u > 400 && u < 650,
          );
        }
      }
      if (id === 19) {
        for (let [k, r, eta] of [
          ["normal", 2.5, 3.5],
          v ? ["vasodilatacao", 3, 3.5] : ["vasoconstricao", 2, 3.5],
          v ? ["anemia", 2.5, 2.5] : ["policitemia", 2.5, 7],
          ["limite", v ? 8 : 7.75, 3.5],
        ]) {
          choose(k === "limite" ? "normal" : k);
          if (k === "limite") {
            const pos = Math.round(
              (Math.log(r / 0.003) / Math.log(5000)) * 1000,
            );
            set("#radiusRange", pos);
            r = 0.003 * 5000 ** (pos / 1000);
          }
          let exp =
              (133.322 * Math.PI * (r / 1000) ** 4 * 60000) /
              (8 * eta * 0.001 * 0.1),
            q = n($("#flowText").firstChild.textContent),
            desc = txt("#flowDesc");
          put(
            "Raio " + fmt(+r.toFixed(2)) + " mm, η " + fmt(eta) + " mPa·s",
            fmt(q) +
              " L/min" +
              (k === "limite"
                ? desc.includes("débito cardíaco máximo")
                  ? " • teto universal"
                  : " • extrapolação"
                : ""),
            Math.abs(exp - q) < Math.max(0.0051, exp * 0.004) &&
              (k !== "limite" ||
                (/teórico/i.test(desc) &&
                  !/Acima do débito cardíaco máximo/i.test(desc))),
          );
        }
      }
      if (id === 20) {
        let basal;
        for (let k of v
          ? ["basal", "hipoxia", "ferropriva", "exercicio"]
          : ["basal", "hemorragia", "ferropriva", "exercicio"]) {
          click('[data-stim="' + k + '"]');
          if (k === "exercicio" && v) set("#exSlider", 40);
          await wait(45);
          let hb = num("#mHb"),
            sat = num("#mSaO2"),
            c = num("#mCaO2"),
            pv = num("#mPaO2"),
            q = num("#mDC"),
            cv = num("#mCvO2"),
            vo = num("#mVO2"),
            h = num("#mHt");
          if (k === "basal") basal = { hb, sat, c, q, fc: num("#mFC") };
          let ok = {
            basal: hb >= 12 && sat >= 94,
            hipoxia: sat < basal.sat,
            ferropriva: hb < basal.hb && c < basal.c && sat > 92,
            hemorragia: Math.abs(hb - basal.hb) < 0.6,
            exercicio:
              q > basal.q &&
              vo === (v ? 1350 : 1900) &&
              txt("#exOut").includes("reserva") &&
              Math.abs(
                n(txt("#vitalPA").split("/")[0]) -
                  n(txt("#vitalPA").split("/")[1]) -
                  ((40 * (q / num("#mFC"))) / (basal.q / basal.fc)) *
                    (1 + 0.5 * (v ? 0.4 : 0.6)),
              ) < 2,
          }[k];
          put(
            {
              basal: "Basal",
              hipoxia: "Hipóxia",
              ferropriva: "Anemia ferropriva",
              hemorragia: "Perda aguda de sangue",
              exercicio: "Exercício",
            }[k],
            fmt(hb) +
              " g/dL, SaO₂ " +
              sat +
              "%, CaO₂ " +
              fmt(c) +
              " mL/dL, DC " +
              fmt(q) +
              " L/min, VO₂ " +
              vo +
              " mL/min" +
              (k === "exercicio"
                ? " · " + txt("#exOut") + " · " + txt("#vitalPA") + " mmHg"
                : ""),
            ok &&
              Math.abs(c - ((1.34 * hb * sat) / 100 + 0.003 * pv)) < 0.25 &&
              Math.abs(vo - 10 * q * (c - cv)) <=
                1 + q + 0.5 * Math.abs(c - cv),
          );
        }
      }
      if ([22, 23, 45, 46, 47].includes(id)) {
        click('[data-target="protocolDropdown"]');
        for (let k of v
          ? ["diafragmatica", "478", "relaxamento", "custom"]
          : ["coerencia", "478", "guiado10", "custom"]) {
          if (k === "custom") {
            for (let [i, z] of [
              "inspiracao",
              "pausaCheia",
              "expiracao",
              "pausaVazia",
            ].entries())
              set("#" + z, (v ? [3, 1, 5, 0] : [5, 0, 6, 0])[i]);
          } else click('[data-preset="' + k + '"]');
          let t = ["inspiracao", "pausaCheia", "expiracao", "pausaVazia"].map(
              (z) => +$("#" + z).value,
            ),
            dur = t.reduce((s, a) => s + a, 0),
            rate = num("#rpm");
          put(
            {
              coerencia: "Coerência",
              478: "Técnica 4–7–8",
              guiado10: "Ritmo guiado",
              custom: "Personalizado",
              relaxamento: "Relaxamento",
              diafragmatica: "Diafragmática",
            }[k],
            t.join(" + ") + " s → " + fmt(rate) + " irpm",
            Math.abs(rate - 60 / dur) < 0.051 &&
              dur ===
                {
                  coerencia: 10,
                  478: 19,
                  guiado10: 6,
                  custom: v ? 9 : 11,
                  relaxamento: 10,
                  diafragmatica: 6,
                }[k],
          );
        }
      }
      if (id === 36) {
        for (let k of v
          ? ["filtracao", "basal", "drenagem", "bomba"]
          : ["basal", "filtracao", "drenagem", "bomba"]) {
          click('[data-case="' + (k === "bomba" ? "basal" : k) + '"]');
          if (k === "bomba") {
            set("#wall", 0);
            set("#f", v ? 0.12 : 0.14);
          }
          let a = num("#rf"),
            b = num("#rq"),
            d = num("#rd");
          put(
            {
              basal: "Basal",
              filtracao: "Filtração maior",
              drenagem: "Drenagem bloqueada",
              bomba: "Sem contração da parede",
            }[k],
            fmt(a) + " − " + fmt(b) + " = " + fmt(d) + " mL/min",
            Math.abs(a - b - d) < 0.012 &&
              (k === "basal"
                ? d === 0 && a > 0
                : k === "filtracao"
                  ? a === 0.16 && d > 0
                  : b === 0 && d > 0),
          );
        }
      }
      if (id === 29) {
        click('[data-caso="' + (v ? "ironmanSal" : "maratona") + '"]');
        click('[data-vel="0"]');
        for (let [i, p] of (v
          ? [0.5, 0.7, 0.8, 0.55]
          : [0.55, 0.75, 0.85, 0.6]
        ).entries()) {
          set("#intensidade", p);
          click("#btnPular");
          const hr = num("#vFC"),
            ve = num("#vVE"),
            time = txt("#relogio"),
            eff = num("#vEsf"),
            temp = num("#vTemp");
          put(
            (i + 1) * 10 + " min, alvo " + Math.round(p * 100) + "%",
            hr +
              " bpm, VE " +
              ve +
              " L/min, " +
              eff +
              "% do VO₂máx, " +
              fmt(temp) +
              " °C",
            hr > 55 &&
              hr < 215 &&
              ve > 5 &&
              ve < 225 &&
              eff <= 100 &&
              eff > 10 &&
              temp > 34 &&
              temp < 42 &&
              time.endsWith(String((i + 1) * 10)) &&
              (i === 0 ||
                (i < 3
                  ? hr > n(cases[i - 1].value)
                  : hr < n(cases[i - 1].value))),
          );
        }
      }
      if (id === 27) {
        click('[data-a=solo-prever][data-val="' + (v ? 1 : 0) + '"]');
        click("[data-a=solo-embarcar]");
        await wait(50);
        for (let i = 0; i < 9; i++) {
          let rows = [...document.querySelectorAll("table.vals tr")]
            .slice(1)
            .map((r) =>
              [...r.querySelectorAll("td.n")].map((z) => n(z.textContent)),
            );
          let b = $(".trip-title h2")?.textContent || "";
          if (i === 0)
            put(
              "Pressão inspirada e ventilação",
              JSON.stringify(rows),
              rows[0][0] === 150 && rows[1][1] > rows[1][0],
            );
          if (i === 4)
            put(
              "Transporte arterial",
              JSON.stringify(rows),
              rows[0][0] >= 94 && rows[1][0] > 18 && rows[1][0] < 22,
            );
          if (i === 5)
            put(
              "FC × VS",
              JSON.stringify(rows),
              rows[2].every(
                (x, j) =>
                  Math.abs(x - (rows[0][j] * rows[1][j]) / 1000) < 0.055,
              ),
            );
          if (i === 8)
            put(
              "Retorno venoso",
              JSON.stringify(rows),
              rows[0][1] < rows[0][0] &&
                rows[1][1] < rows[1][0] &&
                rows[2][1] > rows[2][0] &&
                !document.body.innerText.includes(
                  "O lactato consome bicarbonato",
                ),
            );
          if (i < 8) {
            click('[data-a=viagemResp][data-val="' + ((i + v) % 3) + '"]');
            await wait(20);
            click(".trip-navigation [data-a=parada]:last-of-type");
            await wait(25);
          }
        }
      }
      return { cases };
    },
    [id, variant],
  );
};
