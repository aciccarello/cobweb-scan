import test from "node:test";
import assert from "node:assert/strict";
import { getPluginInformation } from "./wordpress.js";

test("requests a plugin slug and retains version and maintenance metadata", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url.origin + url.pathname, "https://api.wordpress.org/plugins/info/1.2/");
    assert.equal(url.searchParams.get("action"), "plugin_information");
    assert.equal(url.searchParams.get("slug"), "indieweb");
    return Response.json({
      slug: "indieweb", version: "5.4.0", active_installs: 600,
      rating: 100, num_ratings: 6, support_threads: 0,
      support_threads_resolved: 0, requires: "6.2", tested: "7.2",
      requires_php: "7.4", last_updated: "2026-12-23 7:01pm GMT",
      sections: { description: "<p>Not stored</p>" },
    });
  });
  const plugin = await getPluginInformation("indieweb");
  assert.equal(plugin.slug, "indieweb");
  assert.equal(plugin.version, "5.4.0");
  assert.equal(plugin.active_installs, 600);
  assert.equal(plugin.support_threads, 0);
  assert.equal(plugin.requires_php, "7.4");
  assert.equal(plugin.last_updated, "2026-12-23 7:01pm GMT");
  assert.equal(plugin.sections, undefined);
});

test("reports HTTP errors with the requested slug", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response("Unavailable", { status: 503 }));
  await assert.rejects(getPluginInformation("indieweb"), /indieweb.*503/);
});

test("rejects API errors and invalid success responses", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ error: "Plugin not found." }));
  await assert.rejects(getPluginInformation("missing"), /missing: Plugin not found/);
  fetch.mock.mockImplementation(async () => Response.json({
    slug: "other-plugin", version: "1.0.0",
  }));
  await assert.rejects(getPluginInformation("indieweb"), /invalid plugin information/);
  fetch.mock.mockImplementation(async () => Response.json({
    slug: "indieweb", version: "",
  }));
  await assert.rejects(getPluginInformation("indieweb"), /invalid plugin information/);
  fetch.mock.mockImplementation(async () => Response.json(null));
  await assert.rejects(getPluginInformation("indieweb"), /invalid plugin information/);
});
