module.exports = async (page, id, variant) =>
  page.evaluate(
    async ([id, b]) => {
      const cases = [],
        test = (label, value, ok) => cases.push({ label, value, ok: !!ok });
      const q = (sel) => document.querySelector(sel),
        txt = (sel) => q(sel).textContent.trim(),
        click = (sel) => q(sel).click();
      const set = (sel, x) => {
        const el = q(sel);
        el.value = x;
        for (const type of ["input", "change"])
          el.dispatchEvent(new Event(type, { bubbles: true }));
      };
      const num = (x) => Number.parseFloat(x.replace(",", ".")),
        f = (x, d = 1) => x.toFixed(d).replace(".", ",");
      if (id === 37) {
        const read = (k) =>
            q("#" + k + "Card .phase").firstChild.textContent.trim(),
          n = (k) => num(read(k));
        const mobile = q('[data-tabnav="controles"]').offsetWidth > 0;
        if (mobile) click('[data-tabnav="controles"]');
        click('[data-state="termo_estavel"]');
        const fr = b ? 44 : 42;
        set("#freqRange", fr);
        const vt = n("value"),
          ve = n("ve"),
          va = n("va"),
          pc = n("paco2"),
          vd = n("vdPhys");
        test(
          "RN a termo · ventilação espontânea",
          "VE " + ve + " e VA " + va + " mL/min · PaCO₂ " + pc + " mmHg",
          Math.abs(ve - fr * vt) < 3 &&
            Math.abs(va - (vt - vd) * fr) < 4 &&
            n("vdvt") >= 0.3 &&
            n("vdvt") <= 0.4 &&
            Math.abs(pc - (0.863 * 6.5 * 3.2 * 1000) / va) < 1,
        );
        const extra = b ? 2.5 : 2;
        set("#vdPhysRange", extra);
        test(
          "Aumento de espaço morto sem alterar VE",
          "VA " + n("va") + " mL/min · PaCO₂ " + n("paco2") + " mmHg",
          n("ve") === ve &&
            Math.abs(va - n("va") - extra * fr) < 2 &&
            n("paco2") > pc &&
            Math.abs(va * pc - n("va") * n("paco2")) < va,
        );
        set("#vdPhysRange", 0);
        set("#vtRange", b ? 3 : 2);
        set("#fio2Range", b ? 90 : 100);
        test(
          "VA nula com FiO₂ alta",
          "VA " +
            n("va") +
            " · VD/VT " +
            read("vdvt") +
            " · SaO₂ " +
            read("sao2") +
            " · PaCO₂ " +
            read("paco2"),
          n("va") === 0 &&
            n("vdvt") === 1 &&
            read("sao2") === "—" &&
            read("paco2") === "—",
        );
        click(
          (mobile ? ".mt-mode-btn" : ".vent-seg-btn") + '[data-mode="mech"]',
        );
        click('[data-state="termo_ventilado"]');
        const before = n("value"),
          dp = b ? 8 : 9;
        set("#mechPinspRange", dp);
        const after = n("value"),
          paw = read("paw");
        test(
          "Pressão controlada · resposta do Vt à ΔP",
          "PIP/PEEP " +
            paw +
            " cmH₂O · Vt " +
            f(before) +
            " → " +
            f(after) +
            " mL",
          paw === 5 + dp + "/5" && before > 0 && after > before && n("va") > 0,
        );
      } else if (id === 39) {
        const M = window.UTIMotor,
          key = b ? "septico" : "sdra";
        click('[data-caso="' + key + '"]');
        click('[data-vel="0"]');
        click('#abas [data-aba="vent"]');
        const plat = num(txt("#mPplat")),
          dp = num(txt("#mDp")),
          peep = num(txt("#oPeep"));
        test(
          "Ventilação · pressão de distensão",
          "Platô " + plat + " − PEEP " + peep + " = " + dp + " cmH₂O",
          plat > peep &&
            Math.abs(plat - peep - dp) < 0.6 &&
            num(txt("#mVa")) > 0,
        );
        const fi = b ? 0.9 : 1,
          start = num(txt("#lab0_1"));
        set("#fio2", fi);
        for (let i = 0; i < 30 && num(txt("#lab0_1")) === start; i++)
          await new Promise((res) => setTimeout(res, 30));
        const pat = M.criar(key);
        M.executar(pat, "controle", "fio2", fi);
        const v = M.calcular(pat);
        const expected = fi * (760 - 47) - pat.paco2 * (fi + (1 - fi) / 0.8),
          pa = num(txt("#lab0_1"));
        test(
          "Equação alveolar com FiO₂ elevada",
          "FiO₂ " +
            Math.round(fi * 100) +
            "% · PAO₂ " +
            f(v.pao2alv) +
            " · PaO₂ " +
            pa +
            " mmHg",
          +q("#fio2").value === fi &&
            pa > start &&
            pa <= Math.ceil(expected) &&
            Math.abs(v.pao2alv - expected) < 0.01,
        );
        const label = q("#lab2_4").previousElementSibling.textContent;
        const cv = 1.34 * v.hb * v.svo2 + 0.003 * v.pvo2;
        test(
          "Fick · O₂ ligado e dissolvido no sangue venoso misto",
          label + " " + num(txt("#lab2_4")) + "% · VO₂ " + f(v.vo2) + " mL/min",
          /mista/i.test(label) &&
            Math.abs((v.cao2 - cv) * 10 * v.dc - v.vo2) < 0.01 &&
            Math.abs(num(txt("#lab2_4")) - v.svo2 * 100) < 1.1 &&
            v.svo2 <= v.sao2,
        );
        const taxa = b ? 300 : 600;
        const sim = (t) => {
          const s = M.criar("hiperk");
          M.executar(s, "dialise");
          M.executar(s, "controle", "ufTaxa", t);
          M.passo(s, 31);
          return s;
        };
        const uf = sim(taxa),
          ctl = sim(0),
          diff = ctl.albM - uf.albM;
        test(
          "Motor · ultrafiltração com e sem remoção de água",
          "UF " +
            f(uf.bal.uf) +
            " mL · perda adicional de albumina " +
            f(diff, 3) +
            " g",
          Math.abs(uf.bal.uf - taxa / 60) < 0.1 &&
            ctl.bal.uf === 0 &&
            Math.abs(diff) < 0.001 &&
            ctl.tbw > uf.tbw,
        );
      }
      return { cases };
    },
    [id, variant],
  );
