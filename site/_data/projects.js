import { readFile } from "node:fs/promises";

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default async function () {
  const raw = await readFile(
    new URL("./combined-data.json", import.meta.url),
    "utf8",
  );
  const projects = JSON.parse(raw);

  return (
    projects
      .map((project) => {
        const packages = project.packages ?? {};
        const packageEntries = Object.entries(packages).map(
          ([ecosystem, names]) => ({
            ecosystem,
            names,
          }),
        );

        return {
          id: slugify(project.name),
          name: project.name,
          description: project.description || "",
          repo: project.repo || "",
          url: project.url || "",
          categories: project.categories ?? [],
          packages,
          packageEntries,
          stars: project.github?.stargazerCount,
          watchers: project.github?.watchers?.totalCount,
          issues: project.github?.issues?.totalCount,
          pullRequests: project.github?.pullRequests?.totalCount,
          isArchived: project.github?.isArchived,
          languages:
            project.github?.languages?.nodes?.map((lang) => lang.name) ?? [],
          license: project.github?.licenseInfo,
          github: project.github || null,
        };
      })
      // Sort by github stars, then name
      .sort((a, b) => {
        const aStars = a.github?.stargazerCount ?? 0;
        const bStars = b.github?.stargazerCount ?? 0;
        if (bStars - aStars !== 0) {
          return bStars - aStars;
        }
        return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
      })
  );
}
