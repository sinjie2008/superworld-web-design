import { matchProductRoute, sectionAnchor, seriesCategories } from "../product-catalog.js";

const compactNavigationQuery =
  "(max-width: 1024px), (max-width: 1366px) and (hover: none) and (pointer: coarse)";

function menuLink(href, label, className = "mobile-navigation__sub-link") {
  const link = document.createElement("a");
  link.className = className;
  link.dataset.link = "";
  link.href = href;
  link.textContent = label;
  return link;
}

function mobileLink(source, className) {
  return menuLink(source.getAttribute("href"), source.textContent.trim(), className);
}

function submenuItem(link) {
  const element = document.createElement("li");
  element.append(link);
  return { element, link, label: link.textContent };
}

export class MobileNavigation {
  constructor(header, closeMegaPanels, treeStore) {
    this.header = header;
    this.closeMegaPanels = closeMegaPanels;
    this.treeStore = treeStore;
    this.catalogIndex = null;
    this.catalogLoading = false;
    this.disclosures = new WeakMap();
    this.expandedItems = new Set();
    this.toggle = header.querySelector(".mobile-toggle");
    this.dialog = header.querySelector("#mobile-navigation");
    this.panel = this.dialog.querySelector(".mobile-navigation__panel");
    this.closeButton = this.dialog.querySelector("[data-mobile-close]");
    this.nav = this.dialog.querySelector(".mobile-navigation__nav");
    this.list = this.nav.querySelector(".mobile-navigation__list");
    this.search = this.dialog.querySelector("[data-mobile-search]");
    this.searchStatus = this.dialog.querySelector("[data-mobile-search-status]");
    this.languageToggle = this.dialog.querySelector("[data-mobile-language-toggle]");
    this.languageOptions = this.dialog.querySelector("#mobile-navigation-languages");
    this.languageStatus = this.dialog.querySelector("[data-mobile-language-status]");
    this.lastSocialLink = this.dialog.querySelector(".mobile-navigation__socials").lastElementChild;
    this.media = window.matchMedia(compactNavigationQuery);
    this.abortController = new AbortController();
    this.options = { signal: this.abortController.signal };
  }

  initialize() {
    this.entries = [...this.header.querySelectorAll("[data-mobile-order]")]
      .sort((left, right) => Number(left.dataset.mobileOrder) - Number(right.dataset.mobileOrder))
      .map((source) => this.addEntry(source));
    this.initializeLanguages();
    this.initializeFooter();
    this.list.addEventListener("click", (event) => this.toggleDisclosure(event), this.options);
    this.toggle.addEventListener("click", (event) => this.open(event.detail === 0), this.options);
    this.closeButton.addEventListener("click", () => this.close(), this.options);
    // Close for presses that start and end on the overlay, including touch presses.
    let overlayPress = false;
    this.dialog.addEventListener(
      "pointerdown",
      (event) => {
        overlayPress = event.target === this.dialog;
      },
      this.options,
    );
    this.dialog.addEventListener(
      "click",
      (event) => {
        if (overlayPress && event.target === this.dialog) this.close();
        overlayPress = false;
      },
      this.options,
    );
    this.dialog.addEventListener(
      "cancel",
      (event) => {
        event.preventDefault();
        this.close();
      },
      this.options,
    );
    this.dialog.addEventListener("keydown", (event) => this.handleKeydown(event), this.options);
    this.media.addEventListener(
      "change",
      () => {
        this.closeMegaPanels();
        if (!this.media.matches) this.close();
      },
      this.options,
    );
    this.search.addEventListener(
      "input",
      () => {
        this.filterEntries();
        this.nav.scrollTop = 0;
      },
      this.options,
    );
  }

