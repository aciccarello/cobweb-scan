const categorySelect = document.getElementById("category-filter");
const orgSelect = document.getElementById("org-filter");
const languageSelect = document.getElementById("language-filter");
const ecosystemSelect = document.getElementById("ecosystem-filter");
const projectGrid = document.querySelector(".project-grid");

if (
  projectGrid &&
  (categorySelect || orgSelect || languageSelect || ecosystemSelect)
) {
  const cards = [...projectGrid.querySelectorAll(".terminal-card")];
  const countEl = document.getElementById("project-count");

  function getFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return {
      category: params.get("category") || "",
      org: params.get("org") || "",
      language: params.get("language") || "",
      ecosystem: params.get("ecosystem") || "",
    };
  }

  function applyFilters({
    category = "",
    org = "",
    language = "",
    ecosystem = "",
  }) {
    let visibleCount = 0;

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
        matchesCategory && matchesOrg && matchesLanguage && matchesEcosystem;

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
  }

  function updateUrlParam(key, value) {
    const url = new URL(window.location.href);
    if (value) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
    window.history.pushState({}, "", url);
  }

  for (const [selectEl, paramName] of [
    [categorySelect, "category"],
    [orgSelect, "org"],
    [languageSelect, "language"],
    [ecosystemSelect, "ecosystem"],
  ]) {
    if (selectEl) {
      selectEl.addEventListener("change", () => {
        updateUrlParam(paramName, selectEl.value);
        applyFilters(getFiltersFromUrl());
      });
    }
  }

  window.addEventListener("popstate", () => {
    applyFilters(getFiltersFromUrl());
  });

  applyFilters(getFiltersFromUrl());
}
