import { readFile } from "node:fs/promises";

export default async function () {
  const raw = await readFile(
    new URL("./combined-data.json", import.meta.url),
    "utf8",
  );
  const projects = JSON.parse(raw);

  const counts = new Map();
  for (const project of projects) {
    for (const ecosystem of Object.keys(project.packages ?? {})) {
      counts.set(ecosystem, (counts.get(ecosystem) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([ecosystem, count]) => ({ ecosystem, count }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.ecosystem.localeCompare(b.ecosystem, "en", { sensitivity: "base" }),
    );
}
