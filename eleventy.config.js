import fontAwesomePlugin from "@11ty/font-awesome";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(fontAwesomePlugin);
  eleventyConfig.addShortcode(
    "ecosystemIcon",
    /** @type {(ecosystem: string) => string} */ (ecosystem) => {
      switch (ecosystem) {
        case "npm":
          return `<i class="fa-brands fa-npm fa-xl">npm</i>`;
        case "php":
          return `<i class="fa-brands fa-php fa-lg">PHP</i>`;
        case "python":
          return `<i class="fa-brands fa-python fa-lg">Python</i>`;
        case "ruby":
          return `<i class="fa-solid fa-gem fa-lg">Ruby</i>`;
        case "rust":
          return `<i class="fa-solid fa-rust fa-lg">Rust</i>`;
        case "wordpress":
          return `<i class="fa-brands fa-wordpress fa-lg">Wordpress</i>`;
        case undefined:
          console.warn(`Ecosystem is undefined`);
          return "";
        default:
          console.warn(`No icon found for ecosystem: ${ecosystem}`);
          return "";
      }
    },
  );
  eleventyConfig.addShortcode(
    "ecosystemUrl",
    /** @type {(ecosystem: string) => string} */ (ecosystem, packageName) => {
      switch (ecosystem) {
        case "npm":
          return `https://www.npmjs.com/package/${packageName}`;
        case "php":
          return `https://packagist.org/packages/${packageName}`;
        case "python":
          return `https://pypi.org/project/${packageName}`;
        case "ruby":
          return `https://rubygems.org/gems/${packageName}`;
        case "rust":
          return `https://crates.io/crates/${packageName}`;
        case "wordpress":
          return `https://wordpress.org/plugins/${packageName}`;
        case undefined:
          console.warn(`Ecosystem is undefined`);
          return "";
        default:
          console.warn(`No URL found for ecosystem: ${ecosystem}`);
          return "";
      }
    },
  );
  eleventyConfig.addFilter(
    "formatDateToMonthYear",
    /** @type {(date: string, format: string) => string} */ (date, format) => {
      const d = new Date(date);
      if (isNaN(d.valueOf())) {
        return "";
      }
      const options =
        format === "short"
          ? /** @type {const} */ ({ year: "numeric", month: "short" })
          : /** @type {const} */ ({ year: "numeric", month: "long" });
      return new Date(date).toLocaleDateString(undefined, options);
    },
  );

  eleventyConfig.addGlobalData("updatedDate", new Date());

  eleventyConfig.addPassthroughCopy("site/favicon.svg");
  eleventyConfig.addPassthroughCopy("site/assets");
  eleventyConfig.addPassthroughCopy({
    "node_modules/terminal.css/dist/terminal.min.css":
      "assets/terminal.min.css",
    "node_modules/microlighter/dist/microlighter.min.js":
      "assets/microlighter.min.js",
    "node_modules/microlighter/dist/themes/github.css":
      "assets/microlighter.css",
    "node_modules/microlighter/dist/": "assets/microlighter",
  });

  return {
    dir: {
      input: "site",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
