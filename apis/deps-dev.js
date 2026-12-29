/*
requests[]: object[]

    The batch list of packages/versions to return findings for. Up to 5000 requests are allowed in a single batch.
requests[].packageKey: object
requests[].packageKey.system: string

    The package management system containing the package.

    Can be one of GO, RUBYGEMS, NPM, CARGO, MAVEN, PYPI, NUGET.
requests[].packageKey.name: string

    The name of the package.
requests[].versionKey: object
requests[].versionKey.system: string

    The package management system containing the package.

    Can be one of GO, RUBYGEMS, NPM, CARGO, MAVEN, PYPI, NUGET.
requests[].versionKey.name: string

    The name of the package.
requests[].versionKey.version: string

    The version of the package.
pageToken: string

    If set, request the next page of the result set. It must be set to the page token provided by the previous findings batch response. All other request fields must be the same as in the initial request.
*/
/**
 * @typedef FindingRequest
 * @property {object} packageKey
 * @property {'GO' | 'RUBYGEMS' | 'NPM' | 'CARGO' | 'MAVEN' | 'PYPI' | 'NUGET'} packageKey.system - The package management system containing the package.
 * @property {string} packageKey.name - The name of the package.
 * @property {object} versionKey
 * @property {'GO' | 'RUBYGEMS' | 'NPM' | 'CARGO' | 'MAVEN' | 'PYPI' | 'NUGET'} versionKey.system - The package management system containing the package.
 * @property {string} versionKey.name - The name of the package.
 * @property {string} versionKey.version - The version of the package.
 *
 *    If set, request the next page of the result set. It must be set to the page token provided by the previous findings batch response. All other request fields must be the same as in the initial request.
 */
/**
 * Get the latest version and any security advisories for a package
 * Up to 5000 requests are allowed in a single batch.
 * @param {FindingRequest[]} packages The batch list of packages/versions to return findings for.
 * @returns {typeof exampleFindingResponse[]}
 */
export async function getPackageFindings(packages) {
  if (packages.length > 5000) {
    throw new Error(
      "Cannot request more than 5000 packages in a single batch.",
    );
  }

  const request = fetch("https://api.deps.dev/v3alpha/findingsbatch", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ requests: packages }),
  });

  return request.then(async (res) => {
    if (!res.ok) {
      const body = await res.text();
      throw new Error(
        `deps.dev findings request failed (${res.status} ${res.statusText}): ${body}`,
      );
    }
    return res.json();
  });
}

const exampleFindingResponse = {
  packageKey: { system: "NPM", name: "micropub-helper" },
  recommendedVersions: [
    {
      versionKey: { system: "NPM", name: "micropub-helper", version: "2.1.1" },
      isDefault: true,
      findings: [],
      cooldownEnd: "2026-09-08T09:56:20Z",
    },
  ],
  defaultVersion: {
    versionKey: { system: "NPM", name: "micropub-helper", version: "2.1.1" },
    isDefault: true,
    findings: [],
    cooldownEnd: "2026-09-08T09:56:20Z",
  },
  packageFindings: [],
};

/**
 *
 * GET /v3alpha/systems/{versionKey.system}/packages/{versionKey.name}/versions/{versionKey.version}:dependencies
 * @param {'GO' | 'RUBYGEMS' | 'NPM' | 'CARGO' | 'MAVEN' | 'PYPI' | 'NUGET'} packageKey.system - The package management system containing the package.
 * @param {string} name - The name of the package.
 * @param {string} version - The version of the package.
 * @returns {typeof exampleDependencyResponse}
 */
function getDependencies(packageKey) {
  const request = fetch(
    `https://api.deps.dev/v3alpha/systems/${packageKey.system}/packages/${packageKey.name}/versions/${packageKey.version}:dependencies`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ packageKey }),
    },
  );

  return request.then((res) => res.json());
}