  addEntry(source) {
    const row = document.createElement("li");
    this.list.append(row);
    const sourcePanel = this.header.querySelector(`[data-panel="${source.dataset.menu}"]`);
    if (!sourcePanel) {
      const link = mobileLink(source, "mobile-navigation__entry");
      row.append(link);
      return { row, label: link.textContent, sections: [] };
    }

    const sourceLabel = source.cloneNode(true);
    sourceLabel.querySelector(".menu-caret")?.remove();
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "mobile-navigation__entry";
    trigger.textContent = source.dataset.mobileLabel || sourceLabel.textContent.trim();
    const submenu = document.createElement("div");
    submenu.id = `mobile-navigation-${source.dataset.menu}`;
    submenu.className = "mobile-navigation__submenu";
    row.append(trigger, submenu);

    const landing = sourcePanel.querySelector("[data-mobile-landing]");
    const sections = [];
    if (landing) {
      const link = mobileLink(landing, "mobile-navigation__sub-link");
      link.href = new URL(landing.href).pathname;
      link.textContent = landing.dataset.mobileLanding;
      const list = document.createElement("ul");
      const item = submenuItem(link);
      list.append(item.element);
      submenu.append(list);
      sections.push({ element: list, items: [item] });
    }

    sourcePanel.querySelectorAll(".mega-inner.simple, .mega-column").forEach((column) => {
      const section = document.createElement("div");
      const heading = column.querySelector(".mega-heading");
      if (heading) {
        const title = document.createElement("p");
        title.className = "mobile-navigation__group-label";
        title.textContent = heading.textContent.trim();
        section.append(title);
      }
      const list = document.createElement("ul");
      const items = [...column.querySelectorAll(":scope > a[data-link]")].map((anchor) =>
        submenuItem(mobileLink(anchor)),
      );
      list.append(...items.map((item) => item.element));
      section.append(list);
      submenu.append(section);
      sections.push({ element: section, items });
    });

    const entry = { row, label: trigger.textContent, trigger, submenu, sections };
    this.bindDisclosure(entry);
    if (source.dataset.menu === "products") {
      this.catalogGroups = sections
        .flatMap(({ items }) => items)
        .filter(({ link }) => matchProductRoute(link.getAttribute("href"))?.type === "group");
      this.catalogStatus = document.createElement("p");
      this.catalogStatus.className = "mobile-navigation__status";
      this.catalogStatus.setAttribute("role", "status");
      submenu.append(this.catalogStatus);
    }
    return entry;
  }

  bindDisclosure(item) {
    const { trigger, submenu } = item;
    trigger.setAttribute("aria-controls", submenu.id);
    this.setExpanded(item, false);
    this.disclosures.set(trigger, item);
  }

  toggleDisclosure(event) {
    const item = this.disclosures.get(event.target.closest("button"));
    if (!item) return;
    const expand = item.submenu.hidden;
    if (!this.search.value.trim()) {
      if (expand) this.expandedItems.add(item);
      else this.expandedItems.delete(item);
    }
    this.setExpanded(item, expand);
    if (expand && item.children) {
      const firstRow = item.submenu.querySelector(":scope > li:not([hidden])")?.firstElementChild;
      if (firstRow) {
        const overflow =
          firstRow.getBoundingClientRect().bottom - this.nav.getBoundingClientRect().bottom;
        if (overflow > 0) this.nav.scrollTop += overflow;
      }
    }
  }

  addCatalogBranch(item, children) {
    if (!children.length) return;
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "mobile-navigation__catalog-toggle";
    trigger.setAttribute("aria-label", `${item.label} submenu`);
    const submenu = document.createElement("ul");
    submenu.className = "mobile-navigation__catalog-list";
    submenu.id = `mobile-navigation-catalog${item.link.getAttribute("href").replaceAll("/", "-")}`;
    submenu.append(...children.map((child) => child.element));
    item.element.classList.add("mobile-navigation__catalog-branch");
    item.element.append(trigger, submenu);
    Object.assign(item, { trigger, submenu, children });
    this.bindDisclosure(item);
  }

  addCatalogGroups(index) {
    this.catalogGroups.forEach((item) => {
      const groupHref = item.link.getAttribute("href");
      item.searchAlias = index.groups.get(groupHref)?.name;
      const families = [...index.families]
        .filter(([href]) => href.startsWith(`${groupHref}/`))
        .map(([href, family]) => {
          const route = matchProductRoute(href);
          const branch = submenuItem(menuLink(href, family.name));
          const destinations = seriesCategories(family)
            .filter(({ category }) => category !== family)
            .map(({ category }) => {
              const anchor = sectionAnchor(route.group, route.family, category.slug);
              return submenuItem(menuLink(`${href}#${anchor}`, category.name));
            });
          this.addCatalogBranch(branch, destinations);
          return branch;
        });
      this.addCatalogBranch(item, families);
    });
  }

  async loadProductNavigation() {
    if (!this.catalogGroups?.length || this.catalogLoading) return;
    if (this.catalogIndex && this.catalogIndex === this.treeStore.cachedIndex) return;

    this.catalogGroups.forEach((item) => {
      item.trigger?.remove();
      item.submenu?.remove();
      item.element.classList.remove("mobile-navigation__catalog-branch");
      Object.assign(item, { trigger: null, submenu: null, children: null, searchAlias: null });
    });
    this.catalogIndex = null;
    this.catalogLoading = true;
    this.catalogStatus.textContent = "Loading product categories…";
    const { signal } = this.abortController;
    try {
      const index = await this.treeStore.load();
      if (signal.aborted) return;
      this.addCatalogGroups(index);
      this.catalogIndex = index;
      this.catalogStatus.textContent = "";
    } catch {
      if (signal.aborted) return;
      this.catalogStatus.textContent = "Product subcategories are temporarily unavailable.";
    } finally {
      this.catalogLoading = false;
    }
    this.filterEntries();
  }

