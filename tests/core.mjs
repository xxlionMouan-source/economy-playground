import { test } from "node:test";
import assert from "node:assert/strict";
import { base, project, cost, rate, valid, examples } from "../dist/model.js";
import {
  readFileSync as read,
  existsSync,
  readdirSync,
  statSync,
} from "node:fs";
test("opening purchases", () => {
  const [a, b] = project(base);
  assert.equal(a.wait, 10);
  assert.equal(b.wait, 9);
  assert.equal(b.total, 19);
});
test("linear prices", () =>
  assert.equal(project(examples["Paper mill"])[2].total, 21.25));
test("exponential prices", () =>
  assert.ok(Math.abs(cost(examples["Deep orbit"], 2) - 144.4) < 1e-10));
test("activity and bonuses", () => {
  assert.equal(rate({ ...base, activity: 40 }, 0), 1.6);
  assert.equal(rate({ ...base, rebirth: 2 }, 0), 8);
});
test("scaling", () =>
  project(base).forEach((p, i) =>
    assert.equal(p.total, 2 * project({ ...base, multiplier: 2 })[i].total),
  ));
test("invalid documents", () => {
  for (const x of [
    null,
    [],
    {},
    ...["income", "factor", "rebirth", "levels", "activity"].map((k) => ({
      ...base,
      [k]: -1,
    })),
    { ...base, levels: 2.1 },
    { ...base, gain: Infinity },
    { ...base, extra: 0 },
    { ...base, linear: "true" },
  ])
    assert.equal(valid(x), false);
});
test("all downloads", () =>
  Object.values(examples).forEach((c, i) => {
    assert.deepEqual(JSON.parse(read("dist/examples/" + i + ".json")), c);
    assert.ok(valid(c));
    assert.ok(project(c).every((r) => Number.isFinite(r.total)));
  }));
test("film figures", () => {
  assert.equal(project(base).at(-1).total.toFixed(2), "219.55");
  assert.equal(
    project(examples["Deep orbit"]).at(-1).total.toFixed(2),
    "4238.97",
  );
  assert.equal(
    project({ ...base, factor: 1.2 })
      .at(-1)
      .total.toFixed(2),
    "101.29",
  );
});
test("static routes, sizes and relative links", () => {
  const files = readdirSync("dist", { recursive: true }).filter((f) =>
    statSync("dist/" + f).isFile(),
  );
  assert.ok(files.length < 1000);
  assert.equal(files.filter((x) => x.endsWith("index.html")).length, 11);
  assert.match(read("dist/404.html", "utf8"), /noindex/);
  assert.doesNotMatch(read("dist/sitemap.xml", "utf8"), /404/);
  for (const f of files) {
    assert.ok(statSync("dist/" + f).size < 25 * 1024 * 1024);
    assert.match(f, /\.(html|js|css|svg|png|json|txt|xml)$|^_headers$/);
    if (f.endsWith(".html"))
      for (const [, path] of read("dist/" + f, "utf8").matchAll(
        /(?:href|src)="(\/[^"#]*)/g,
      ))
        assert.ok(
          existsSync("dist" + path + (path.endsWith("/") ? "index.html" : "")),
          path,
        );
  }
});


test("search and site ownership", () => {
  const lab = read("dist/lab/index.html", "utf8");
  assert.match(lab, /<title>Economy Lab .*Roblox Studio economy simulator plugin<\/title>/);
  assert.match(lab, /7,000 simulated players/);
  assert.match(lab, /href="https:\/\/create.roblox.com\/store\/asset\/82652118695020\//);
  assert.doesNotMatch(lab, /noindex/);
  if (!process.env.SITE_ORIGIN || process.env.SITE_ORIGIN === "https://economy-playground.pages.dev") {
    const proof = "google37b05ddb6eac138b.html";
    assert.equal(read("dist/" + proof, "utf8").trim(), "google-site-verification: " + proof);
    assert.ok(!read("dist/sitemap.xml", "utf8").includes(proof));
  }
});
