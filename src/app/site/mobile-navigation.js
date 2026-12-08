const compactNavigationQuery =
  "(max-width: 1024px), (max-width: 1366px) and (hover: none) and (pointer: coarse)";

function mobileLink(source, className) {
  const link = document.createElement("a");
  link.className = className;
  link.dataset.link = "";
  link.href = source.getAttribute("href");
  link.textContent = source.textContent.trim();
  return link;
}

export class MobileNavigation {
  constructor(header, closeMegaPanels) {
    this.header = header;
    this.closeMegaPanels = closeMegaPanels;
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
    this.search.addEventListener("input", () => {
      this.filterEntries();
      this.nav.scrollTop = 0;
    }, this.options);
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
    trigger.setAttribute("aria-controls", submenu.id);
    row.append(trigger, submenu);

    const landing = sourcePanel.querySelector("[data-mobile-landing]");
    const sections = [];
    if (landing) {
      const link = mobileLink(landing, "mobile-navigation__sub-link");
      link.href = new URL(landing.href).pathname;
      link.textContent = landing.dataset.mobileLanding;
      const list = document.createElement("ul");
      const item = document.createElement("li");
      item.append(link);
      list.append(item);
      submenu.append(list);
      sections.push({ element: list, items: [{ element: item, label: link.textContent }] });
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
      const items = [...column.querySelectorAll(":scope > a[data-link]")].map((anchor) => {
        const link = mobileLink(anchor, "mobile-navigation__sub-link");
        const item = document.createElement("li");
        item.append(link);
        list.append(item);
        return { element: item, label: link.textContent };
      });
      section.append(list);
      submenu.append(section);
      sections.push({ element: section, items });
    });

    const entry = { row, label: trigger.textContent, trigger, submenu, sections, expanded: false };
    this.setExpanded(entry, false);
    trigger.addEventListener(
      "click",
      () => {
        const expand = submenu.hidden;
        if (!this.search.value.trim()) entry.expanded = expand;
        this.setExpanded(entry, expand);
      },
      this.options,
    );
    return entry;
  }

  setExpanded({ trigger, submenu }, expand) {
    if (!trigger) return;
    trigger.setAttribute("aria-expanded", String(expand));
    submenu.hidden = !expand;
  }

  filterEntries() {
    const locale = document.documentElement.lang || "en";
    const query = this.search.value.trim().toLocaleLowerCase(locale);
    const matches = (label) => label.toLocaleLowerCase(locale).includes(query);
    let visibleEntries = 0;
    this.entries.forEach((entry) => {
      const parentMatch = matches(entry.label);
      const childMatch =
        Boolean(query) &&
        entry.sections.some(({ items }) => items.some(({ label }) => matches(label)));
      entry.row.hidden = !parentMatch && !childMatch;
      if (!entry.row.hidden) visibleEntries += 1;
      entry.sections.forEach(({ element, items }) => {
        items.forEach((item) => {
          item.element.hidden = childMatch && !matches(item.label);
        });
        element.hidden = items.every((item) => item.element.hidden);
      });
      this.setExpanded(entry, query ? childMatch : entry.expanded);
    });
    this.searchStatus.textContent = visibleEntries ? "" : "No results found";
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
    this.entries.forEach((entry) => {
      entry.expanded = false;
    });
    this.filterEntries();
    this.setLanguagesOpen(false);
    this.languageStatus.textContent = "";
    this.dialog.showModal();
    const initialFocus = focusClose ? this.closeButton : this.panel;
    initialFocus.focus({ preventScroll: true });
    this.panel.scrollTop = 0;
    this.nav.scrollTop = 0;
    this.toggle.setAttribute("aria-expanded", "true");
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