  setExpanded({ trigger, submenu }, expand) {
    if (!trigger) return;
    trigger.setAttribute("aria-expanded", String(expand));
    submenu.hidden = !expand;
  }

  filterEntries() {
    const locale = document.documentElement.lang || "en";
    const query = this.search.value.trim().toLocaleLowerCase(locale);
    const matches = (label) => (label || "").toLocaleLowerCase(locale).includes(query);
    const filterItems = (items) => {
      const matchesByItem = items.map((item) => {
        const childMatch = item.children ? filterItems(item.children) : false;
        this.setExpanded(item, query ? childMatch : this.expandedItems.has(item));
        return Boolean(query) && (childMatch || matches(item.label) || matches(item.searchAlias));
      });
      const anyMatch = matchesByItem.some(Boolean);
      items.forEach((item, index) => {
        item.element.hidden = anyMatch && !matchesByItem[index];
      });
      return anyMatch;
    };
    let visibleEntries = 0;
    this.entries.forEach((entry) => {
      const parentMatch = matches(entry.label);
      const childMatch = filterItems(entry.sections.flatMap(({ items }) => items));
      entry.row.hidden = !parentMatch && !childMatch;
      if (!entry.row.hidden) visibleEntries += 1;
      entry.sections.forEach(({ element, items }) => {
        element.hidden = items.every((item) => item.element.hidden);
      });
      this.setExpanded(entry, query ? childMatch : this.expandedItems.has(entry));
    });
    this.searchStatus.textContent = visibleEntries
      ? ""
      : this.catalogStatus?.textContent || "No results found";
  }

  initializeLanguages() {
    const language = this.header.querySelector('[data-menu="language"]').dataset.languageCode;
    this.languageToggle.textContent = language;
    this.languageToggle.setAttribute("aria-label", `Website language: ${language}`);
    this.languageToggle.addEventListener(
      "click",
      () => {
        this.languageStatus.textContent = "";
        this.setLanguagesOpen(this.languageOptions.hidden);
      },
      this.options,
    );
    this.header.querySelectorAll("[data-language]").forEach((source) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "mobile-navigation__language-option";
      option.textContent = source.textContent.trim();
      const isCurrent = source.dataset.languageCode === language;
      if (isCurrent) option.setAttribute("aria-current", "true");
      option.addEventListener(
        "click",
        () => {
          this.setLanguagesOpen(false);
          this.languageToggle.focus({ preventScroll: true });
          this.languageStatus.textContent = isCurrent
            ? ""
            : `${option.textContent} translation is currently unavailable.`;
        },
        this.options,
      );
      this.languageOptions.append(option);
    });
  }

  setLanguagesOpen(open) {
    this.languageOptions.hidden = !open;
    this.languageToggle.setAttribute("aria-expanded", String(open));
    if (open) this.languageOptions.scrollLeft = 0;
  }

  initializeFooter() {
    const rfq = mobileLink(
      this.header.querySelector("[data-mobile-rfq]"),
      "mobile-navigation__rfq",
    );
    this.dialog.querySelector("[data-mobile-footer]").prepend(rfq);
    const brand = this.header.querySelector(".brand").cloneNode(true);
    brand.className = "mobile-navigation__brand";
    this.dialog.querySelector("[data-mobile-signature]").prepend(brand);
    this.dialog.querySelector(".mobile-navigation__copyright").textContent =
      document.querySelector("[data-site-copyright]").textContent;
  }

  handleKeydown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key !== "Tab") return;

    // Chromium can leave a native dialog for one Tab stop at either end of the menu.
    const first = this.languageToggle;
    const last = this.lastSocialLink;
    if (event.shiftKey && (event.target === first || event.target === this.panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault();
      first.focus();
    }
  }

  open(focusClose) {
    if (!this.media.matches || this.dialog.open) return;
    this.closeMegaPanels();
    this.search.value = "";
    this.expandedItems.clear();
    this.filterEntries();
    this.setLanguagesOpen(false);
    this.languageStatus.textContent = "";
    this.dialog.showModal();
    const initialFocus = focusClose ? this.closeButton : this.panel;
    initialFocus.focus({ preventScroll: true });
    this.panel.scrollTop = 0;
    this.nav.scrollTop = 0;
    this.toggle.setAttribute("aria-expanded", "true");
    void this.loadProductNavigation();
  }

  close(restoreFocus = true) {
    if (!this.dialog.open) return;
    this.dialog.close();
    this.toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) {
      const trigger = this.media.matches ? this.toggle : this.header.querySelector(".brand");
      trigger?.focus({ preventScroll: true });
    }
  }

  destroy() {
    this.close(false);
    this.abortController.abort();
  }
}
