import { customCoilsFamily, exactSearchHref, MarketCatalog } from "./market-catalog.js";

const technicalSupport = "/support?type=Technical%20Support";

function searchLink(label, href) {
  const link = document.createElement("a");
  link.dataset.link = "";
  link.textContent = label;
  link.href = href;
  return link;
}

export class MarketApplicationController {
  constructor() {
    this.catalog = new MarketCatalog();
    this.listeners = null;
    this.root = null;
    this.legacyDefaultPhotos = new WeakMap();
  }

  initialize() {
    if (this.listeners) return;
    this.root = document.querySelector("[data-market-systems]");
    if (!this.root) return;

    this.listeners = new AbortController();
    const { signal } = this.listeners;
    this.root.addEventListener("click", (event) => this.handleClick(event), { signal });
    this.root.addEventListener("keydown", (event) => this.handleKeys(event), { signal });
    this.root.addEventListener(
      "pointerover",
      (event) => {
        if (event.pointerType !== "mouse") return;
        const chip = event.target.closest("[data-series-path]");
        if (chip) void this.showSeries(chip);
      },
      { signal },
    );
    this.root.addEventListener(
      "focusin",
      (event) => {
        const chip = event.target.closest("[data-series-path]");
        if (chip && chip.matches(":focus-visible")) void this.showSeries(chip);
      },
      { signal },
    );

    for (const type of ["pointerout", "focusout"]) {
      this.root.addEventListener(
        type,
        (event) => {
          if (type === "pointerout" && event.pointerType !== "mouse") return;
          const row = event.target.closest(".mapping-row");
          if (row && !row.contains(event.relatedTarget)) this.restoreSeries(row);
        },
        { signal },
      );
    }
    for (const image of this.root.querySelectorAll(".system-hotspot-image.has-image > img")) {
      const fallback = () => {
        const stage = image.closest(".system-hotspot-stage");
        stage.querySelector(".has-image").hidden = true;
        stage.querySelector("[data-system-image-fallback]").hidden = false;
        stage.nextElementSibling.hidden = true;
      };
      image.addEventListener("error", fallback, { signal, once: true });
      if (image.complete && !image.naturalWidth) fallback();
    }

    const selected = this.root.querySelector(".system-tab-btn.active");
    const params = new URLSearchParams(location.search);
    if (params.get("system") !== selected.dataset.system) {
      params.set("system", selected.dataset.system);
      history.replaceState(history.state, "", location.pathname + "?" + params + location.hash);
    }
    this.loadPanel(this.panelFor(selected));
  }

  destroy() {
    this.listeners?.abort();
    this.listeners = null;
    this.root = null;
  }

  panelFor(tab) {
    return document.getElementById(tab.getAttribute("aria-controls"));
  }

  activate(tab) {
    if (tab.classList.contains("active")) return;
    for (const item of this.root.querySelectorAll(".system-tab-btn")) {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
      const panel = this.panelFor(item);
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    }
    const params = new URLSearchParams(location.search);
    params.set("system", tab.dataset.system);
    history.pushState({}, "", location.pathname + "?" + params + location.hash);
    this.loadPanel(this.panelFor(tab));
  }

  loadPanel(panel) {
    for (const card of panel.querySelectorAll("[data-subapp-card]")) {
      const bundle = card.querySelector("[data-market-bundle]");
      if (!bundle) continue;
      const chips = [...card.querySelectorAll("[data-series-path]")];
      const paths = [...new Set(chips.map((chip) => chip.dataset.seriesPath))];
      const selections = this.catalog.selections();
      void this.prepareBundle(bundle, selections.then(({ byPath }) => paths.map((path) => byPath.get(path))));
      for (const chip of chips) {
        const row = chip.closest(".mapping-row");
        const path = chip.dataset.seriesPath;
        void selections.then(({ byPath }) => {
          if (!chip.isConnected) return;
          const selection = byPath.get(path);
          if (selection) chip.textContent = selection.series;
          if (selection && chip === row.querySelector("[data-series-path]")) return this.catalog.read(path);
        }).then((series) => {
          if (series && chip.isConnected && row.querySelector(".series-detail").hidden) this.setImage(row, series);
        }).catch(() => {});
      }
    }
  }

