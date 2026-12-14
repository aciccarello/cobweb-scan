import { readFile } from "node:fs/promises";

export default async function () {
  const raw = await readFile(
    new URL("./combined-data.json", import.meta.url),
    "utf8",
  );
  const projects = JSON.parse(raw);

  const categorySet = new Set();
  for (const project of projects) {
    for (const category of project.categories ?? []) {
      categorySet.add(category);
    }
  }

  return [...categorySet].sort((a, b) =>
    a.localeCompare(b, "en", { sensitivity: "base" }),
  );
}
