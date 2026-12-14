import { Octokit } from "octokit";

const DEFAULT_BATCH_SIZE = 10;
const MAX_RATE_LIMIT_RETRIES = 3;
const DEFAULT_RATE_LIMIT_WAIT_MS = 60_000;

if (!process.env.GITHUB_TOKEN) {
  console.warn("GITHUB_TOKEN is not set");
  console.log(`With the gh CLI, run export GITHUB_TOKEN="$(gh auth token)"`);
}

const octokit = new Octokit({
  // Set with `export GITHUB_TOKEN="$(gh auth token)"`
  auth: process.env.GITHUB_TOKEN,
  throttle: {
    onRateLimit: (retryAfter, options, octokitInstance, retryCount) => {
      octokitInstance.log.warn(
        `GitHub rate limit reached for ${options.method} ${options.url} (retry ${retryCount + 1}/${MAX_RATE_LIMIT_RETRIES})`,
      );
      if (retryCount < MAX_RATE_LIMIT_RETRIES) {
        octokitInstance.log.info(`Waiting ${retryAfter}s before retrying...`);
        return true;
      }
      return false;
    },
    onSecondaryRateLimit: (
      retryAfter,
      options,
      octokitInstance,
      retryCount,
    ) => {
      octokitInstance.log.warn(
        `GitHub secondary rate limit hit for ${options.method} ${options.url} (retry ${retryCount + 1}/${MAX_RATE_LIMIT_RETRIES})`,
      );
      if (retryCount < MAX_RATE_LIMIT_RETRIES) {
        octokitInstance.log.info(`Waiting ${retryAfter}s before retrying...`);
        return true;
      }
      return false;
    },
  },
});

const REPO_FIELDS = `
	assignableUsers {
		totalCount
    }
	codeOfConduct {
		body
		id
		key
		name
		resourcePath
		url
	}
	collaborators {
		totalCount
	}
	contactLinks {
		about
		name
		url
	}
	contributingGuidelines {
		body
		url
	}
	createdAt
	description
	diskUsage
	forkCount
	fundingLinks {
		platform
		url
	}
	hasDiscussionsEnabled
	hasIssuesEnabled
	homepageUrl
	id
	isArchived
	isFork
	issues {
		totalCount
	}
	isTemplate
	labels(first: 99) {
		totalCount
		nodes {
			id
			name
			description
		}
	}
	languages(first: 25) {
		nodes {
			name
		}
		totalCount
		totalSize
	}
	latestRelease {
		id
		name
		publishedAt
		description
		tagName
		url
	}
	licenseInfo {
		key
		name
		url
	}
	name
	nameWithOwner
	pullRequests {
		totalCount
	}
	pushedAt
	stargazerCount
	updatedAt
	url
	watchers {
		totalCount
	}
`;

/**
 * Get GitHub repository information for a list of repositories, batched into
 * separate GraphQL requests that respect GitHub rate limits.
 * @param {Array<{owner: string, name: string}>} repos
 * @param {{ batchSize?: number }} [options]
 * @returns {Promise<Record<string, unknown>>}
 */
export async function getRepos(repos, { batchSize = DEFAULT_BATCH_SIZE } = {}) {
  if (!repos.length) return {};

  const chunks = chunkArray(repos, batchSize);
  /** @type {Record<string, unknown>} */
  const results = {};

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const hasMoreChunks = i < chunks.length - 1;
    const { rateLimit, ...repoData } = await fetchRepoChunk(chunk);
    Object.assign(results, repoData);

    if (hasMoreChunks && rateLimit && rateLimit.remaining === 0) {
      const waitMs = getResetWaitMs(rateLimit.resetAt);
      console.warn(
        `GitHub GraphQL rate limit exhausted. Waiting ${Math.ceil(waitMs / 1000)}s until reset...`,
      );
      await sleep(waitMs);
    }
  }

  return results;
}

/**
 * Fetch a single batch of repositories, retrying on GraphQL rate-limit errors.
 * @param {Array<{owner: string, name: string}>} repos
 */
async function fetchRepoChunk(repos) {
  const repoQueries = repos.map(
    ({ owner, name }) => `
  repo_${owner}_${sanitizeRepoName(name)}: repository(owner: "${owner}", name: "${name}") {
    ${REPO_FIELDS}
  }
`,
  );

  const query = `query {
  rateLimit {
    remaining
    resetAt
  }
  ${repoQueries.join("\n")}
}`;

  for (let attempt = 0; attempt <= MAX_RATE_LIMIT_RETRIES; attempt++) {
    try {
      return await octokit.graphql(query);
    } catch (error) {
      if (isRateLimitError(error) && attempt < MAX_RATE_LIMIT_RETRIES) {
        const waitMs = getErrorWaitMs(error);
        console.warn(
          `GitHub GraphQL rate limit error (attempt ${attempt + 1}/${MAX_RATE_LIMIT_RETRIES}). Waiting ${Math.ceil(waitMs / 1000)}s before retrying...`,
        );
        await sleep(waitMs);
        continue;
      }

      if (error?.data) {
        console.error(
          "Partial GraphQL error while fetching GitHub repos:",
          error.errors ?? error.message,
        );
        return error.data;
      }

      throw error;
    }
  }

  return {};
}

/**
 * Check whether an error indicates a GitHub primary or secondary rate limit.
 * @param {any} error
 */
function isRateLimitError(error) {
  if (error?.status === 429) return true;
  if (error?.status === 403 && error?.headers?.["x-ratelimit-remaining"] === "0") {
    return true;
  }
  if (Array.isArray(error?.errors)) {
    return error.errors.some((e) => e?.type === "RATE_LIMITED");
  }
  return false;
}

/**
 * Determine how long to wait (in ms) from a rate-limit error's headers or body.
 * @param {any} error
 */
function getErrorWaitMs(error) {
  const retryAfterHeader = error?.headers?.["retry-after"];
  if (retryAfterHeader) {
    const seconds = Number(retryAfterHeader);
    if (!Number.isNaN(seconds)) return Math.max(0, seconds * 1000);
  }

  const resetHeader = error?.headers?.["x-ratelimit-reset"];
  if (resetHeader) {
    const resetEpochMs = Number(resetHeader) * 1000;
    if (!Number.isNaN(resetEpochMs)) {
      return Math.max(0, resetEpochMs - Date.now()) + 1000;
    }
  }

  if (error?.data?.rateLimit?.resetAt) {
    return getResetWaitMs(error.data.rateLimit.resetAt);
  }

  return DEFAULT_RATE_LIMIT_WAIT_MS;
}

/**
 * Compute milliseconds until an ISO-8601 reset timestamp plus a 1s buffer.
 * @param {string} resetAt
 */
function getResetWaitMs(resetAt) {
  const resetTime = new Date(resetAt).getTime();
  if (Number.isNaN(resetTime)) return DEFAULT_RATE_LIMIT_WAIT_MS;
  return Math.max(0, resetTime - Date.now()) + 1000;
}

/**
 * Split an array into chunks of at most `size` elements.
 * @template T
 * @param {T[]} items
 * @param {number} size
 * @returns {T[][]}
 */
function chunkArray(items, size) {
  if (size <= 0) throw new RangeError("batchSize must be a positive integer");
  /** @type {T[][]} */
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

/**
 * @param {number} ms
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Remove all symbols from the repository name
 * @param {string} name Official github repo name
 */
function sanitizeRepoName(name) {
  return name.replace(/[^a-zA-Z0-9]/g, "_");
}
