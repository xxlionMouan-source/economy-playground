import {
  mkdirSync,
  writeFileSync,

  existsSync,
  readFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import guides from "./guides.mjs";
import { base, project, examples } from "./dist/model.js";
const host =
  process.env.SITE_ORIGIN || "https://economy-playground.pages.dev";
if (!/^https:\/\/[a-z0-9-]+\.pages\.dev$/.test(host))
  throw Error("Set SITE_ORIGIN to your HTTPS Pages origin");
const store =
    "https://create.roblox.com/store/asset/82652118695020/Economy-Lab-Economy-Simulator-Balance-Advisor",
  repo = "https://github.com/xxlionMouan-source/economy-playground";
const urls = [],
  assets = ["/app.js", "/model.js"];
function file(path, data) {
  mkdirSync("dist" + path.slice(0, path.lastIndexOf("/") + 1), {
    recursive: true,
  });
  writeFileSync("dist" + path, data);
  assets.push(path);
}
for (const name of ["style.css", "mark.svg", "preview.png"])
  if (existsSync("public/" + name))
    file("/" + name, readFileSync("public/" + name));
const link = (href, title, primary = false) =>
  '<a class="btn ' +
  (primary ? "primary" : "") +
  '" href="' +
  href +
  '">' +
  title +
  "</a>";
const buy = link(store, "Get Economy Lab on the Creator Store ↗", true),
  play = link("/play/", "Open Playground →", true);
// Direct Upload publishes dist only. Preserve the verified site's ownership file.
const proof = "google37b05ddb6eac138b.html";
if (host === "https://economy-playground.pages.dev")
  file("/" + proof, readFileSync("public/" + proof));

function page(path, title, desc, body, example = "") {
  urls.push(path);
  file(
    path + "index.html",
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}${path === "/lab/" ? "" : " | Economy Playground"}</title><meta name="description" content="${desc}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:url" content="${host + path}"><meta property="og:image" content="${host}/preview.png"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${host + path}"><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/style.css"><script type="module" src="/app.js"></script>
<body data-example="${example}"><a class="skip" href="#main">Skip to content</a><header><a class="logo" href="/"><img src="/mark.svg" width="38" height="38" alt="">Economy Playground</a><nav><a href="/play/">Playground</a><a href="/lab/">Economy Lab</a><a href="/guides/">Guides</a><a href="/docs/">Help</a><button id="theme">Light / dark</button></nav></header><main id="main">${body}</main><footer><a href="/docs/#privacy">Privacy</a><a href="/docs/#support">Support</a><a href="/docs/#changes">Changelog</a><a href="${repo}">GitHub ↗</a><a href="${store}">Creator Store ↗</a></footer></body></html>`,
  );
}
const names = Object.keys(examples);
const download = (name) =>
  '<a download href="/examples/' +
  names.indexOf(name) +
  '.json">Download ' +
  name +
  " JSON ↓</a>";
names.forEach((name, i) =>
  file("/examples/" + i + ".json", JSON.stringify(examples[name], null, 2)),
);
const widget = `<section id="lab"><div class="row split"><h2>Upgrade planner</h2><div class="row"><select aria-label="Load example" id="example"><option value="" disabled selected>Load example</option>${names.map((x) => "<option>" + x + "</option>").join("")}</select><button id="share">Copy link</button><button id="export">Export</button><button id="import">Import</button><input hidden type="file" accept=".json" id="file"></div></div><div id="note" role="status"></div>
<div class="grid"><div class="panel"><small>01 / Model inputs</small><form id="fields"></form><div class="row"><button class="primary" id="pin">Set baseline</button><button id="undo">Restore</button></div><p class="dim rule">Edits restart the game. The chart assumes immediate purchases and no taps.</p></div>
<div><div class="panel chart"><div class="row split"><small>02 / Projection</small><select aria-label="Chart metric" id="metric"><option value="total">Total time (s)</option><option value="wait">Wait (s)</option><option value="price">Price (coins)</option></select></div>
<div class="stats" aria-live="polite"><div><span id="target"></span><b id="result"></b></div><div><span id="old"></span><b id="before"></b></div><div><span>Time change</span><b id="delta"></b></div></div>
<svg viewBox="0 0 630 250" id="plot" role="img" aria-label="By level. Solid current and dashed baseline. See table below."></svg><div class="row split dim"><span>Level purchased</span><span>━ Current &nbsp; <em>┄ Baseline</em></span></div><details><summary>Level breakdown · coins and seconds</summary><table><thead><tr><th>Level</th><th>Cost</th><th>Rate</th><th>Wait</th><th>Total</th><th>Base time</th></tr></thead><tbody id="rows"></tbody></table></details></div>
<section class="panel" id="game"><small>03 / Play a run</small><div id="bank"></div><p id="eta"></p><div class="row"><button id="start">Start</button><button id="tap">+1s income</button><button class="primary" id="buy">Buy</button><button id="reset">Rebirth</button><button id="restart">Restart</button></div><p class="dim rule">Buy through the target to rebirth. Keep the additive bonus and restart at level zero. Limit 20 resets.</p></section></div></div></section>`;
const cards =
  '<div class="cards">' +
  guides
    .map(
      ([slug, title, name], i) =>
        '<a class="card" href="/guides/' +
        slug +
        '/"><small>0' +
        (i + 1) +
        " / " +
        name +
        "</small><h3>" +
        title +
        " →</h3></a>",
    )
    .join("") +
  "</div>";
const compare = `<section><h2>Choose your experiment</h2><div class="cards"><div class="panel"><small>Free · Browser</small><h3>Economy Playground</h3><p>Try one currency and one upgrade path. Compare waits, play a short run and share a link. No account needed.</p>${play}</div><div class="panel"><small>Paid · Roblox Studio</small><h3>Economy Lab</h3><p>Test multiple resources, gates and player profiles. Review discovery matches, Advisor suggestions and sandbox comparisons.</p>${link("/lab/", "Explore Economy Lab for Roblox Studio →")}</div></div></section>`;
function art() {
  const data = project(base),
    total = data.at(-1).total;
  return `<div class="panel art"><small>Lunar foundry / 12 levels</small><div class="row"><b>${total.toFixed(1)}s</b><em>× 1.35 per level</em></div><svg viewBox="0 0 520 255" role="img" aria-label="Cumulative wait through level twelve">${[0, 1, 2, 3].map((i) => '<line stroke="currentColor" opacity=".2" x1="10" x2="510" y1="' + (25 + i * 70) + '" y2="' + (25 + i * 70) + '"/>').join("")}${[1, 0.5].map((s, i) => '<path stroke="' + (i ? "var(--mint)" : "var(--blue)") + '" fill="none" stroke-width="6" d="M10 235 ' + data.map((p, j) => "L" + (10 + 41 * (j + 1)) + " " + (235 - (210 * s * p.total) / total)).join(" ") + '"/>').join("")}</svg><div class="row dim">Time to buy · 1× income <em>2× income · ${(total / 2).toFixed(1)}s</em></div></div>`;
}
page(
  "/",
  "Free game economy calculator for Roblox developers",
  "Compare upgrade prices and rebirths in Economy Playground. For multiple currencies and player profiles, explore the Economy Lab plugin for Roblox Studio.",
  `<section class="hero"><div><small>Game economy tools</small><h1>How long is the <em>next upgrade?</em></h1><p>Change a price, see the wait and play through the result. Start in your browser or test a full economy in Roblox Studio.</p><div class="row">${play}${link("/lab/", "Studio plugin")}</div></div>${art()}</section>${compare}<h2>Six playable lessons</h2>${cards}`,
);
page(
  "/play/",
  "Upgrade cost and time-to-afford calculator",
  "Compare linear and exponential upgrade costs, estimate wait times and play a rebirth loop in your browser. Free, with no sign-in.",
  "<small>Free sandbox / single currency</small><h1>Economy Playground</h1>" +
    widget +
    '<a href="/docs/">Formulas, limits and downloads →</a>',
);
page(
  "/guides/",
  "Game economy guides",
  "Six interactive lessons with downloadable examples.",
  "<section><h1>Learn with a working model</h1></section>" + cards,
);
for (const [slug, title, name, intro, h, math, task] of guides)
  page(
    "/guides/" + slug + "/",
    title,
    intro,
    `<article><small>Field guide / ${name}</small><h1>${title}</h1><p>${intro}</p><h2>${h}</h2><p>${math}</p><h2>Try it below</h2><p>${task}</p>${download(name)}</article>${widget}<a href="/guides/">All guides →</a>`,
    name,
  );
page(
  "/lab/",
  "Economy Lab – Roblox Studio economy simulator plugin",
  "Test upgrade prices, unlocks and rebirths in Roblox Studio with Economy Lab by jakefiv5. Compare player profiles and review Balance Advisor suggestions offline.",
  `<article><small>Paid plugin / Roblox Studio</small><h1>Economy Lab</h1><p>Economy Lab is an offline economy simulator and balance advisor for Roblox Studio by jakefiv5. Use it to test upgrade prices, multiple currencies, unlock requirements and rebirths across player profiles before a playtest.</p><p>Will a cheaper press actually get players through the first unlock? Test the price with the unlock still in place.</p>${buy}<h2>First press · Orchard Clicker</h2><p>In the built-in Active practice, five pickers are required. Doubling the price adds 167 seconds. Halving it saves 82.</p>${[
    [1500, 101],
    [3000, 183],
    [6000, 350],
  ]
    .map(
      ([p, t]) =>
        "<p>" +
        p +
        " apples · " +
        t +
        ' seconds<br><progress max="350" value="' +
        t +
        '"></progress></p>',
    )
    .join(
      "",
    )}<h2>Repeat the experiment</h2><ol><li>Acquire the plugin through the official listing. Check the current price there. Install from your Studio inventory and open Plugins → Economy Lab in Edit mode.</li><li>Use Dashboard → Start practice. Choose 6,000 and then 1,500. Practice leaves your project alone.</li><li>In a disposable copy load Orchard Clicker. Open Simulate and try five minutes with seed 1 and variation 0.25. Start small. Check coverage and the Active first press milestone.</li><li>Save a baseline in Compare before editing. Inspect the slow profiles and run a full comparison. Copy reports as CSV or JSON.</li></ol><p>With the original 3,000-apple price, 7,000 simulated players ran for five simulated minutes across seven profiles. All 1,000 Active players reached the press. Their median was 3m05s. Its 10th and 90th percentiles were 2m45s and 3m33s. These are model estimates. Validate with playtests.</p><h2>Which tool should I use?</h2><p>Use the <a href="/play/">free upgrade calculator</a> for one purchase path. The separate paid plugin adds population simulations and sandbox comparisons in Studio. Start with the <a href="/guides/rebirth/">rebirth example</a> or <a href="/guides/activity/">compare casual and active progression</a>.</p><h2>What stays manual?</h2><p>Review scan matches and unsupported logic. Scanning reads accessible configuration text without running it. Test Advisor suggestions in a sandbox. Adaptive runs may reduce populations and long runs may hit limits. Check confidence. Edit game values manually in a backup. Saved projects add data to the place.</p>${buy}</article>${compare}`,
);
page(
  "/docs/",
  "Documentation and FAQ",
  "How to use the calculators, examples, local storage and support channels.",
  `<article><h1>How the planner works</h1><p>Set a baseline, then edit one value. Blue shows the new projection. The dashed line keeps the previous model. Choose Wait to find the longest individual delay. Expand the table for exact levels with rounded values.</p><p>With n upgrades owned, the next cost is first price × ratioⁿ or first price + n × step. Income is (base + n × gain) × multiplier × (1 + rebirths × bonus/100) × activity/100. Divide cost by income and sum those waits. In play, subtract available coins first and clamp the wait at zero.</p><p>One path, continuous accrual, double precision, no rounding on purchase, 2–40 levels. The tap adds one second of earnings. Rebirth bonuses add. Play progress is temporary. The Playground format is independent of Studio projects.</p><h2>Example files</h2>${names.map((n) => "<p>" + download(n) + "</p>").join("")}<h2>FAQ</h2><h3>Can I work offline?</h3><p>After the first successful cache on HTTPS or localhost, revisit in the same browser. Storage can be cleared or evicted. Export JSON to keep your inputs.</p><h3>What does a link contain?</h3><p>Both sets of inputs appear in the URL fragment. Anyone with the link can read them. Export saves just the current settings. Import accepts a matching JSON object up to 8 KiB.</p><h3>Why did a guide reset?</h3><p>Lessons reopen their example. Changes are remembered in Playground on this browser. Open a copied comparison link to restore both models.</p><h2 id="support">Support</h2><p>Report Playground problems on <a href="${repo}/issues">GitHub</a>. For Economy Lab use the creator details on the <a href="${store}">official listing</a>. Include version, seed, profile, expected and actual result and minimal steps. Omit private code and personal information. For an empty scan try a smaller configuration folder and review permissions.</p><h2 id="privacy">Privacy</h2><p>Inputs and theme use local storage. The app caches public files, uses no analytics and reads imports on device. Clear site data to remove local settings. Hosting providers process web requests. GitHub and Roblox have separate policies. Economy Lab projects in ServerStorage may be visible to place collaborators.</p><h2 id="changes">Changelog</h2><p>0.1.0 · December 2026 · First release with comparisons, six examples and a playable loop.</p></article>`,
);
file(
  "/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((p) => "<url><loc>" + host + p + "</loc></url>").join("") +
    "</urlset>",
);
file(
  "/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + host + "/sitemap.xml",
);
const key = createHash("sha256");
assets.forEach((p) => key.update(readFileSync("dist" + p)));
file(
  "/sw.js",
  `const key='ep-${key.digest("hex").slice(0, 14)}',files=${JSON.stringify([...urls, ...assets.filter((p) => !p.endsWith(".html"))])}
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ep-')&&k!==key).map(k=>caches.delete(k)))))
self.onfetch=e=>{const u=new URL(e.request.url);if(u.origin===location.origin&&files.includes(u.pathname))e.respondWith(caches.open(key).then(c=>c.match(u.pathname)).then(hit=>hit||fetch(e.request)))}`,
);
file(
  "/_headers",
  "/*\n  Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n/sw.js\n  Cache-Control: no-cache",
);

file(
  "/404.html",
  `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Page missing | Economy Playground</title>
<link rel="stylesheet" href="/style.css"><main><article>
<img src="/mark.svg" width="48" height="48" alt="">
<small>Economy Playground / 404</small><h1>Page not found</h1>
<p>That address doesn't lead to a lesson or a saved model. Check your link or start a new comparison.</p>
<div class="row"><a class="btn primary" href="/play/">Open Playground</a>
<a class="btn" href="/guides/">Browse guides</a></div></article></main></html>`,
);
