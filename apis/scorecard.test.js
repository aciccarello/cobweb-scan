import test from "node:test";
import assert from "node:assert/strict";
import { getScorecard } from "./scorecard.js";
import nunjucks from "nunjucks";

const result = {
  repo: { name: "github.com/ossf/scorecard", commit: "abc123" },
  date: "2026-12-30T01:46:40Z",
  score: 0,
  checks: [],
};
const templates = new nunjucks.Environment(
  new nunjucks.FileSystemLoader(new URL("../site/_includes/", import.meta.url).pathname),
  { autoescape: true },
);

test("published results enable a badge even with a zero score and no GitHub data", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "https://api.scorecard.dev/projects/github.com/ossf/scorecard");
    return Response.json(result);
  });
  const scorecard = await getScorecard("ossf", "scorecard");
  assert.deepEqual(scorecard, result);
  const html = templates.render("scorecard.njk", { project: { scorecard } });
  assert.match(html, /src="https:\/\/api.scorecard.dev\/projects\/github.com\/ossf\/scorecard\/badge"/);
  assert.match(html, /alt="OpenSSF Scorecard: 0 out of 10"/);
  assert.doesNotMatch(html, /No OpenSSF Scorecard badge/);
});

test("a missing result hides the badge and links to setup instructions", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("", { status: 404 }));
  const scorecard = await getScorecard("org", "unscanned");
  assert.equal(scorecard, null);
  const html = templates.render("scorecard.njk", { project: { scorecard } });
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /No OpenSSF Scorecard badge available/);
  assert.match(html, /https:\/\/github.com\/ossf\/scorecard-action#installation/);
  const olderData = templates.render("scorecard.njk", { project: {} });
  assert.doesNotMatch(olderData, /<img/);
  assert.match(olderData, /publish results/);
});

test("HTTP failures and malformed results are errors, not missing badges", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    new Response("", { status: 503 }));
  await assert.rejects(getScorecard("org", "repo"), /org\/repo.*503/);
  fetch.mock.mockImplementation(async () => Response.json({ error: "bad result" }));
  await assert.rejects(getScorecard("org", "repo"), /invalid result/);
  fetch.mock.mockImplementation(async () => Response.json({ ...result, score: -1 }));
  await assert.rejects(getScorecard("org", "repo"), /invalid result/);
});
