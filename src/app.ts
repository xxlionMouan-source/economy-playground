import {
  base,
  examples,
  fields,
  keys,
  valid,
  cost,
  rate,
  project,
  type Config,
} from "./model.js";
const el = (id: string) => document.getElementById(id)!;
const input = (id: string) => el(id) as HTMLInputElement;
function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key: string, v: string) {
  try {
    localStorage.setItem(key, v);
  } catch {
    if (el("note")) el("note").textContent = "Storage unavailable. Export a copy.";
  }
}
document.documentElement.className = read("theme") === "day" ? "day" : "";
el("theme").onclick = () => {
  document.documentElement.classList.toggle("day");
  save("theme", document.documentElement.className);
};
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(() => {});
if (el("lab")) {
  const note = (s: string) => (el("note").textContent = s);
  let c = base,
    b = base,
    n = 0,
    wallet = 0,
    running = false,
    last = performance.now();
  window.addEventListener("hashchange", () => {
    if (location.hash.startsWith("#v1=")) location.reload();
  });
  const preset = document.body.dataset.example;
  try {
    const pair = location.hash.startsWith("#v1=")
      ? JSON.parse(decodeURIComponent(location.hash.slice(4)))
      : preset
        ? [examples[preset], base]
        : JSON.parse(read("model") || "null") || [base, base];
    if (!valid(pair[0]) || !valid(pair[1])) throw Error();
    [c, b] = pair;
  } catch {
    note("Invalid model. Showing defaults.");
  }
  const form = el("fields") as HTMLFormElement;
  form.innerHTML =
    '<label>Cost curve<select id="curve"><option>Exponential</option><option>Linear</option></select></label>' +
    keys
      .map((k) => {
        const [label, min, max] = fields[k];
        return (
          "<label>" +
          label +
          '<input required type=number id="' +
          k +
          '" min="' +
          min +
          '" max="' +
          max +
          '" step="' +
          (["levels", "rebirth"].includes(k) ? 1 : "any") +
          '"></label>'
        );
      })
      .join("");
  const fmt = (v: number) =>
    v >= 100000
      ? v.toExponential(2)
      : v > 0 && v < 0.01
        ? v.toPrecision(2)
        : Number(v.toFixed(2)).toLocaleString("en-US");
  const sec = (v: number) => fmt(v) + "s";
  function play() {
    const done = n >= c.levels;
    el("bank").textContent =
      fmt(wallet) +
      " coins  /  Lv " +
      n +
      "  /  " +
      fmt(rate(c, n)) +
      " per second";
    el("buy").textContent = done
      ? "Target reached"
      : "Buy · " + fmt(cost(c, n));
    input("buy").disabled = done || wallet < cost(c, n);
    input("reset").disabled = !done || c.rebirth >= 20;
    el("start").textContent = running ? "Pause" : "Start";
    el("eta").textContent = done
      ? "Rebirth resets coins and levels."
      : "Next in " + sec(Math.max(0, cost(c, n) - wallet) / rate(c, n));
  }
  function restart() {
    wallet = n = 0;
    running = false;
    play();
  }
  el("start").onclick = () => {
    running = !running;
    last = performance.now();
    play();
  };
  el("tap").onclick = () => {
    wallet += rate(c, n);
    play();
  };
  el("buy").onclick = () => {
    if (wallet >= cost(c, n) && n < c.levels) {
      wallet -= cost(c, n++);
      play();
    }
  };
  el("restart").onclick = restart;
  el("reset").onclick = () => {
    if (n >= c.levels && c.rebirth < 20) {
      c = { ...c, rebirth: c.rebirth + 1 };
      load();
      persist();
    }
  };
  setInterval(() => {
    const now = performance.now();
    if (running) {
      wallet += ((now - last) / 1000) * rate(c, n);
      play();
    }
    last = now;
  }, 100);
  function graph() {
    const metric = input("metric").value as "total" | "wait" | "price";
    const a = project(c),
      o = project(b),
      limit = Math.max(c.levels, b.levels);
    const peak = Math.max(...a.concat(o).map((p) => p[metric]));
    const x = (i: number) => 78 + (530 * i) / limit,
      y = (v: number) => 212 - (182 * v) / peak;
    let svg =
      '<defs><linearGradient id="fog" x2="0" y2="1"><stop stop-color="#408aff" stop-opacity=".34"/><stop offset="1" stop-color="#408aff" stop-opacity=".02"/></linearGradient></defs>';
    for (let i = 0; i <= 4; i++) {
      const v = (peak * i) / 4;
      svg +=
        '<path stroke="currentColor" opacity=".17" d="M78 ' +
        y(v) +
        'h530"/><text text-anchor="end" x="70" y="' +
        (y(v) + 5) +
        '">' +
        fmt(v) +
        "</text>";
    }
    for (let i = 1; i <= limit; i++)
      if (i % Math.ceil(limit / 8) === 0 || (i === 1 && limit <= 8))
        svg +=
          '<text x="' +
          x(i) +
          '" text-anchor="middle" y="237">' +
          i +
          "</text>";
    for (const [index, rows] of [o, a].entries()) {
      const line = rows.map((p, i) => x(i + 1) + "," + y(p[metric])).join(" ");
      const color = index ? "var(--blue)" : "var(--mint)";
      if (index)
        svg +=
          '<polygon fill="url(#fog)" points="' +
          x(1) +
          ",212 " +
          line +
          " " +
          x(rows.length) +
          ',212"/>';
      svg +=
        '<polyline fill="none" stroke="' +
        color +
        '" stroke-width="4" ' +
        (index ? "" : 'stroke-dasharray="7 6"') +
        ' points="' +
        line +
        '"/>';
      rows.forEach(
        (p, i) =>
          (svg +=
            '<circle cx="' +
            x(i + 1) +
            '" cy="' +
            y(p[metric]) +
            '" r="4" fill="' +
            color +
            '"><title>Level ' +
            (i + 1) +
            " · " +
            fmt(p[metric]) +
            "</title></circle>"),
      );
    }
    el("plot").innerHTML = svg;
    const now = a.at(-1)!.total,
      old = o.at(-1)!.total;
    el("result").textContent = sec(now);
    el("before").textContent = sec(old);
    el("delta").textContent =
      c.levels === b.levels
        ? (now > old ? "+" : "") + fmt((now / old - 1) * 100) + "%"
        : "Different targets";
    el("target").textContent = "To level " + c.levels;
    el("old").textContent = "Baseline · Lv " + b.levels;
    el("rows").innerHTML = Array.from(
      { length: limit },
      (_, i) =>
        "<tr><td>" +
        (i + 1) +
        "</td>" +
        [a[i]?.price, a[i]?.income, a[i]?.wait, a[i]?.total, o[i]?.total]
          .map((v) => "<td>" + (v === undefined ? "—" : fmt(v)) + "</td>")
          .join("") +
        "</tr>",
    ).join("");
  }
  function update() {
    input("factor").parentElement!.hidden = c.linear;
    input("step").parentElement!.hidden = !c.linear;
    graph();
    restart();
  }
  function persist() {
    save("model", JSON.stringify([c, b]));
    if (location.hash.startsWith("#v1="))
      history.replaceState(null, "", location.pathname);
  }
  function load() {
    keys.forEach((k) => (input(k).value = String(c[k])));
    input("curve").value = c.linear ? "Linear" : "Exponential";
    update();
  }
  form.onsubmit = (e) => e.preventDefault();
  form.oninput = () => {
    const next = { ...c, linear: input("curve").value === "Linear" };
    keys.forEach((k) => (next[k] = input(k).valueAsNumber));
    if (!valid(next)) {
      note("Check highlighted limits. Results use last valid input.");
      return;
    }
    note("");
    c = next;
    update();
    persist();
  };
  input("metric").onchange = graph;
  el("pin").onclick = () => {
    b = { ...c };
    persist();
    graph();
    note("Baseline saved. Change one input.");
  };
  el("undo").onclick = () => {
    c = { ...b };
    load();
    persist();
    note("Baseline restored.");
  };
  input("example").onchange = () => {
    c = examples[input("example").value];
    load();
    persist();
    input("example").value = "";
    note("Example loaded.");
  };
  el("share").onclick = async () => {
    const link =
      location.origin +
      "/play/#v1=" +
      encodeURIComponent(JSON.stringify([c, b]));
    try {
      await navigator.clipboard.writeText(link);
      note("Comparison link copied.");
    } catch {
      prompt("Copy comparison", link);
    }
  };
  el("export").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(c, null, 2)], { type: "application/json" }),
    );
    a.download = "economy.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  input("file").onchange = async () => {
    try {
      const f = input("file").files![0];
      if (f.size > 8192) throw Error();
      const v = JSON.parse(await f.text());
      if (!valid(v)) throw Error();
      c = v;
      load();
      persist();
      note("Imported. Baseline kept.");
    } catch {
      note("Invalid configuration. Use an exported JSON under 8 KiB.");
    }
    input("file").value = "";
  };
  el("import").onclick = () => input("file").click();
  load();
}

