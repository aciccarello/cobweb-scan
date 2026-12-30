const categorySelect = document.getElementById("category-filter");
const orgSelect = document.getElementById("org-filter");
const languageSelect = document.getElementById("language-filter");
const ecosystemSelect = document.getElementById("ecosystem-filter");
const searchInput = document.getElementById("project-search");
const sortSelect = document.getElementById("project-sort");
const archivedSelect = document.getElementById("archived-filter");
const projectGrid = document.querySelector(".project-grid");

if (
  projectGrid &&
  (categorySelect || orgSelect || languageSelect || ecosystemSelect)
) {
  const cards = [...projectGrid.querySelectorAll(".terminal-card")];
  const countEl = document.getElementById("project-count");
  const emptyEl = document.getElementById("project-empty");

  function getFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return {
      category: params.get("category") || "",
      org: params.get("org") || "",
      language: params.get("language") || "",
      ecosystem: params.get("ecosystem") || "",
      q: params.get("q") || "",
      sort: params.get("sort") || "",
      archived: params.get("archived") || "",
    };
  }

  function applyFilters({
    category = "",
    org = "",
    language = "",
    ecosystem = "",
    q = "",
    sort = "",
    archived = "",
  }) {
    let visibleCount = 0;
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);

    for (const card of cards) {
      const rawCategories = card.dataset.categories || "";
      const cardCategories = rawCategories ? rawCategories.split(",") : [];
      const cardOrg = card.dataset.org || "";
      const cardLanguage = card.dataset.language || "";
      const rawEcosystems = card.dataset.ecosystems || "";
      const cardEcosystems = rawEcosystems ? rawEcosystems.split(",") : [];

      const matchesCategory = !category || cardCategories.includes(category);
      const matchesOrg = !org || cardOrg === org;
      const matchesLanguage = !language || cardLanguage === language;
      const matchesEcosystem =
        !ecosystem || cardEcosystems.includes(ecosystem);
      const matches =
        matchesCategory && matchesOrg && matchesLanguage && matchesEcosystem &&
        words.every((word) => (card.dataset.search || "").toLowerCase().includes(word)) &&
        (!archived ||
          (archived === "archived" && card.dataset.archived === "true") ||
          (archived === "active" && card.dataset.archived === "false"));

      card.hidden = !matches;
      if (matches) visibleCount++;
    }

    if (categorySelect) {
      categorySelect.value = category;
    }

    if (orgSelect) {
      orgSelect.value = org;
    }

    if (languageSelect) {
      languageSelect.value = language;
    }

    if (ecosystemSelect) {
      ecosystemSelect.value = ecosystem;
    }

    if (countEl) {
      countEl.textContent = String(visibleCount);
    }
    if (emptyEl) emptyEl.hidden = visibleCount !== 0;
    if (searchInput) searchInput.value = q;
    if (sortSelect) sortSelect.value = sort;
    if (archivedSelect) archivedSelect.value = archived;

    const ordered = [...cards].sort((a, b) => {
      const byName = (a.dataset.name || "").localeCompare(b.dataset.name || "", "en", { sensitivity: "base" });
      if (sort === "name") return byName;
      if (sort === "activity" || sort === "release") {
        const timestamp = (card) => Date.parse(card.dataset[sort] || "") || 0;
        return timestamp(b) - timestamp(a) || byName;
      }
      return Number(b.dataset.stars || 0) - Number(a.dataset.stars || 0) || byName;
    });
    projectGrid.append(...ordered);
  }

  function updateUrlParam(key, value, replace = false) {
    const url = new URL(window.location.href);
    if (value) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
    window.history[replace ? "replaceState" : "pushState"]({}, "", url);
  }

  for (const [selectEl, paramName] of [
    [categorySelect, "category"],
    [orgSelect, "org"],
    [languageSelect, "language"],
    [ecosystemSelect, "ecosystem"],
    [sortSelect, "sort"],
    [archivedSelect, "archived"],
  ]) {
    if (selectEl) {
      selectEl.addEventListener("change", () => {
        updateUrlParam(paramName, selectEl.value);
        applyFilters(getFiltersFromUrl());
      });
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      updateUrlParam("q", searchInput.value, true);
      applyFilters(getFiltersFromUrl());
    });
  }

  window.addEventListener("popstate", () => {
    applyFilters(getFiltersFromUrl());
  });

  applyFilters(getFiltersFromUrl());
}
