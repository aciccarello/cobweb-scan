# cobweb-scan

A scan of IndieWeb software projects to check for maintenance signals.
Hosted at https://cobweb.ciccarello.me/

## Purpose

The goal of this project is to collect a list of IndieWeb related projects,
Using a combination of the git repo metadata and published info, I hope to get a snapshot of how well projects are maintained, what projects need adoption, how active different communities are, and where the IndieWeb can get better.
In the age of AI, it would be good to help the community focus resources on key trusted projects and find ways to support project maintainers.

The tooling for measuring these signals still needs to be fleshed out, but to start I'm looking to collect the git repo location and where any releases are published.
I can't guarantee all tooling will be supported (e.g. I'm starting with GitHub as the only git host and a few package managers) but I will try to analyze other systems if there is demand.

A future idea would be to incorporate this list of projects into a IndieWeb community changelog, automatically highlighting important updates in the IndieWeb developer community.

## Contributing

To add your project or add a new feature, see [CONTRIBUTING.md](./CONTRIBUTING.md).

## Health Signals

Here are some of the signals I'd like to capture:

- Clear description signals
    - [x] Repo description (Github repo or project input file)
    - [x] Project URL (Github repo or project input file)
    - [ ] Project README.md
    - [x] Software license (Github repo or deps.dev)
    - [x] Primary software language (Github repo)
    - [ ] Funding link (Github repo or package managers)
- Activity signals
    - [ ] Recent commits
    - [ ] Recent lines changed
    - [ ] Latest release date (Github repo or deps.dev)
    - [x] Latest push (Github repo)
    - [ ] Number of git tags
    - [ ] Number of forks (Github repo or deps.dev)
- Project health signals
    - [x] Open issues (Github repo)
    - [x] Open PRs (Github repo)
    - [ ] Number of dependencies (deps.dev for packages, GitHub dependabot requires more access)
- Security signals
    - [ ] SECURITY.md file
    - [ ] Dependency vulnerability scan results
- Contributions
    - [ ] How many package publishers (package managers)
    - [ ] How many repo maintainers (Github repo)
    - [ ] How many git contributors (Github repo but might require more access - getting nulls)
    - [x] CONTRIBUTING.md (GitHub repo)
    - [x] Good first issue label (Github repo)
    - [ ] Contact link (Github repo)
- Popularity
    - [ ] How many installs (package managers)
    - [ ] How many reviews (e.g. wordpress)
    - [x] How many stars (GitHub repo)
- Qualitative signals
    - [ ] Readme clarity
    - [ ] Has unit tests
    - [ ] "Stable" release versioning
    - [ ] OpenSSF Scorecard (deps.dev findings)

See also: https://indieweb.org/2025/SD/opensource
