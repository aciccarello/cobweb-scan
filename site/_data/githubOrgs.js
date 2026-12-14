import { readFile } from "node:fs/promises";

export default async function () {
  const raw = await readFile(
    new URL("./combined-data.json", import.meta.url),
    "utf8",
  );
  const projects = JSON.parse(raw);

  const counts = new Map();
  for (const project of projects) {
    const match = (project.repo || "").match(
      /^https:\/\/github\.com\/([^/]+)\/[^/]+/,
    );
    if (match) {
      const org = match[1];
      counts.set(org, (counts.get(org) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([org, count]) => ({ org, count }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.org.localeCompare(b.org, "en", { sensitivity: "base" }),
    );
}