const exampleDependencyResponse = {
  nodes: [
    {
      versionKey: {
        system: "NPM",
        name: "micropub-helper",
        version: "2.1.1",
      },
      bundled: false,
      relation: "SELF",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "async-function",
        version: "1.0.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "async-generator-function",
        version: "1.0.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "call-bind-apply-helpers",
        version: "1.0.2",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "call-bound",
        version: "1.0.4",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "dom-serializer",
        version: "2.0.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "domelementtype",
        version: "2.3.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "domhandler",
        version: "5.0.3",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "domutils",
        version: "3.2.2",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "dunder-proto",
        version: "1.0.1",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "entities",
        version: "4.5.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "es-define-property",
        version: "1.0.1",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "es-errors",
        version: "1.3.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "es-object-atoms",
        version: "1.1.2",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "function-bind",
        version: "1.1.2",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "generator-function",
        version: "2.0.1",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "get-intrinsic",
        version: "1.3.1",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "get-proto",
        version: "1.0.1",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "gopd",
        version: "1.2.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "has-symbols",
        version: "1.1.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "hasown",
        version: "2.0.4",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "htmlparser2",
        version: "9.1.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "math-intrinsics",
        version: "1.1.0",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "object-inspect",
        version: "1.13.4",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "qs",
        version: "6.17.1",
      },
      bundled: false,
      relation: "DIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "rel-parser",
        version: "2.0.0",
      },
      bundled: false,
      relation: "DIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "side-channel",
        version: "1.1.1",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "side-channel-list",
        version: "1.0.1",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "side-channel-map",
        version: "1.0.1",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
    {
      versionKey: {
        system: "NPM",
        name: "side-channel-weakmap",
        version: "1.0.2",
      },
      bundled: false,
      relation: "INDIRECT",
      errors: [],
    },
  ],
  edges: [
    {
      fromNode: 0,
      toNode: 24,
      requirement: "^6.14.1",
    },
    {
      fromNode: 0,
      toNode: 25,
      requirement: "^2.0.0",
    },
    {
      fromNode: 3,
      toNode: 12,
      requirement: "^1.3.0",
    },
    {
      fromNode: 3,
      toNode: 14,
      requirement: "^1.1.2",
    },
    {
      fromNode: 4,
      toNode: 3,
      requirement: "^1.0.2",
    },
    {
      fromNode: 4,
      toNode: 16,
      requirement: "^1.3.0",
    },
    {
      fromNode: 5,
      toNode: 6,
      requirement: "^2.3.0",
    },
    {
      fromNode: 5,
      toNode: 7,
      requirement: "^5.0.2",
    },
    {
      fromNode: 5,
      toNode: 10,
      requirement: "^4.2.0",
    },
    {
      fromNode: 7,
      toNode: 6,
      requirement: "^2.3.0",
    },
    {
      fromNode: 8,
      toNode: 5,
      requirement: "^2.0.0",
    },
    {
      fromNode: 8,
      toNode: 6,
      requirement: "^2.3.0",
    },
    {
      fromNode: 8,
      toNode: 7,
      requirement: "^5.0.3",
    },
    {
      fromNode: 9,
      toNode: 3,
      requirement: "^1.0.1",
    },
    {
      fromNode: 9,
      toNode: 12,
      requirement: "^1.3.0",
    },
    {
      fromNode: 9,
      toNode: 18,
      requirement: "^1.2.0",
    },
    {
      fromNode: 13,
      toNode: 12,
      requirement: "^1.3.0",
    },
    {
      fromNode: 16,
      toNode: 1,
      requirement: "^1.0.0",
    },
    {
      fromNode: 16,
      toNode: 2,
      requirement: "^1.0.0",
    },
    {
      fromNode: 16,
      toNode: 3,
      requirement: "^1.0.2",
    },
    {
      fromNode: 16,
      toNode: 11,
      requirement: "^1.0.1",
    },
    {
      fromNode: 16,
      toNode: 12,
      requirement: "^1.3.0",
    },
    {
      fromNode: 16,
      toNode: 13,
      requirement: "^1.1.1",
    },
    {
      fromNode: 16,
      toNode: 14,
      requirement: "^1.1.2",
    },
    {
      fromNode: 16,
      toNode: 15,
      requirement: "^2.0.0",
    },
    {
      fromNode: 16,
      toNode: 17,
      requirement: "^1.0.1",
    },
    {
      fromNode: 16,
      toNode: 18,
      requirement: "^1.2.0",
    },
    {
      fromNode: 16,
      toNode: 19,
      requirement: "^1.1.0",
    },
    {
      fromNode: 16,
      toNode: 20,
      requirement: "^2.0.2",
    },
    {
      fromNode: 16,
      toNode: 22,
      requirement: "^1.1.0",
    },
    {
      fromNode: 17,
      toNode: 9,
      requirement: "^1.0.1",
    },
    {
      fromNode: 17,
      toNode: 13,
      requirement: "^1.0.0",
    },
    {
      fromNode: 20,
      toNode: 14,
      requirement: "^1.1.2",
    },
    {
      fromNode: 21,
      toNode: 6,
      requirement: "^2.3.0",
    },
    {
      fromNode: 21,
      toNode: 7,
      requirement: "^5.0.3",
    },
    {
      fromNode: 21,
      toNode: 8,
      requirement: "^3.1.0",
    },
    {
      fromNode: 21,
      toNode: 10,
      requirement: "^4.5.0",
    },
    {
      fromNode: 24,
      toNode: 11,
      requirement: "^1.0.1",
    },
    {
      fromNode: 24,
      toNode: 26,
      requirement: "^1.1.1",
    },
    {
      fromNode: 25,
      toNode: 21,
      requirement: "^9.0.0",
    },
    {
      fromNode: 26,
      toNode: 12,
      requirement: "^1.3.0",
    },
    {
      fromNode: 26,
      toNode: 23,
      requirement: "^1.13.4",
    },
    {
      fromNode: 26,
      toNode: 27,
      requirement: "^1.0.1",
    },
    {
      fromNode: 26,
      toNode: 28,
      requirement: "^1.0.1",
    },
    {
      fromNode: 26,
      toNode: 29,
      requirement: "^1.0.2",
    },
    {
      fromNode: 27,
      toNode: 12,
      requirement: "^1.3.0",
    },
    {
      fromNode: 27,
      toNode: 23,
      requirement: "^1.13.4",
    },
    {
      fromNode: 28,
      toNode: 4,
      requirement: "^1.0.2",
    },
    {
      fromNode: 28,
      toNode: 12,
      requirement: "^1.3.0",
    },
    {
      fromNode: 28,
      toNode: 16,
      requirement: "^1.2.5",
    },
    {
      fromNode: 28,
      toNode: 23,
      requirement: "^1.13.3",
    },
    {
      fromNode: 29,
      toNode: 4,
      requirement: "^1.0.2",
    },
    {
      fromNode: 29,
      toNode: 12,
      requirement: "^1.3.0",
    },
    {
      fromNode: 29,
      toNode: 16,
      requirement: "^1.2.5",
    },
    {
      fromNode: 29,
      toNode: 23,
      requirement: "^1.13.3",
    },
    {
      fromNode: 29,
      toNode: 28,
      requirement: "^1.0.1",
    },
  ],
  error: "",
};

