import test from "node:test";
import assert from "node:assert/strict";
import { getDependencyReports } from "./dependencies.js";

const node = (name, relation) => ({
  versionKey: { system: "NPM", name, version: "1.0.0" },
  relation,
});

test("falls back to an earlier version when there is no graph yet", async (t) => {
  const version = (number, publishedAt) => ({
    versionKey: { system: "NPM", name: "app", version: number },
    publishedAt,
  });
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("/packages/app")) {
      return Response.json({
        versions: [version("1.0.0", "2026-01-01"), version("2.0.0", "2026-02-01")],
      });
    }
    if (url.includes("/2.0.0:")) return new Response("", { status: 404 });
    if (url.endsWith(":dependencies")) {
      return Response.json({ nodes: [node("app", "SELF"), node("a", "DIRECT")] });
    }
    return Response.json({ responses: [] });
  });

  const { reports } = await getDependencyReports([
    { key: "npm:app", versionKey: version("2.0.0").versionKey },
  ]);

  assert.equal(reports.get("npm:app").version, "1.0.0");
  assert.equal(reports.get("npm:app").direct, 1);
});

test("counts dependencies without SELF and reports vulnerable versions", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.includes("/missing/")) return new Response("", { status: 404 });
    if (url.includes("/broken/")) return new Response("", { status: 500 });
    if (url.endsWith(":dependencies")) {
      return Response.json({
        nodes: [node("app", "SELF"), node("a", "DIRECT"), node("b", "INDIRECT")],
      });
    }
    if (url.endsWith("versionbatch")) {
      const { requests, pageToken } = JSON.parse(options.body);
      // Two pages, to check that the second one is followed
      const page = pageToken ? requests.slice(2) : requests.slice(0, 2);
      return Response.json({
        responses: page.map((request) => ({
          request,
          version: {
            advisoryKeys:
              request.versionKey.name === "b" ? [{ id: "GHSA-1" }] : [],
          },
        })),
        nextPageToken: pageToken ? "" : "next",
      });
    }
    return Response.json({ title: "Bad thing", cvss3Score: 7.5 });
  });

  const { reports, errors } = await getDependencyReports(
    ["app", "missing", "broken"].map((name) => ({
      key: `npm:${name}`,
      versionKey: { system: "NPM", name, version: "1.0.0" },
    })),
  );

  assert.equal(errors.length, 1);
  assert.deepEqual([...reports.keys()], ["npm:app"]);
  assert.deepEqual(reports.get("npm:app"), {
    version: "1.0.0",
    direct: 1,
    indirect: 1,
    vulnerabilities: [
      {
        name: "b",
        version: "1.0.0",
        relation: "INDIRECT",
        advisories: [{ id: "GHSA-1", title: "Bad thing", cvss3Score: 7.5 }],
      },
    ],
  });
});
