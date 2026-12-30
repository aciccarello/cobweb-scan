import { writeFile } from "node:fs/promises";
import { getRepos } from "./apis/github.js";
import { getPackageFindings } from "./apis/deps-dev.js";
import { getDependencyReports } from "./apis/dependencies.js";
import { getPluginInformation } from "./apis/wordpress.js";
import { getScorecard } from "./apis/scorecard.js";
import { loadCatalog } from "./scripts/load-catalog.js";

/** @import { Project } from "./scripts/load-catalog.js" */

const projects = (await loadCatalog()).flatMap((entry) => entry.projects);

console.log(
  "Checking the following projects",
  projects.map(({ repo }) => repo).join("\n"),
);
const githubUrlRegex = /^https:\/\/github.com\/(.*)\/(.*)$/;
const gitHubProjects = projects
  .map(({ repo }) => {
    const match = repo.match(githubUrlRegex);
    if (!match) return null;
    const [, owner, name] = match;
    return {
      url: repo,
      owner,
      name,
    };
  })
  .filter((project) => project !== null);

// Get GitHub repository information using GraphQL API
console.log(
  "Fetching GitHub repo information for",
  gitHubProjects.length,
  "projects",
);
const githubReposRequest = getRepos(gitHubProjects);
const scorecardRequest = Promise.allSettled(
  gitHubProjects.map(({ owner, name }) => getScorecard(owner, name)),
);

const packagesRequestBody = projects.flatMap(({ packages = {} }) => [
  ...(packages.npm || []).map((name) => ({
    packageKey: { system: "NPM", name },
  })),
  ...(packages.python || []).map((name) => ({
    packageKey: { system: "PYPI", name },
  })),
  ...(packages.ruby || []).map((name) => ({
    packageKey: { system: "RUBYGEMS", name },
  })),
  ...(packages.go || []).map((name) => ({
    packageKey: { system: "GO", name },
  })),
]);
const packageFindingsRequest = getPackageFindings(packagesRequestBody);
const wordpressSlugs = [...new Set(
  projects.flatMap(({ packages }) => packages?.wordpress ?? []),
)];
const wordpressRequest = Promise.allSettled(
  wordpressSlugs.map((slug) => getPluginInformation(slug)),
);

// Combine data
const [githubReposResponse, packageFindingsResponse] = await Promise.allSettled(
  [githubReposRequest, packageFindingsRequest],
);

// Uses project objects so different maps are using the same refs
const projectsByRepo = new Map(
  projects
    .filter((project) => project.repo)
    .map((project) => [project.repo, project]),
);
/**
 *
 * @param {string} prefix Prefix to add to the package name
 * @param {string[]} keys package names
 * @param {Project} value
 * @returns
 */
const addPrefixToPackages = (prefix, keys = [], value) =>
  keys.map((key) => [`${prefix}:${key}`, value]);
const projectsByPackage = new Map(
  projects.flatMap((project) => {
    const packages =
      project.packages ?? /** @type {typeof project.packages} */ ({});

    return [
      ...addPrefixToPackages("crates", packages.crates, project),
      ...addPrefixToPackages("go", packages.go, project),
      ...addPrefixToPackages("npm", packages.npm, project),
      ...addPrefixToPackages("php", packages.php, project),
      ...addPrefixToPackages("python", packages.python, project),
      ...addPrefixToPackages("ruby", packages.ruby, project),
      ...addPrefixToPackages("rust", packages.rust, project),
      ...addPrefixToPackages("wordpress", packages.wordpress, project),
    ];
  }),
);

// Failures are thrown after writing so partial data can still be rendered
/** @type {Error[]} */
const errors = [];

const scorecardResponses = await scorecardRequest;
scorecardResponses.forEach((response, index) => {
  const { url } = gitHubProjects[index];
  if (response.status === "rejected") {
    console.error(`Failed to fetch Scorecard for ${url}`, response.reason);
    errors.push(new Error(`Scorecard report failed for ${url}`, {
      cause: response.reason,
    }));
    return;
  }
  const project = projectsByRepo.get(url);
  if (project) project.scorecard = response.value;
});

const wordpressResponses = await wordpressRequest;
wordpressResponses.forEach((response, index) => {
  const slug = wordpressSlugs[index];
  if (response.status === "rejected") {
    console.error(`Failed to fetch WordPress plugin ${slug}`, response.reason);
    errors.push(new Error(`WordPress plugin ${slug} report failed`, {
      cause: response.reason,
    }));
    return;
  }
  for (const project of projects) {
    if (project.packages?.wordpress?.includes(slug)) {
      project.wordpress ??= {};
      project.wordpress[slug] = response.value;
    }
  }
});