/**
 * Get project information based on the GitHub repository URL
 * Mainly useful if they have scorecard results
 * @param {typeof exampleProjectFindingRequest.requests[0].projectKey} projectKeys - Array of project keys
 * @returns {Object} Example project finding response
 */
export function getProjectsFindingsBatch(projectKeys) {
  return fetch("https://api.deps.dev/v3alpha/projectbatch", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      requests: projectKeys.map((projectKey) => ({ projectKey })),
    }),
  }).then((res) => res.json());
}

const exampleProjectFindingRequest = {
  requests: [
    { projectKey: { id: "github.com/facebook/react" } },
    { projectKey: { id: "github.com/angular/angular" } },
  ],
};
const exampleProjectFindingResponse = {
  projectKey: {
    id: "github.com/facebook/react",
  },
  openIssuesCount: 1601,
  starsCount: 253008,
  forksCount: 51858,
  license: "MIT",
  description: "The library for web and native user interfaces.",
  homepage: "https://react.dev",
  scorecard: {
    date: "2026-08-24T00:00:00Z",
    repository: {
      name: "github.com/facebook/react",
      commit: "f789f203e8b1e639330e51c828809f03619ac177",
    },
    scorecard: {
      version: "v5.5.1-0.20260815060127-d1fab88f5463",
      commit: "d1fab88f54636ff366076edfc5c239f97b3c8e66",
    },
    checks: [
      {
        name: "Maintained",
        documentation: {
          shortDescription:
            'Determines if the project is "actively maintained".',
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#maintained",
        },
        score: 10,
        reason:
          "30 commit(s) and 3 issue activity found in the last 90 days -- score normalized to 10",
        details: [],
      },
      {
        name: "Code-Review",
        documentation: {
          shortDescription:
            "Determines if the project requires human code review before pull requests (aka merge requests) are merged.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#code-review",
        },
        score: 10,
        reason: "all changesets reviewed",
        details: [],
      },
      {
        name: "CII-Best-Practices",
        documentation: {
          shortDescription:
            "Determines if the project has an OpenSSF (formerly CII) Best Practices Badge.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#cii-best-practices",
        },
        score: 2,
        reason: "badge detected: InProgress",
        details: [],
      },
      {
        name: "Security-Policy",
        documentation: {
          shortDescription:
            "Determines if the project has published a security policy.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#security-policy",
        },
        score: 10,
        reason: "security policy file detected",
        details: [
          "Info: security policy file detected: SECURITY.md:1",
          "Info: Found linked content: SECURITY.md:1",
          "Info: Found disclosure, vulnerability, and/or timelines in security policy: SECURITY.md:1",
          "Info: Found text in security policy: SECURITY.md:1",
        ],
      },
      {
        name: "Packaging",
        documentation: {
          shortDescription:
            "Determines if the project is published as a package that others can easily download, install, easily update, and uninstall.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#packaging",
        },
        score: -1,
        reason: "packaging workflow not detected",
        details: ["Warn: no GitHub/GitLab publishing workflow detected."],
      },
      {
        name: "License",
        documentation: {
          shortDescription: "Determines if the project has defined a license.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#license",
        },
        score: 10,
        reason: "license file detected",
        details: [
          "Info: project has a license file: LICENSE:0",
          "Info: FSF or OSI recognized license: MIT License: LICENSE:0",
        ],
      },
      {
        name: "Dangerous-Workflow",
        documentation: {
          shortDescription:
            "Determines if the project's GitHub Action workflows avoid dangerous patterns.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#dangerous-workflow",
        },
        score: 10,
        reason: "no dangerous workflow patterns detected",
        details: [],
      },
      {
        name: "Branch-Protection",
        documentation: {
          shortDescription:
            "Determines if the default and release branches are protected with GitHub's branch protection settings.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#branch-protection",
        },
        score: 5,
        reason:
          "branch protection is not maximal on development and all release branches",
        details: [
          "Info: 'allow deletion' disabled on branch 'main'",
          "Info: 'force pushes' disabled on branch 'main'",
          "Info: 'branch protection settings apply to administrators' is required to merge on branch 'main'",
          "Warn: 'stale review dismissal' is disabled on branch 'main'",
          "Warn: required approving review count is 1 on branch 'main'",
          "Warn: codeowners review is not required on branch 'main'",
          "Warn: 'last push approval' is disabled on branch 'main'",
          "Warn: no status checks found to merge onto branch 'main'",
          "Info: PRs are required in order to make changes on branch 'main'",
        ],
      },
      {
        name: "Signed-Releases",
        documentation: {
          shortDescription:
            "Determines if the project cryptographically signs release artifacts.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#signed-releases",
        },
        score: -1,
        reason: "no releases found",
        details: [],
      },
      {
        name: "Token-Permissions",
        documentation: {
          shortDescription:
            "Determines if the project's workflows follow the principle of least privilege.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#token-permissions",
        },
        score: 10,
        reason: "GitHub workflow tokens follow principle of least privilege",
        details: [
          "Info: jobLevel 'contents' permission set to 'read': .github/workflows/compiler_discord_notify.yml:31",
          "Info: found token with 'none' permissions: .github/workflows/shared_lint.yml:1",
        ],
      },
      {
        name: "Binary-Artifacts",
        documentation: {
          shortDescription:
            "Determines if the project has generated executable (binary) artifacts in the source repository.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#binary-artifacts",
        },
        score: 9,
        reason: "binaries present in source code",
        details: [
          "Warn: binary detected: compiler/apps/playground/public/graphvizlib.wasm:1",
        ],
      },
      {
        name: "SAST",
        documentation: {
          shortDescription:
            "Determines if the project uses static code analysis.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#sast",
        },
        score: 0,
        reason: "SAST tool is not run on all commits -- score normalized to 0",
        details: ["Warn: 0 commits out of 30 are checked with a SAST tool"],
      },
      {
        name: "Pinned-Dependencies",
        documentation: {
          shortDescription:
            "Determines if the project has declared and pinned the dependencies of its build process.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#pinned-dependencies",
        },
        score: 0,
        reason:
          "dependency not pinned by hash detected -- score normalized to 0",
        details: [
          "Info: Possibly incomplete results: error parsing shell code: invalid parameter name: .github/workflows/compiler_prereleases.yml:61",
          "Info: Possibly incomplete results: error parsing shell code: invalid parameter name: .github/workflows/compiler_prereleases.yml:66",
          "Info: Possibly incomplete results: error parsing shell code: invalid parameter name: .github/workflows/runtime_commit_artifacts.yml:290",
          "Info: Possibly incomplete results: error parsing shell code: invalid parameter name: .github/workflows/runtime_commit_artifacts.yml:464",
          "Info: Possibly incomplete results: error parsing shell code: invalid parameter name: .github/workflows/runtime_release_from_ci.yml:155",
          "Info: Possibly incomplete results: error parsing shell code: invalid parameter name: .github/workflows/runtime_release_from_ci.yml:165",
          "Info: Possibly incomplete results: error parsing shell code: invalid parameter name: .github/workflows/runtime_release_from_ci.yml:182",
          "Info: Possibly incomplete results: error parsing shell code: invalid parameter name: .github/workflows/runtime_release_from_ci.yml:194",
          "Warn: third-party GitHubAction not pinned by hash: .github/workflows/compiler_discord_notify.yml:28: update your workflow using https://app.stepsecurity.io/secureworkflow/react/react/compiler_discord_notify.yml/main?enable=pin",
          "Warn: GitHub-owned GitHubAction not pinned by hash: .github/workflows/compiler_playground.yml:31: update your workflow using https://app.stepsecurity.io/secureworkflow/react/react/compiler_playground.yml/main?enable=pin",
          "Warn: GitHub-owned GitHubAction not pinned by hash: .github/workflows/compiler_playground.yml:32: update your workflow using https://app.stepsecurity.io/secureworkflow/react/react/compiler_playground.yml/main?enable=pin",
          "Warn: GitHub-owned GitHubAction not pinned by hash: .github/workflows/compiler_playground.yml:36: update your workflow using https://app.stepsecurity.io/secureworkflow/react/react/compiler_playground.yml/main?enable=pin",
          "Warn: GitHub-owned GitHubAction not pinned by hash: .github/workflows/compiler_playground.yml:52: update your workflow using https://app.stepsecurity.io/secureworkflow/react/react/compiler_playground.yml/main?enable=pin",
          "Info:   0 out of 178 GitHub-owned GitHubAction dependencies pinned",
          "Info:   5 out of  12 third-party GitHubAction dependencies pinned",
        ],
      },
      {
        name: "Fuzzing",
        documentation: {
          shortDescription: "Determines if the project uses fuzzing.",
          url: "https://github.com/ossf/scorecard/blob/d1fab88f54636ff366076edfc5c239f97b3c8e66/docs/checks.md#fuzzing",
        },
        score: 0,
        reason: "project is not fuzzed",
        details: ["Warn: no fuzzer integrations found"],
      },
    ],
    overallScore: 7,
    metadata: [],
  },
};
