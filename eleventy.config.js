export default function (eleventyConfig) {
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
