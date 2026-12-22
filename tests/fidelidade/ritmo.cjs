// A leitura usa os controles, tabelas, arquivos sintéticos e traçados SVG renderizados.
module.exports = async function (page, id, variant) {
  return page.evaluate(
    async ({ id, v }) => {
      const $ = (s) => document.querySelector(s),
        click = (s) => $(s).click(),
        txt = (s) => $(s).textContent.trim().replace(/\s+/g, " "),
        set = (s, a, ev = "change") => {
          const e = $(s);
          e.value = a;
          e.dispatchEvent(new Event(ev, { bubbles: true }));
        },
        num = (s) => parseFloat(txt(s).replace(",", ".")),
        cases = [],
        add = (label, value, ok) =>
          cases.push({ label, value: String(value), ok: !!ok });
      if (id === 40) {
        click("#pause");
        const speed = v ? 50 : 25,
          hr = v ? 110 : 70;
        click('[data-hr="' + hr + '"]');
        click('[data-speed="' + speed + '"]');
        const mm = Number(((speed * 60) / hr).toFixed(2));
        add(
          "RR, velocidade do papel e FC concordam",
          txt("#fPaper"),
          num("#mFc") === hr &&
            num("#fPaper b") === hr &&
            txt("#mRrS").includes(String(mm).replace(".", ",")),
        );
        click('[data-scenario="pac"]');
        const base = v ? 110 : 70;
        click('[data-hr="' + base + '"]');
        const avg = (base * 8) / 7.9;
        add(
          "Extrassístole atrial com pausa incompleta e FC média",
          txt("#mFc").replace("bpm", " bpm") +
            " · " +
            txt("#mFcS") +
            " · " +
            txt("#mRrS"),
          Math.abs(num("#mFc") - avg) < 0.051 &&
            Math.abs(num("#mRr") - 60 / avg) < 0.0051 &&
            txt("#mFcS").includes("média"),
        );
        click('[data-scenario="af"]');
        click('.lead-card[data-lead="I"]');
        const measure = (angle) => {
          set("#angle", angle, "input");
          click('[data-speed="' + speed + '"]');
          return [txt("#mAxS"), txt("#mProj")];
        };
        const a = measure(v ? 180 : -180),
          b = measure(v ? -180 : 180);
        add(
          "O mesmo eixo em +180° e −180°",
          a[0] + " / " + b[0] + " · " + b[1],
          a[0] === b[0] && a[1] === b[1] && /100/.test(String(b[1])),
        );
        measure(v ? 20 : 65);
        const pts = (name) =>
          Array.from(
            $('.lead-card[data-lead="' + name + '"] path')
              .getAttribute("d")
              .matchAll(/[ML]\d+ ([\d.\-]+)/g),
            (m) => 42 - Number(m[1]),
          );
        const I = pts("I"),
          II = pts("II"),
          III = pts("III");
        const max = Math.max(...II.map((y, i) => Math.abs(y - I[i] - III[i])));
        add(
          "Lei de Einthoven em ritmo irregular",
          II.length +
            " amostras · erro máximo " +
            max.toFixed(2).replace(".", ",") +
            " px",
          II.length === 201 && max < 0.016 && Math.max(...II) > 3,
        );
      }
      if (id === 43) {
        set("#condition", "respiracao");
        set("#respRate", v ? 12 : 6);
        set("#windowMode", "late");
        add(
          "Respiração guiada e banda espectral",
          txt("#fResp"),
          txt("#fResp").includes(v ? "0,200" : "0,100") &&
            txt("#fResp").includes(v ? "AF" : "BF") &&
            num(v ? "#m-afIP" : "#m-bfIP") > 0,
        );
        set("#windowMode", "baseline");
        const dt = new DataTransfer(),
          ip = v ? 310 : 300,
          d = v ? 20 : 15;
        // Sinal de teste alternado para o algoritmo, sem pretensão de reproduzir o repouso humano.
        const text =
          "ip_ms,pas_mmhg\n" +
          Array.from({ length: 256 }, (_, i) =>
            [ip + (i % 2 ? d : -d), 120 + (i % 2 ? 2 : -2)].join(","),
          ).join("\n");
        dt.items.add(
          new File([text], "teste_sintetico.csv", { type: "text/csv" }),
        );
        $("#file").files = dt.files;
        await $("#file").onchange({ target: $("#file") });
        add(
          "CSV alternado com FC e RMSSD conhecidos",
          txt("#fFc") + " · " + txt("#fRmssd"),
          Math.abs(num("#m-fc") - 60000 / ip) < 0.051 &&
            num("#m-rmssd") === 2 * d,
        );
        add(
          "Uma janela de Welch não permite estimar coerência",
          "γ² " +
            txt("#m-cohBF") +
            " · α filtrado " +
            txt("#m-alfaCoh") +
            " · " +
            txt("#qualityText").split(" · ")[0],
          /^1 janela/.test(txt("#qualityText")) &&
            txt("#m-cohBF") === "—" &&
            txt("#m-alfaCoh") === "—" &&
            txt("#m-lagBF") === "—",
        );
        set("#windowMode", v ? "late" : "last");
        add(
          "Janela vazia limpa valores e impede exportação de resultados",
          "FC " + txt("#m-fc") + " · " + txt("#qualityText"),
          txt("#m-fc") === "—" &&
            $("#report").disabled &&
            $("#barotable").childElementCount === 0,
        );
      }
      if (id === 44) {
        const table = (s) =>
          Array.from(document.querySelectorAll(s + " tbody tr"), (r) =>
            Array.from(r.querySelectorAll("td"), (td) =>
              parseFloat(td.textContent.replace(",", ".")),
            ),
          );
        set("#sample", v ? 4 : 8);
        click("#finish");
        const [a, b] = table("#summary");
        add(
          "FC absoluta e mudança desde o repouso nas duas linhagens",
          "FC no estímulo " +
            a[1] +
            " e " +
            b[1] +
            " bpm · Δ " +
            a[3] +
            " e " +
            b[3],
          a[1] > b[1] &&
            b[3] > a[3] &&
            [a, b].every((r) => Math.abs(r[1] - r[0] - r[3]) < 0.16),
        );
        set("#human-phase", v ? 2 : 1);
        const human = table("#translation-table").at(-1);
        add(
          "Resposta humana simulada e recuperação parcial",
          "Δ " + human.join(" e ") + " bpm · leitura " + txt("#bpm-H"),
          human[0] === 40 &&
            human[1] === 10 &&
            num("#bpm-H") === (v ? 82 : 112),
        );
        set("#rat-case", "hypertension");
        set("#rat-animal", v ? 6 : 1);
        set("#rat-condition", v ? "activity" : "rest");
        click("#rat-reveal");
        const [shr, wky] = table("#rat-means"),
          [sa, wa] = table("#rat-indicators");
        add(
          "SHR e WKY com PAS e associação PAS–RR distintas",
          "PAS " +
            shr[1] +
            " e " +
            wky[1] +
            " mmHg · inclinações " +
            sa[2] +
            " e " +
            wa[2],
          shr[1] > wky[1] && sa[2] < wa[2] && Math.abs(sa[1] - wa[1]) < 0.3,
        );
        set("#rat-case", "obesity");
        set("#rat-condition", "rest");
        click("#rat-reveal");
        const rest = table("#rat-means"),
          r = table("#rat-indicators");
        set("#rat-condition", "activity");
        const act = table("#rat-means"),
          e = table("#rat-indicators");
        add(
          "Zucker em atividade com FC maior, RMSSD menor e RR recíproco",
          "FC " +
            act.map((x) => x[0]).join("/") +
            " bpm · RR " +
            act.map((x) => x[2] || "—").join("/") +
            " ms · RMSSD " +
            e.map((x) => x[0]).join("/") +
            " ms",
          act.every((x, i) => x[0] > rest[i][0] && e[i][0] < r[i][0]) &&
            [...act, ...rest].every(
              (x) => Math.abs(x[0] - 60000 / x[2]) < 0.25,
            ),
        );
      }
      return { cases };
    },
    { id, v: variant },
  );
};
