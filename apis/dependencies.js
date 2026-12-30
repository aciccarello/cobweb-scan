const API = "https://api.deps.dev";

/** @typedef {{ system: string, name: string, version: string }} VersionKey */

/**
 * @typedef {object} DependencyReport
 * @property {string} version version the dependency graph was resolved for
 * @property {number} direct
 * @property {number} indirect
 * @property {{ name: string, version: string, relation: string, advisories: { id: string, title?: string, cvss3Score?: number }[] }[]} vulnerabilities
 */

async function request(path, options) {
  const send = () => fetch(`${API}${path}`, options);
  // One retry, so a single dropped connection doesn't fail the deploy
  const response = await send().catch(send);
  // Unsupported ecosystems (e.g. RubyGems graphs) and unresolved versions
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(
      `deps.dev request failed (${response.status} ${response.statusText}): ${path}`,
    );
  }
  return response.json();
}

const versionId = ({ system, name, version }) =>
  `${system}:${name}@${version}`;

const packagePath = ({ system, name }) =>
  `/v3/systems/${system.toLowerCase()}/packages/${encodeURIComponent(name)}`;

const getGraph = (versionKey) =>
  request(
    `${packagePath(versionKey)}/versions/${encodeURIComponent(versionKey.version)}:dependencies`,
  );

/**
 * deps.dev can take weeks to resolve a new release,
 * so fall back to the newest earlier version with a graph
 * @param {VersionKey} versionKey
 */
async function findGraph(versionKey) {
  // deps.dev has no dependency graphs for RubyGems
  if (versionKey.system === "RUBYGEMS") return null;
  const graph = await getGraph(versionKey);
  if (graph?.nodes?.length) {
    return { version: versionKey.version, nodes: graph.nodes };
  }

  const { versions = [] } = (await request(packagePath(versionKey))) ?? {};
  const published = (v) => v.publishedAt ?? "";
  const current = versions.find(
    (v) => v.versionKey.version === versionKey.version,
  );
  if (!current) return null;
  const earlier = versions
    .filter((v) => published(v) < published(current))
    .sort((a, b) => published(b).localeCompare(published(a)))
    .slice(0, 5);

  for (const { versionKey: previous } of earlier) {
    const graph = await getGraph(previous);
    if (!graph?.nodes?.length) continue;
    // Check the package's own advisories against the current version
    const nodes = graph.nodes.map((node) =>
      node.relation === "SELF" ? { ...node, versionKey } : node,
    );
    return { version: previous.version, nodes };
  }
  return null;
}

/**
 * @param {VersionKey[]} versionKeys
 * @returns {Promise<Map<string, string[]>>} advisory IDs by version
 */
async function getAdvisoryIds(versionKeys) {
  const advisoryIds = new Map();
  for (let i = 0; i < versionKeys.length; i += 5000) {
    const requests = versionKeys
      .slice(i, i + 5000)
      .map((versionKey) => ({ versionKey }));
    let pageToken = "";
    do {
      const page = await request("/v3alpha/versionbatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requests, pageToken }),
      });
      if (!page) throw new Error("deps.dev version batch was not found");
      for (const { request: sent, version } of page.responses) {
        const ids = version?.advisoryKeys?.map(({ id }) => id) ?? [];
        advisoryIds.set(versionId(sent.versionKey), ids);
      }
      pageToken = page.nextPageToken;
    } while (pageToken);
  }
  return advisoryIds;
}

/**
 * Count dependencies and find known vulnerabilities for package versions
 * @param {{ key: string, versionKey: VersionKey }[]} packages
 * @returns {Promise<{ reports: Map<string, DependencyReport>, errors: Error[] }>}
 */
export async function getDependencyReports(packages) {
  /** @type {Error[]} */
  const errors = [];

  // ponytail: one parallel request per package, add a limit if deps.dev throttles
  const graphs = await Promise.all(
    packages.map(async ({ key, versionKey }) => {
      try {
        const graph = await findGraph(versionKey);
        return graph && { key, ...graph };
      } catch (error) {
        errors.push(error);
        return null;
      }
    }),
  );
  const resolved = graphs.filter((graph) => graph !== null);

  const versions = new Map(
    resolved
      .flatMap(({ nodes }) => nodes)
      .map(({ versionKey }) => [versionId(versionKey), versionKey]),
  );
  const advisoryIds = await getAdvisoryIds([...versions.values()]);

  const details = new Map(
    await Promise.all(
      [...new Set([...advisoryIds.values()].flat())].map(async (id) => {
        try {
          const advisory = await request(
            `/v3/advisories/${encodeURIComponent(id)}`,
          );
          const { title, cvss3Score } = advisory ?? {};
          return /** @type {const} */ ([id, { id, title, cvss3Score }]);
        } catch (error) {
          errors.push(error);
          return /** @type {const} */ ([id, { id }]);
        }
      }),
    ),
  );

  const reports = new Map(
    resolved.map(({ key, version, nodes }) => [
      key,
      {
        version,
        direct: nodes.filter((node) => node.relation === "DIRECT").length,
        indirect: nodes.filter((node) => node.relation === "INDIRECT").length,
        vulnerabilities: nodes.flatMap(({ versionKey, relation }) => {
          const ids = advisoryIds.get(versionId(versionKey)) ?? [];
          if (!ids.length) return [];
          const { name, version } = versionKey;
          const advisories = ids.map((id) => details.get(id));
          return [{ name, version, relation, advisories }];
        }),
      },
    ]),
  );

  return { reports, errors };
}