  mountLegacy(root) {
    for (const card of root.querySelectorAll("[data-subapp-card]")) {
      const bundle = card.querySelector("[data-market-bundle]");
      if (!bundle) continue;
      const labels = new Set([...card.querySelectorAll(".series-chip")].map((chip) => chip.textContent.trim()));
      labels.delete(customCoilsFamily);
      void this.prepareBundle(bundle, this.catalog.selections().then(({ families }) =>
        [...labels].flatMap((name) => families[name]?.length ? families[name] : [null]),
      ));
    }
    const rows = root.querySelectorAll(".mapping-row");
    const load = async (row) => {
      const chips = [...row.querySelectorAll(".series-chip")];
      try {
        const { families } = await this.catalog.selections();
        for (const chip of chips) {
          const candidates = families[chip.textContent.trim()]?.slice(0, 3) ?? [];
          const series = await this.firstCatalogPhoto(candidates);
          if (!row.isConnected) return null;
          if (series) return series;
        }
      } catch {
        // The page stays usable without a configured catalog.
      }
      return null;
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        this.legacyDefaultPhotos.set(entry.target, load(entry.target));
        this.restoreLegacyPhoto(entry.target);
      }
    }, { rootMargin: "120px" });
    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }

  restoreLegacyPhoto(row) {
    void this.legacyDefaultPhotos.get(row)?.then((series) => {
      if (row.isConnected && row.querySelector(".series-detail").hidden) this.setImage(row, series);
    });
  }

  async firstCatalogPhoto(candidates) {
    for (const { path } of candidates) {
      const series = await this.catalog.read(path).catch(() => null);
      if (series?.image) return series;
    }
    return null;
  }

  async prepareBundle(bundle, selections) {
    bundle.title = "Loading matching series";
    const href = await selections.then(exactSearchHref).catch(() => null);
    if (!bundle.isConnected) return;
    if (href) {
      bundle.href = href;
      bundle.removeAttribute("aria-disabled");
      bundle.title = "Open the matching series in Specification Search";
    } else {
      bundle.removeAttribute("href");
      bundle.setAttribute("aria-disabled", "true");
      bundle.title = "Matching series unavailable. Reload the page to retry.";
    }
  }

  async showLegacySeries(row, chip) {
    const detail = row.querySelector(".series-detail");
    if (detail.hidden || detail.activeChip === chip) return;
    detail.activeChip = chip;
    const isCurrent = () => detail.isConnected && !detail.hidden && detail.activeChip === chip;
    const family = chip.textContent.trim();
    if (family === customCoilsFamily) {
      this.setImage(row, null);
      const dimensions = this.renderDimensions(detail, searchLink("Technical Support", technicalSupport));
      dimensions.textContent = "Catalog dimensions unavailable";
      return;
    }
    const dimensions = this.renderDimensions(detail);
    try {
      const { families } = await this.catalog.selections();
      if (!isCurrent()) return;
      const candidates = families[family] ?? [];
      this.loadDimensions(detail, candidates, isCurrent);
      const photo = await this.firstCatalogPhoto(candidates.slice(0, 3));
      if (isCurrent()) this.setImage(row, photo);
    } catch {
      if (isCurrent()) dimensions.textContent = "Catalog dimensions unavailable";
    }
  }

  renderDimensions(detail, actions) {
    detail.setAttribute("aria-label", "Series dimensions");
    const heading = document.createElement("strong");
    heading.textContent = "Dimensions Range : LWH(mm)";
    const dimensions = document.createElement("span");
    dimensions.dataset.dimensionRange = "";
    dimensions.textContent = "Loading dimensions…";
    dimensions.title = "Minimum and maximum for each dimension across catalog parts";
    detail.replaceChildren(heading, dimensions);
    if (actions) detail.append(actions);
    return dimensions;
  }

  loadDimensions(detail, selections, isCurrent, series) {
    const href = exactSearchHref(selections);
    const actions = document.createElement("div");
    if (href) actions.append(searchLink("Search compatible products", href));
    if (series?.datasheet) {
      if (href) actions.append(document.createElement("br"));
      const datasheet = document.createElement("a");
      datasheet.href = series.datasheet;
      datasheet.target = "_blank";
      datasheet.rel = "noopener";
      datasheet.textContent = "Series datasheet";
      actions.append(datasheet);
    }
    const dimensions = this.renderDimensions(detail, actions);
    void this.catalog.range(selections).catch(() => null).then((range) => {
      if (isCurrent()) dimensions.textContent = range || "Catalog dimensions unavailable";
    });
  }

  setImage(row, series) {
    const container = row.querySelector("[data-market-series-image]");
    if (!container) return;
    const source = typeof series?.image === "string"
      && series.image.startsWith("/api/media/public.php?") ? series.image : "";
    if (container.dataset.image === source) return;
    const fallback = () => {
      container.dataset.image = "";
      container.classList.remove("has-catalog-photo");
      container.textContent = "Product image unavailable";
    };
    if (!source) {
      fallback();
      return;
    }
    const image = document.createElement("img");
    image.alt = series.name ? series.name + " product photo" : "Catalog product photo";
    image.loading = "lazy";
    image.addEventListener(
      "error",
      () => {
        if (container.firstElementChild === image) fallback();
      },
      { once: true },
    );
    container.dataset.image = source;
    container.classList.add("has-catalog-photo");
    image.src = source;
    container.replaceChildren(image);
  }

  restoreSeries(row) {
    const pinned = row.querySelector("[data-series-path].is-selected");
    if (pinned) void this.showSeries(pinned);
    else {
      this.hideSeries(row);
      const chip = row.querySelector("[data-series-path]");
      if (!chip) return;
      void this.catalog.read(chip.dataset.seriesPath).catch(() => null).then((series) => {
        if (row.isConnected && row.querySelector(".series-detail").hidden) this.setImage(row, series);
      });
    }
  }

  hideSeries(row) {
    const detail = row.querySelector(".series-detail");
    detail.hidden = true;
    delete detail.dataset.activeSeries;
    row.querySelectorAll("[data-series-path]").forEach((chip) => {
      chip.classList.remove("is-active");
      chip.setAttribute("aria-expanded", "false");
    });
  }

  async showSeries(chip, retry = false) {
    const row = chip.closest(".mapping-row");
    const detail = row.querySelector(".series-detail");
    const path = chip.dataset.seriesPath;
    if (!retry && !detail.hidden && detail.dataset.activeSeries === path) return;

    row.querySelectorAll("[data-series-path]").forEach((item) => {
      item.classList.toggle("is-active", item === chip);
      item.setAttribute("aria-expanded", String(item === chip));
    });
    detail.dataset.activeSeries = path;
    detail.hidden = false;
    detail.textContent = "Loading series information…";
    const isCurrent = () =>
      detail.isConnected && !detail.hidden && detail.dataset.activeSeries === path;

    try {
      const [{ byPath }, series] = await Promise.all([
        this.catalog.selections(),
        this.catalog.read(path).catch(() => null),
      ]);
      if (!isCurrent()) return;
      this.setImage(row, series);
      const selection = byPath.get(path);
      this.loadDimensions(detail, selection ? [selection] : [], isCurrent, series);
    } catch {
      if (!isCurrent()) return;
      const retryButton = document.createElement("button");
      retryButton.type = "button";
      retryButton.className = "series-chip";
      retryButton.dataset.retrySeries = "";
      retryButton.textContent = "Retry";
      detail.replaceChildren("Series information is temporarily unavailable.", retryButton);
    }
  }

  setCard(card, open) {
    const panel = card.querySelector(".subapp-panel");
    card.classList.toggle("is-open", open);
    panel.classList.toggle("is-open", open);
    panel.hidden = !open;
    card.querySelector(".subapp-trigger").setAttribute("aria-expanded", String(open));
    const icon = card.querySelector(".accordion-icon");
    icon.textContent = open ? "−" : "+";
    icon.setAttribute("aria-expanded", String(open));
  }

  handleKeys(event) {
    const tab = event.target.closest(".system-tab-btn");
    if (tab) {
      const tabs = [...this.root.querySelectorAll(".system-tab-btn")];
      const index = tabs.indexOf(tab);
      const offsets = { ArrowRight: 1, ArrowLeft: -1 };
      const next =
        event.key === "Home"
          ? tabs[0]
          : event.key === "End"
            ? tabs[tabs.length - 1]
            : offsets[event.key]
              ? tabs[(index + offsets[event.key] + tabs.length) % tabs.length]
              : null;
      if (next) {
        event.preventDefault();
        this.activate(next);
        next.focus();
      }
    }
    const detail = event.target.closest(".mapping-row")?.querySelector(".series-detail");
    if (detail && !detail.hidden && event.key === "Escape") {
      const row = detail.closest(".mapping-row");
      const chip = row.querySelector(".series-chip.is-active");
      chip?.classList.remove("is-selected");
      chip?.focus();
      this.hideSeries(row);
    }
  }

  handleClick(event) {
    const tab = event.target.closest(".system-tab-btn");
    if (tab) {
      this.activate(tab);
      return;
    }

    const hotspot = event.target.closest("[data-open-card]");
    if (hotspot) {
      const card = document.getElementById(hotspot.dataset.openCard);
      if (!card || !hotspot.closest(".system-panel").contains(card)) return;
      event.preventDefault();
      this.setCard(card, true);
      card.querySelector(".subapp-trigger").focus({ preventScroll: true });
      card.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
      return;
    }

    const toolbar = event.target.closest(".show-all-btn, .collapse-all-btn");
    if (toolbar) {
      toolbar
        .closest(".system-panel")
        .querySelectorAll("[data-subapp-card]")
        .forEach((card) => this.setCard(card, toolbar.classList.contains("show-all-btn")));
      return;
    }

    const toggle = event.target.closest(".subapp-trigger, .accordion-icon");
    if (toggle) {
      const card = toggle.closest("[data-subapp-card]");
      this.setCard(card, !card.classList.contains("is-open"));
      return;
    }

    const chip = event.target.closest("[data-series-path]");
    if (chip) {
      const row = chip.closest(".mapping-row");
      const select = !chip.classList.contains("is-selected");
      row
        .querySelectorAll("[data-series-path]")
        .forEach((item) => item.classList.toggle("is-selected", item === chip && select));
      if (select) void this.showSeries(chip);
      else this.hideSeries(row);
      return;
    }

    const retry = event.target.closest("[data-retry-series]");
    if (retry) {
      const active = retry.closest(".mapping-row").querySelector(".series-chip.is-active");
      if (active) {
        active.focus();
        void this.showSeries(active, true);
      }
    }
  }
}
