import { readFile } from "node:fs/promises";

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const FIRST_ISSUE_LABEL_PATTERNS = [
  /^good[- ]first[- ]issue$/i,
  /^first[- ]timers?([- ]only)?$/i,
  /^(nice[- ])?starter([- ]issues?)?$/i,
  /^beginner([- ]friendly)?$/i,
  /^help([- ]wanted)?$/i,
  /^easy$/i,
];

function getFirstIssueLabel(project) {
  if (!project.repo) return null;
  const labels = project.github?.labels?.nodes ?? [];
  for (const pattern of FIRST_ISSUE_LABEL_PATTERNS) {
    const match = labels.find((label) => pattern.test(label.name));
    if (match) {
      const baseRepo = project.repo.replace(/\/$/, "");
      return {
        name: match.name,
        url: `${baseRepo}/issues?q=${encodeURIComponent(`is:issue is:open label:"${match.name}"`)}`,
      };
    }
  }
  return null;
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
		const findings = project.packageFindings ?? {};
    const packageEntries = Object.entries(packages).flatMap(
      ([ecosystem, names]) =>
        names.map((name) => ({
          ecosystem,
          name,
          version:
            (ecosystem === "wordpress"
              ? project.wordpress?.[name]?.version
              : findings[`${ecosystem}:${name}`]?.defaultVersion?.versionKey
                ?.version) || undefined,
          wordpress: ecosystem === "wordpress" ? project.wordpress?.[name] : undefined,
          dependencies: project.dependencies?.[`${ecosystem}:${name}`],
        })),
    );

        return {
          id: slugify(project.name),
          name: project.name,
          description: project.description || "",
          repo: project.repo || "",
          githubOrg:
            (project.repo || "").match(
              /^https:\/\/github\.com\/([^/]+)\/[^/]+/,
            )?.[1] || "",
          url: project.url || "",
          categories: project.categories ?? [],
          packages,
          packageEntries,
          packageEcosystems: Object.keys(packages),
          stars: project.github?.stargazerCount,
          watchers: project.github?.watchers?.totalCount,
          issues: project.github?.issues?.totalCount,
          pullRequests: project.github?.pullRequests?.totalCount,
          isArchived: project.github?.isArchived,
          startDate: project.github?.createdAt,
          updatedDate: project.github?.pushedAt,
          primaryLanguage: project.github?.primaryLanguage?.name || "",
          languages:
            project.github?.languages?.nodes?.map((lang) => lang.name) ?? [],
          license: project.github?.licenseInfo,
          firstIssueLabel: getFirstIssueLabel(project),
          github: project.github || null,
          scorecard: project.scorecard,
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

/**
 * Maps a package system to a normalized form
 * @param {string} system
 * @returns {string}
 */
function mapPackageSystem(system) {
  switch (system.toLowerCase()) {
    case "rubygems":
      return "ruby";
    case "pypi":
      return "python";
    default:
      return system.toLowerCase();
  }
}
