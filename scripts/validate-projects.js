import { loadCatalog } from "./load-catalog.js";

const entries = (await loadCatalog()).flatMap(({ file, projects }) =>
  projects.map((project, index) => ({ file, index, project })),
);

const repos = new Set();
const errors = [];

for (const { file, index, project } of entries) {
  const label = `${file}: ${project?.name || `project at index ${index}`}`;

  if (typeof project.name !== "string" || !project.name.trim()) {
    errors.push(`${label}: name must be a non-empty string`);
  }
  if (typeof project.repo !== "string" || !/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(project.repo)) {
    errors.push(`${label}: repo must be a GitHub repository URL`);
  } else if (repos.has(project.repo.replace(/\/$/, ""))) {
    errors.push(`${label}: duplicate repo ${project.repo}`);
  } else {
    repos.add(project.repo.replace(/\/$/, ""));
  }
  if (
    project.url !== undefined &&
    project.url !== "" &&
    (typeof project.url !== "string" || !/^https?:\/\//.test(project.url))
  ) {
    errors.push(`${label}: url must be an HTTP(S) URL`);
  }
  if (project.description !== undefined && typeof project.description !== "string") {
    errors.push(`${label}: description must be a string`);
  }
  if (project.categories !== undefined) {
    if (!Array.isArray(project.categories) || project.categories.some((category) => typeof category !== "string")) {
      errors.push(`${label}: categories must be an array of strings`);
    }
  }
  if (project.packages !== undefined) {
    if (typeof project.packages !== "object" || project.packages === null || Array.isArray(project.packages)) {
      errors.push(`${label}: packages must be an object`);
    } else {
      for (const [ecosystem, names] of Object.entries(project.packages)) {
        if (!Array.isArray(names) || names.some((name) => typeof name !== "string" || !name.trim())) {
          errors.push(`${label}: packages.${ecosystem} must be an array of non-empty strings`);
        }
      }
    }
  }
}

if (errors.length) {
  throw new Error(`Project catalog validation failed:\n- ${errors.join("\n- ")}`);
}

console.log(`Validated ${entries.length} projects in catalog/`);
