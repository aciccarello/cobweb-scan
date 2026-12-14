import { readFile } from "node:fs/promises";

export default async function () {
  const raw = await readFile(
    new URL("./combined-data.json", import.meta.url),
    "utf8",
  );
  const projects = JSON.parse(raw);

  const counts = new Map();
  for (const project of projects) {
    const primaryLanguage = project.github?.languages?.nodes?.[0]?.name;
    if (primaryLanguage) {
      counts.set(primaryLanguage, (counts.get(primaryLanguage) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([language, count]) => ({ language, count }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.language.localeCompare(b.language, "en", { sensitivity: "base" }),
    );
}
