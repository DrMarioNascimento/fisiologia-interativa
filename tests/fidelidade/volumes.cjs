// As curvas usam o relógio do navegador. Acelera apenas os quadros da animação,
// mantendo os controles, os cálculos e as leituras de tela da página.
module.exports = async function (page, id, variant) {
  return page.evaluate(
    async ({ id, variant }) => {
      const $ = (x) => document.getElementById(x),
        txt = (x) => $(x).textContent.trim(),
        sel = (x) => document.querySelector(x),
        click = (x) => $(x).click();
      const cases = [],
        add = (label, value, ok) =>
          cases.push({ label, value, ok: Boolean(ok) });
      const set = (x, v) => {
        const el = $(x);
        el.value = v;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      };
      const num = (x) => parseFloat(x.replace(",", ".")),
        n = (row, col) =>
          num($("summary").rows[row]?.cells[col]?.textContent || ""),
        lit = (x) => x.toFixed(2).replace(".", ",") + " L";
      const tab = (x) => {
        const b = sel('[data-tabnav="' + x + '"]');
        if (b?.offsetWidth) b.click();
      };
      const profile = (name) => {
        tab("paciente");
        $("profileGroup").open = true;
        sel('[data-p="' + name + '"]').click();
      };
      const orig = window.requestAnimationFrame;
      let next;
      window.requestAnimationFrame = (fn) =>
        fn.name === "frame" ? ((next = fn), 0) : orig.call(window, fn);
      try {
        for (let j = 0; !next && j < 4; j++)
          await new Promise((r) => orig.call(window, r));
        if (!next) throw Error("A animação não iniciou");
        let now = performance.now();
        const run = () => {
          tab("teste");
          sel('[data-speed="4"]').click();
          click("btnStart");
          for (let j = 0; j < 160 && txt("btnStart").includes("andamento"); j++)
            next((now += 101));
          if (txt("btnStart").includes("andamento") || !sel("#trials .trial"))
            throw Error("Não concluiu a manobra");
          tab("resultados");
        };
        if (id === 41) {
          profile(variant ? "c-normal" : "normal");
          run();
          let a = n(1, 3),
            b = n(2, 3),
            r = n(3, 3),
            ref = variant ? 1.94 : 5.04;
          add(
            variant ? "Criança saudável" : "Adulto saudável",
            "CVF " + lit(a) + ", VEF₁ " + lit(b) + ", razão " + r + "%",
            Math.abs(n(1, 1) - ref) < 0.015 &&
              a > b &&
              Math.abs((100 * b) / a - r) < 0.65 &&
              r > n(3, 2) &&
              a > n(1, 2) &&
              b > n(2, 2),
          );
          profile(variant ? "asma-g" : "c-asma");
          run();
          let before = n(2, 3),
            base = n(2, 1),
            ratio = n(3, 3),
            lln = n(3, 2);
          add(
            variant ? "Asma grave pré-BD" : "Asma na infância pré-BD",
            "VEF₁/CVF " + ratio + "%, limite inferior " + lln + "%",
            ratio < lln && before < base && /obstru/i.test(txt("verdict")),
          );
          tab("teste");
          click("btnBD");
          run();
          const post = n(2, 5),
            change = (100 * (post - before)) / base,
            bd = txt("fBd");
          add(
            "Resposta ao broncodilatador",
            bd,
            change > 10 &&
              /Resposta significativa/i.test(bd) &&
              /10% do previsto/i.test(bd) &&
              /10% do previsto/.test(txt("verdict")),
          );
          profile(variant ? "c-pre" : "esforco");
          run();
          add(
            "Esforço insuficiente",
            txt("capQuality"),
            /não aceitável/i.test(txt("capQuality")) &&
              !$("summary").rows.length &&
              $("btnBD").disabled,
          );
        } else {
          profile(variant ? "f-crianca" : "m-normal");
          run();
          const t = n(1, 1),
            v = n(3, 1),
            f = n(2, 1),
            raw = n(8, 1),
            sr = n(9, 1);
          add(
            variant ? "Volumes na infância" : "Volumes no adulto",
            "CPT " +
              lit(t) +
              ", CRF " +
              lit(f) +
              ", VR " +
              lit(v) +
              ", " +
              txt("fRaw"),
            t > f &&
              f > v &&
              Math.abs(t - f - n(6, 1)) < 0.02 &&
              Math.abs(f - v - n(5, 1)) < 0.02 &&
              Math.abs(t - v - n(7, 1)) < 0.02 &&
              Math.abs(sr - raw * f) < 0.1 &&
              /cmH₂O·s ÷/.test(txt("fRaw")),
          );
          profile(variant ? "cifo" : "fibrose");
          run();
          add(
            variant ? "Cifoescoliose" : "Fibrose",
            "CPT " + lit(n(1, 1)) + ", limite inferior " + lit(n(1, 3)),
            n(1, 1) < n(1, 3) &&
              /restrição/.test(txt("verdict")) &&
              n(8, 1) < n(8, 4),
          );
          profile(variant ? "asma-g" : "dpoc");
          set("pant", 5);
          run();
          add(
            "Aprisionamento com ofego de 0,5 Hz",
            "VR/CPT " +
              n(4, 1) +
              "%, limite superior " +
              n(4, 4) +
              "%, CRF por hélio " +
              lit(n(10, 1)) +
              " e por pletismografia " +
              lit(n(2, 1)),
            n(4, 1) > n(4, 4) &&
              n(2, 1) > n(10, 1) &&
              n(8, 1) > n(8, 4) &&
              /aprisionamento/i.test(txt("verdict")),
          );
          profile("asma");
          set("pant", variant ? 12 : 10);
          if (!variant) click("cheeks");
          run();
          add(
            variant ? "Ofego rápido com obstrução" : "Bochechas sem apoio",
            txt("capQuality") + " · " + txt("verdict").slice(0, 92),
            /não aceitável/i.test(txt("capQuality")) &&
              !$("summary").rows.length &&
              !/Interpretação/.test(txt("verdict")),
          );
        }
      } finally {
        window.requestAnimationFrame = orig;
        if (next) orig.call(window, next);
      }
      return { cases };
    },
    { id, variant },
  );
};
