import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const script = await readFile(new URL("../site/assets/common.js", import.meta.url), "utf8");

function catalog(search = "") {
  const controls = {};
  for (const id of ["category-filter", "org-filter", "language-filter",
    "ecosystem-filter", "project-search", "project-sort", "archived-filter",
    "project-count", "project-empty"]) {
    controls[id] = {
      value: "",
      addEventListener(event, callback) { this[event] = callback; },
    };
  }
  const cards = [
    { dataset: { name: "Beta", search: "Beta Webmention npm:@org/beta",
      categories: "library", org: "org", language: "JavaScript", ecosystems: "npm",
      archived: "true", stars: "20", activity: "2026-01-01", release: "2026-03-01" } },
    { dataset: { name: "Alpha", search: "Alpha Micropub client",
      categories: "library", org: "org", language: "JavaScript", ecosystems: "npm",
      archived: "false", stars: "10", activity: "2026-02-01", release: "2026-01-01" } },
    { dataset: { name: "Unknown", search: "Unknown Micropub", stars: "",
      archived: "", activity: "", release: "" } },
  ];
  const grid = {
    querySelectorAll() { return cards; },
    append(...ordered) { this.ordered = ordered; },
  };
  const window = {
    location: { href: `https://example.com/projects/${search}`, search },
    history: {},
    addEventListener(event, callback) { this[event] = callback; },
  };
  const navigate = (_, __, url) => {
    window.location.href = String(url);
    window.location.search = url.search;
  };
  window.history.pushState = navigate;
  window.history.replaceState = navigate;
  runInNewContext(script, {
    document: {
      getElementById(id) { return controls[id]; },
      querySelector() { return grid; },
    },
    window, URL, URLSearchParams,
  });
  return { controls, cards, grid, window };
}

test("search combines with existing filters and survives browser navigation", () => {
  const { controls, cards, window } = catalog("?category=library&org=org&language=JavaScript&ecosystem=npm&q=WEBMENTION%20%40org");
  assert.deepEqual(cards.map((card) => card.hidden), [false, true, true]);
  assert.equal(controls["project-count"].textContent, "1");
  controls["project-search"].value = "no matches";
  controls["project-search"].input();
  assert.equal(new URL(window.location.href).searchParams.get("category"), "library");
  assert.equal(controls["project-count"].textContent, "0");
  assert.equal(controls["project-empty"].hidden, false);
  window.location.search = "?q=Micropub";
  window.popstate();
  assert.equal(controls["project-search"].value, "Micropub");
  assert.deepEqual(cards.map((card) => card.hidden), [true, false, false]);
  assert.equal(controls["project-empty"].hidden, true);
});

test("archive filters exclude unknown status and sorting preserves default order", () => {
  const { controls, cards, grid } = catalog();
  const names = () => grid.ordered.map((card) => card.dataset.name);
  assert.deepEqual(names(), ["Beta", "Alpha", "Unknown"]);
  controls["archived-filter"].value = "active";
  controls["archived-filter"].change();
  assert.deepEqual(cards.map((card) => card.hidden), [true, false, true]);
  controls["archived-filter"].value = "archived";
  controls["archived-filter"].change();
  assert.deepEqual(cards.map((card) => card.hidden), [false, true, true]);
  controls["archived-filter"].value = "";
  controls["archived-filter"].change();
  controls["project-sort"].value = "activity";
  controls["project-sort"].change();
  assert.deepEqual(names(), ["Alpha", "Beta", "Unknown"]);
  controls["project-sort"].value = "release";
  controls["project-sort"].change();
  assert.deepEqual(names(), ["Beta", "Alpha", "Unknown"]);
  controls["project-sort"].value = "name";
  controls["project-sort"].change();
  assert.deepEqual(names(), ["Alpha", "Beta", "Unknown"]);
});
