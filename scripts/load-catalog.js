import { readdir, readFile } from "node:fs/promises";

const catalogDir = new URL("../catalog/", import.meta.url);

/**
 * @typedef {object} Project
 * @property {string} name
 * @property {string} url
 * @property {string} repo
 * @property {string} [description]
 * @property {string[]} categories
 * @property {Record<string, string[]>} [packages]
 */

/**
 * Read every file in catalog/, each containing an array of projects
 * @returns {Promise<{ file: string, projects: Project[] }[]>}
 */
export async function loadCatalog() {
  const files = (await readdir(catalogDir))
    .filter((file) => !file.startsWith("."))
    .sort();

  return Promise.all(
    files.map(async (file) => {
      try {
        const projects = JSON.parse(
          await readFile(new URL(file, catalogDir), "utf8"),
        );
        if (!Array.isArray(projects)) throw new Error("must contain an array");
        return { file: `catalog/${file}`, projects };
      } catch (error) {
        throw new Error(`catalog/${file}: ${error.message}`);
      }
    }),
  );
}