/** @type {ReturnType<typeof getRepos> | undefined} */
let githubReposData = undefined;
if (githubReposResponse.status === "fulfilled") {
  githubReposData = githubReposResponse.value;
} else {
  console.error(
    "Failed to fetch GitHub repository information",
    githubReposResponse.reason?.message ??
      githubReposResponse.reason?.response?.errors ??
      githubReposResponse.reason,
  );
  await writeFile(
    "/tmp/github-error.json",
    jsonFormat(githubReposResponse.reason),
  );
  console.log("Wrote GitHub error to /tmp/github-error.json");
  if (githubReposResponse.reason?.request?.query) {
    await writeFile(
      "/tmp/github-error-query.txt",
      githubReposResponse.reason.request.query,
    );
    console.log("Wrote GitHub error query to /tmp/github-error-query.txt");
  }
  githubReposData = githubReposResponse.reason?.data;
  if (!githubReposData || Object.keys(githubReposData).length === 0) {
    errors.push(
      new Error(
        "GitHub repository report failed and returned no usable data",
        { cause: githubReposResponse.reason },
      ),
    );
  }
}
// GraphQL response can still return data even with an error
if (githubReposData) {
  Object.values(githubReposData).forEach((repoGhData) => {
    const currentProject = projectsByRepo.get(repoGhData?.url);
    if (repoGhData?.url && currentProject) {
      currentProject.github = repoGhData;
    }
  });
}

/** @type {ReturnType<typeof getPackageFindings>} */
let packageFindingsData = undefined;
if (packageFindingsResponse.status === "fulfilled") {
  packageFindingsData = await packageFindingsResponse.value;
  if (!Array.isArray(packageFindingsData?.responses)) {
    errors.push(
      new Error("deps.dev package report returned an invalid response"),
    );
  }
  packageFindingsData?.responses?.forEach((response) => {
    const packageKey = `${mapPackageSystem(response.request.packageKey.system)}:${response.request.packageKey.name}`;
    const currentProject = projectsByPackage.get(packageKey);
    if (currentProject) {
      if (!currentProject.packageFindings) {
        currentProject.packageFindings = {};
      }
      currentProject.packageFindings[packageKey] = response.findings;
    } else {
      console.warn(
        `No project found for package key: ${packageKey} of request:`,
        response?.request,
      );
    }
  });
} else {
  console.error(
    "Failed to fetch package findings",
    packageFindingsResponse.reason,
  );
  await writeFile(
    "/tmp/package-findings-error.json",
    jsonFormat(packageFindingsResponse.reason),
  );
  console.log(
    "Wrote package findings error to /tmp/package-findings-error.json",
  );
  errors.push(
    new Error(
      `deps.dev package report failed: ${packageFindingsResponse.reason?.message ?? packageFindingsResponse.reason}`,
    ),
  );
}

// Dependency counts and vulnerabilities for each package's default version
try {
  const { reports, errors: reportErrors } = await getDependencyReports(
    (packageFindingsData?.responses ?? []).flatMap(({ request, findings }) => {
      const versionKey = findings?.defaultVersion?.versionKey;
      if (!versionKey) return [];
      const { system, name } = request.packageKey;
      return [{ key: `${mapPackageSystem(system)}:${name}`, versionKey }];
    }),
  );
  errors.push(...reportErrors);
  reports.forEach((report, packageKey) => {
    const currentProject = projectsByPackage.get(packageKey);
    if (currentProject) {
      currentProject.dependencies ??= {};
      currentProject.dependencies[packageKey] = report;
    }
  });
} catch (error) {
  console.error("Failed to fetch dependency reports", error);
  errors.push(error);
}

await writeFile("./site/_data/github-repos.json", jsonFormat(githubReposData));
await writeFile(
  "./site/_data/package-findings.json",
  jsonFormat(packageFindingsData),
);
await writeFile("./site/_data/combined-data.json", jsonFormat(projects));

if (errors.length) {
  throw new AggregateError(errors, "Some reports failed to download");
}

/**
 *
 * @param {unknown} data
 * @returns {string} Formatted JSON string with indentation
 */
function jsonFormat(data) {
  return JSON.stringify(data, null, 2) || "{}";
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
