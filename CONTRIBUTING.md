# Contributing to the Cobweb Scan

Contributions to this project are welcome.

## Add your project

Open a PR to add your project to the analysis.
Primarily focused on IndieWeb community projects such as shared libraries and web services.
Personal website repos used only by one person and archived software projects are discouraged.
The list of projects will be ingested into the scan process.

### Format

Projects are listed in [`catalog/`](catalog/), conventionally one file per GitHub user or organization (e.g. `catalog/indieweb.json`).
Add your project to the matching file, or create a new one, using the following format.
Each file contains an array.
Run `npm run validate` to check your changes.

```json
[
  {
    "name": "Example Project",
    "url": "https://example.com",
    "repo": "https://github.com/example/example",
    "description": "Optional description of the project. Also will try to pull from teh repository.",
    "categories": ["web service", "self-hosted"],
    "packages": {
      "go": ["example-package"],
      "npm": ["example-package", "@example/example"],
      "php": ["example-package"],
      "python": ["example-package"],
      "ruby": ["example-gem"],
      "rust": ["example-crate"],
      "wordpress": ["example-plugin"]
    }
  }
]
```

Ideally each file will be sorted alphabetically by the repo URL.

```bash
jq 'sort_by(.repo)' catalog/example.json > temp.json
mv temp.json catalog/example.json
```

In the future, I may add other properties for signals that do not have other sources (e.g. if looking for new maintainers).

### Suggested Categories

You can include multiple categories that pertain to the project to help with identifying the project purpose.
Some categories (e.g. documentation) may be excluded to focus the results on projects with the most impact.
For published packages, don't add a category for the ecosystem (e.g. "python" or "wordpress") as the package will imply the ecosystem.

- library: For packages to be installed in other software projects (e.g. npm/python packages)
- web service: A web application or service (e.g. bridgy, webmention.io)
- self-hosted
- app: Locally installed applications like desktop/mobile micropub clients, and browser extension
- starter: A repo for getting people started with a tool such as a website builder
- documentation: A documentation repo or website
- microformats: Tool focused on microformats
- micropub: Tool focused on micropub website publishing
- webmention: Tool focused on webmention sending or receiving
- webmention: Tool focused on IndieAuth authentication

### Exporting a GitHub org

The following GitHub CLI command can be helpful for exporting a whole GitHub org's project list.

```bash
gh repo list <ORG_NAME> --visibility public --limit 500 \
  --json name,description,url,homepageUrl \
  --jq '[.[ ] | {url: .homepageUrl, repo: .url, description: .description, name: .name}]' \
  | jq \
  > temp-file.json
```

### Exporting NPM Search Results

```bash
npm search --json <search_term> \
  | jq '[.[ ] | {name: .name, url: .links.homepage, repo: .links.repository, description: .description, packages: { npm: [.name]} }]' \
  > temp-file.json
```

NPM often has git repository URLs pointing to the actual git+ URL. With a regex search of `git\+(.*)\.git` you can replace with `$1`.

## Running the project

Run `npm test` for the unit tests.

The project catalog supports text search, combined category/org/language/ecosystem
and archived-status filters, and sorting by stars (default), name, activity, or
latest GitHub release. Search and filter settings are stored in the URL for
sharing. Projects with unknown archive status only appear under “All statuses”;
missing dates sort last.

### Download data

To load the source data from APIs, you will need a GitHub auth token.

WordPress packages use WordPress.org plugin slugs (for example, `indieweb`).
The download script fetches their versions, install counts, ratings, support
activity, and compatibility requirements from the public WordPress.org Plugin
Information API; no WordPress credentials are needed. Metadata is saved in
`combined-data.json` and exposed on each plugin's package entry in the project
page's "All Data" section. Plugin versions also appear in the package list.
If a plugin request fails, successful results are still written before the
download command exits with an error.

```
export GITHUB_TOKEN="$(gh auth token)"
npm run validate
npm run download
npm run build
```

### Building the site

The site is generated using [Eleventy](https://www.11ty.dev/).
The data should be downloaded before running the build (see previous section).

```
npm run build
```

To load a local webserver, you can use the dev script.

```
npm run dev
```

### Deploy

The GitHub Actions `Deploy` workflow runs on every push to `main`,
on the first of each month, and on manual dispatch. It runs in the `Production`
environment, which needs the following:

- `XMIT_KEY`: environment secret with the xmit API key used to upload the built site
- `GH_READ_TOKEN`: environment secret with a fine-grained GitHub personal access token limited to read-only access to public repositories.
  The workflow passes it to the download script as `GITHUB_TOKEN`.
