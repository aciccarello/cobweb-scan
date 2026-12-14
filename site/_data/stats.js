import { readFile } from "node:fs/promises";

export default async function () {
  const raw = await readFile(
    new URL("./combined-data.json", import.meta.url),
    "utf8",
  );
  const projects = JSON.parse(raw);

  const orgs = new Set();
  const ecosystems = new Set();
  const languages = new Set();
  let packages = 0;
  let totalStars = 0;

  for (const project of projects) {
    const match = (project.repo || "").match(
      /^https:\/\/github\.com\/([^/]+)\/[^/]+/,
    );
    if (match) orgs.add(match[1]);

    for (const [ecosystem, names] of Object.entries(project.packages ?? {})) {
      ecosystems.add(ecosystem);
      packages += names.length;
    }

    const primaryLanguage = project.github?.languages?.nodes?.[0]?.name;
    if (primaryLanguage) languages.add(primaryLanguage);

    totalStars += project.github?.stargazerCount ?? 0;
  }

  return {
    projects: projects.length,
    orgs: orgs.size,
    packages,
    ecosystems: ecosystems.size,
    languages: languages.size,
    totalStars,
    totalStarsFormatted: totalStars.toLocaleString("en-US"),
  };
}
