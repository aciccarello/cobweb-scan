const filterContainer = document.querySelector(".category-filters");
const projectGrid = document.querySelector(".project-grid");

if (filterContainer && projectGrid) {
  const buttons = [...filterContainer.querySelectorAll("button[data-category]")];
  const cards = [...projectGrid.querySelectorAll(".terminal-card")];
  const countEl = document.getElementById("project-count");

  function applyCategoryFilter(category) {
    const normalized = category || "";
    let visibleCount = 0;

    for (const card of cards) {
      const raw = card.dataset.categories || "";
      const cardCategories = raw ? raw.split(",") : [];
      const matches = !normalized || cardCategories.includes(normalized);
      card.hidden = !matches;
      if (matches) visibleCount++;
    }

    for (const button of buttons) {
      const isActive = (button.dataset.category || "") === normalized;
      button.setAttribute("aria-pressed", String(isActive));
      button.classList.toggle("btn-primary", isActive);
      button.classList.toggle("btn-ghost", !isActive);
    }

    if (countEl) {
      countEl.textContent = String(visibleCount);
    }
  }

  function getCategoryFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("category") || "";
  }

  filterContainer.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;

    const category = button.dataset.category || "";
    const url = new URL(window.location.href);
    if (category) {
      url.searchParams.set("category", category);
    } else {
      url.searchParams.delete("category");
    }

    window.history.pushState({}, "", url);
    applyCategoryFilter(category);
  });

  window.addEventListener("popstate", () => {
    applyCategoryFilter(getCategoryFromUrl());
  });

  applyCategoryFilter(getCategoryFromUrl());
}
