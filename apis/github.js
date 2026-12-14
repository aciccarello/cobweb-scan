import { Octokit } from "octokit";

if (!process.env.GITHUB_TOKEN) {
  console.warn("GITHUB_TOKEN is not set");
  console.log(`With the gh CLI, run export GITHUB_TOKEN="$(gh auth token)"`);
}

const octokit = new Octokit({
  // Set with `export GITHUB_TOKEN="$(gh auth token)"`
  auth: process.env.GITHUB_TOKEN,
});

/**
 * Get GitHub repository information for a list of repositories
 * @param {Array<{owner: string, name: string}>} repos
 */
export async function getRepos(repos) {
  const repoFields = `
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
  const repoQueries = repos.map(
    ({ owner, name }, i) => `
  repo_${owner}_${sanitizeRepoName(name)}: repository(owner: "${owner}", name: "${name}") {
    ${repoFields}
  }
`,
  );
  // Get GitHub repository information using GraphQL API
  return octokit.graphql(`query {\n ${repoQueries.join("\n")} \n}`);
}

/**
 * Remove all symbols from the repository name
 * @param {string} name Official github repo name
 */
function sanitizeRepoName(name) {
  return name.replace(/[^a-zA-Z0-9]/g, "_");
}
