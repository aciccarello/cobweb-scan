/**
 * @typedef {object} Scorecard
 * @property {{name: string, commit: string}} repo
 * @property {string} date
 * @property {number} score
 * @property {object[]} checks
 */

/**
 * Fetch a published Scorecard result, or null if none is available.
 * @param {string} owner
 * @param {string} name
 * @returns {Promise<Scorecard | null>}
 */
export async function getScorecard(owner, name) {
  const project = `github.com/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
  const response = await fetch(`https://api.scorecard.dev/projects/${project}`);
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(
      `Scorecard ${owner}/${name} request failed (${response.status} ${response.statusText})`,
    );
  }
  const result = await response.json();
  if (
    typeof result?.repo?.name !== "string" ||
    !result.repo.name.startsWith("github.com/") ||
    typeof result.date !== "string" ||
    !Number.isFinite(result.score) ||
    result.score < 0 ||
    result.score > 10 ||
    !Array.isArray(result.checks)
  ) {
    throw new Error(`Scorecard ${owner}/${name} returned an invalid result`);
  }
  return result;
}
