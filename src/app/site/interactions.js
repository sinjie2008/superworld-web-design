import { newsStateFromSearch, newsUrl, queryNews } from "../news-catalog.js";
import { MobileNavigation } from "./mobile-navigation.js";
import { renderNewsCategoryOptions, renderNewsResults, renderNewsYearOptions } from "./pages.js";

const COMMUNICATION_SYSTEM_ORDER = Object.freeze(["server", "router", "settopbox"]);

class CarouselWidget {
  constructor(root) {
    this.root = root;
    this.track = root.querySelector(".carousel-track");
    this.windowElement = root.querySelector(".carousel-window");
    this.slides = [...root.querySelectorAll(".slide")];
    this.dots = root.querySelector(".carousel-dots");
    this.configuredVisible = 1;
    this.index = 0;
    this.timer = 0;
    this.abortController = null;
    this.mounted = false;
    this.handlePrevious = () => this.move(-1);
    this.handleNext = () => this.move(1);
    this.handleDots = this.handleDots.bind(this);
    this.update = this.update.bind(this);
    this.trackObserver = null;
    this.swipeStart = null;
    this.suppressClick = false;
    this.pointerPaused = false;
  }

  visibleCount() {
    const cardWidth = this.slides[0]?.getBoundingClientRect().width || 0;
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    if (cardWidth && this.windowElement?.clientWidth) {
      return Math.max(1, Math.floor((this.windowElement.clientWidth + gap + 1) / (cardWidth + gap)));
    }
    if (window.innerWidth <= 560) return 1;
    if (window.innerWidth <= 820) return Math.min(2, this.configuredVisible);
    return this.configuredVisible;
  }

  maxIndex() {
    return Math.max(0, this.slides.length - this.visibleCount());
  }

  renderDots() {
    if (!this.dots) return;
    const count = this.maxIndex() + 1;
    if (this.dots.children.length !== count) {
      this.dots.innerHTML = Array.from(
        { length: count },
        (_, index) => `<button class="carousel-dot" type="button" data-dot="${index}" aria-label="Go to slide ${index + 1}"></button>`,
      ).join("");
    }
    [...this.dots.children].forEach((button, index) => {
      button.classList.toggle("is-active", index === this.index);
      button.setAttribute("aria-pressed", String(index === this.index));
    });
  }

  update() {
    if (!this.mounted || !this.root.isConnected || !this.windowElement) return;
    this.index = Math.min(this.index, this.maxIndex());
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    const cardWidth = this.slides[0]?.getBoundingClientRect().width || 0;
    const maximum = Math.max(0, this.track.scrollWidth - this.windowElement.clientWidth);
    const offset = Math.min(this.index * (cardWidth + gap), maximum);
    // Full-width home slides have no gap. A percentage stays aligned even
    // when a scrollbar, viewport resize, or device rotation changes the width.
    this.track.style.transform = this.root.dataset.carousel === "home-hero"
      ? `translateX(-${this.index * 100}%)`
      : `translateX(-${offset}px)`;
    const previous = this.root.querySelector("[data-prev]");
    const next = this.root.querySelector("[data-next]");
    if (previous) previous.disabled = this.index === 0;
    if (next) next.disabled = this.index === this.maxIndex();
    this.renderDots();
    if (this.root.dataset.carousel === "home-hero") {
      this.slides.forEach((slide, index) => {
        const link = slide.querySelector("[data-home-hero-cta]");
        if (!link) return;
        const active = index === this.index;
        link.tabIndex = active ? 0 : -1;
        if (active) link.removeAttribute("aria-hidden");
        else link.setAttribute("aria-hidden", "true");
      });
    }
  }

  move(delta, loop = false) {
    if (!this.mounted) return;
    const count = this.maxIndex() + 1;
    const next = this.index + delta;
    this.index = loop ? (next + count) % count : Math.max(0, Math.min(next, count - 1));
    this.update();
  }

  startAuto() {
    window.clearInterval(this.timer);
    this.timer = 0;
    if (
      !this.mounted ||
      this.root.dataset.autoplay === "false" ||
      this.reducedMotion.matches ||
      this.pointerPaused ||
      document.hidden ||
      this.root.contains(document.activeElement) ||
      this.maxIndex() === 0
    ) return;
    this.timer = window.setInterval(() => this.move(1, true), 4500);
  }

  handleDots(event) {
    const button = event.target.closest("[data-dot]");
    if (!button) return;
    this.index = Number(button.dataset.dot);
    this.update();
  }

  mount() {
    if (this.mounted || !this.track || this.slides.length < 2) return this;
    this.mounted = true;
    this.configuredVisible = Number(this.root.style.getPropertyValue("--visible"))
      || Number(getComputedStyle(this.root).getPropertyValue("--visible")) || 1;
    this.abortController = new AbortController();
    const options = { signal: this.abortController.signal };
    this.root.querySelector("[data-prev]")?.addEventListener("click", this.handlePrevious, options);
    this.root.querySelector("[data-next]")?.addEventListener("click", this.handleNext, options);
    this.dots?.addEventListener("click", this.handleDots, options);
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.root.addEventListener("pointerenter", () => {
      this.pointerPaused = true;
      this.startAuto();
    }, options);
    this.root.addEventListener("pointerleave", () => {
      this.pointerPaused = false;
      this.startAuto();
    }, options);
    this.root.addEventListener("focusin", () => this.startAuto(), options);
    this.root.addEventListener("focusout", (event) => {
      if (!this.root.contains(event.relatedTarget)) window.queueMicrotask(() => this.startAuto());
    }, options);
    this.reducedMotion.addEventListener("change", () => this.startAuto(), options);
    document.addEventListener("visibilitychange", () => this.startAuto(), options);
    this.windowElement.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch") return;
      this.swipeStart = { x: event.clientX, y: event.clientY };
    }, options);
    this.windowElement.addEventListener("pointerup", (event) => {
      const start = this.swipeStart;
      this.swipeStart = null;
      if (!start) return;
      const distance = event.clientX - start.x;
      if (Math.abs(distance) > 48 && Math.abs(distance) > Math.abs(event.clientY - start.y) * 1.3) {
        this.suppressClick = true;
        this.move(distance < 0 ? 1 : -1);
      }
    }, options);
    this.windowElement.addEventListener("pointercancel", () => { this.swipeStart = null; }, options);
    this.windowElement.addEventListener("click", (event) => {
      if (!this.suppressClick) return;
      this.suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, { ...options, capture: true });
    this.trackObserver = new MutationObserver(() => {
      this.slides = [...this.track.querySelectorAll(".slide")];
      this.index = 0;
      this.update();
      this.startAuto();
    });
    this.trackObserver.observe(this.track, { childList: true });
    window.addEventListener("resize", () => { this.update(); this.startAuto(); }, {
      passive: true,
      signal: this.abortController.signal,
    });
    this.update();
    this.startAuto();
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.mounted = false;
    window.clearInterval(this.timer);
    this.timer = 0;
    this.abortController?.abort();
    this.trackObserver?.disconnect();
    this.trackObserver = null;
    this.abortController = null;
    return this;
  }
}

class CarouselController {
  constructor() {
    this.widgets = [];
    this.mounted = false;
  }

  initialize() {
    if (this.mounted) return this;
    this.mounted = true;
    this.widgets = [...document.querySelectorAll("[data-carousel]:not(.company-product-carousel)")]
      .map((root) => new CarouselWidget(root))
      .filter((widget) => widget.track && widget.slides.length > 1);
    this.widgets.forEach((widget) => widget.mount());
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.widgets.forEach((widget) => widget.destroy());
    this.widgets = [];
    this.mounted = false;
    return this;
  }
}

class CommunicationController {
  constructor(context) {
    Object.assign(this, context);
    this.communicationSystemOrder = COMMUNICATION_SYSTEM_ORDER;
    this.cleanups = [];
    this.timers = [];
    this.mounted = false;
  }

  setupCommunicationSystemTabs() {
    const { communicationSystemOrder, navigate } = this;
    const root = document.querySelector("#systemTabsRoot:not([data-market-systems])");
    if (!root || root.dataset.systemTabsReady === "true") return;
    root.dataset.systemTabsReady = "true";
    this.cleanups.push(this.marketApplications.mountLegacy(root));
    const hasSystemTabs = Boolean(root.querySelector(".system-tabs-nav"));
    const renderSeriesDetail = (row, activeChip) => {
      row.querySelectorAll(".series-chip").forEach((chip) => {
        chip.classList.toggle("is-active", chip === activeChip);
        chip.setAttribute("aria-expanded", String(chip === activeChip));
      });
      const detail = row.querySelector(".series-detail");
      if (!detail) return;
      detail.hidden = !activeChip;
      if (activeChip) void this.marketApplications.showLegacySeries(row, activeChip);
      else {
        delete detail.activeChip;
        this.marketApplications.restoreLegacyPhoto(row);
      }
    };
    const setCardState = (card, open) => {
      const panel = card.querySelector(".subapp-panel");
      const trigger = card.querySelector(".subapp-trigger");
      const icon = card.querySelector(".accordion-icon");
      card.classList.toggle("is-open", open);
      panel?.classList.toggle("is-open", open);
      if (panel) panel.hidden = !open;
      trigger?.setAttribute("aria-expanded", String(open));
      if (icon) icon.textContent = open ? "−" : "+";
    };
    const activateSystem = (system, updateQuery = false) => {
      root.querySelectorAll(".system-tab-btn").forEach((button) => {
        const active = button.dataset.system === system;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", String(active));
      });
      root.querySelectorAll(".system-panel").forEach((panel) => {
        const active = panel.dataset.systemPanel === system;
        panel.classList.toggle("active", active);
        panel.hidden = !active;
      });
      if (updateQuery) {
        const params = new URLSearchParams(location.search);
        params.set("system", system);
        const nextUrl = `${location.pathname}?${params}${location.hash}`;
        if (nextUrl !== `${location.pathname}${location.search}${location.hash}`)
          history.pushState({}, "", nextUrl);
      }
    };
    if (hasSystemTabs) {
      const requestedSystem = new URLSearchParams(location.search).get("system");
      const initialSystem = communicationSystemOrder.includes(requestedSystem)
        ? requestedSystem
        : "server";
      activateSystem(initialSystem);
      if (requestedSystem !== initialSystem) {
        const params = new URLSearchParams(location.search);
        params.set("system", initialSystem);
        history.replaceState({}, "", `${location.pathname}?${params}${location.hash}`);
      }
    } else {
      const params = new URLSearchParams(location.search);
      const requestedApplication = params.get("application");
      const requestedCard = requestedApplication
        ? document.getElementById(`automotive-${requestedApplication}`)
        : null;
      const validCard = Boolean(
        requestedCard && root.contains(requestedCard) && requestedCard.matches(".subapp-card"),
      );
      if (validCard) {
        root
          .querySelectorAll(".subapp-card")
          .forEach((card) => setCardState(card, card === requestedCard));
        requestAnimationFrame(() =>
          requestedCard.scrollIntoView({ behavior: "instant", block: "start" }),
        );
      }
      const hadSystem = params.has("system");
      const removedInvalidApplication = Boolean(requestedApplication && !validCard);
      params.delete("system");
      if (removedInvalidApplication) params.delete("application");
      if (hadSystem || removedInvalidApplication) {
        const query = params.toString();
        history.replaceState(
          {},
          "",
          `${location.pathname}${query ? `?${query}` : ""}${location.hash}`,
        );
      }
    }
    root.querySelectorAll(".mapping-row").forEach((row) => {
      const restorePinnedDetail = () =>
        renderSeriesDetail(row, row.querySelector(".series-chip.is-selected"));
      row.addEventListener("pointerover", (event) => {
        const chip = event.target.closest(".series-chip");
        if (chip) renderSeriesDetail(row, chip);
      });
      row.addEventListener("pointerleave", restorePinnedDetail);
      row.addEventListener("focusin", (event) => {
        const chip = event.target.closest(".series-chip");
        if (chip) renderSeriesDetail(row, chip);
      });
      row.addEventListener("focusout", (event) => {
        if (!row.contains(event.relatedTarget)) restorePinnedDetail();
      });
    });
    root.addEventListener("click", (event) => {
      const seriesChip = event.target.closest(".series-chip");
      if (seriesChip) {
        const row = seriesChip.closest(".mapping-row");
        const selected = !seriesChip.classList.contains("is-selected");
        row
          .querySelectorAll(".series-chip")
          .forEach((chip) => chip.classList.remove("is-selected"));
        if (selected) seriesChip.classList.add("is-selected");
        renderSeriesDetail(row, selected ? seriesChip : null);
        return;
      }
      const tab = event.target.closest(".system-tab-btn");
      if (tab) {
        activateSystem(tab.dataset.system, true);
        return;
      }
      const hotspot = event.target.closest("[data-open-card]");
      if (hotspot) {
        event.preventDefault();
        const panel = hotspot.closest(".system-panel");
        const card = panel?.querySelector(`#${hotspot.dataset.openCard}`);
        if (card) {
          setCardState(card, true);
          card.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }
      const toggle = event.target.closest(".subapp-trigger,.accordion-icon");
      if (toggle) {
        event.preventDefault();
        const card = toggle.closest(".subapp-card");
        if (card) setCardState(card, !card.classList.contains("is-open"));
        return;
      }
      const showAll = event.target.closest(".show-all-btn");
      if (showAll) {
        showAll
          .closest(".system-panel")
          ?.querySelectorAll(".subapp-card")
          .forEach((card) => setCardState(card, true));
        return;
      }
      const collapseAll = event.target.closest(".collapse-all-btn");
      if (collapseAll)
        collapseAll
          .closest(".system-panel")
          ?.querySelectorAll(".subapp-card")
          .forEach((card) => setCardState(card, false));
    });
  }

  initialize() {
    if (this.mounted) return this;
    this.mounted = true;
    this.setupCommunicationSystemTabs();
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.mounted = false;
    this.timers.forEach((timer) => window.clearInterval(timer));
    this.timers = [];
    this.cleanups
      .splice(0)
      .reverse()
      .forEach((cleanup) => cleanup());
    return this;
  }
}

class MegaNewsSliderWidget {
  constructor(root) {
    this.root = root;
    this.windowElement = root.querySelector(".mega-news-window");
    this.track = root.querySelector(".mega-news-track");
    this.slides = [...root.querySelectorAll(".mega-news-card")];
    this.index = 0;
    this.abortController = null;
    this.mounted = false;
    this.handlePrevious = () => this.move(-1);
    this.handleNext = () => this.move(1);
    this.update = this.update.bind(this);
  }

  visibleCount() {
    return window.innerWidth <= 560 ? 1 : 2;
  }

  maxIndex() {
    return Math.max(0, this.slides.length - this.visibleCount());
  }

  update() {
    if (!this.mounted || !this.root.isConnected) return;
    this.index = Math.min(this.index, this.maxIndex());
    const gap = 22;
    const visible = this.visibleCount();
    const cardWidth = (this.windowElement.clientWidth - gap * (visible - 1)) / visible;
    this.slides.forEach((slide) => (slide.style.flexBasis = `${cardWidth}px`));
    this.track.style.transform = `translateX(-${this.index * (cardWidth + gap)}px)`;
  }

  move(delta) {
    this.index += delta;
    if (this.index > this.maxIndex()) this.index = 0;
    if (this.index < 0) this.index = this.maxIndex();
    this.update();
  }

  mount() {
    if (this.mounted || !this.windowElement || !this.track) return this;
    this.mounted = true;
    this.abortController = new AbortController();
    const options = { signal: this.abortController.signal };
    this.root
      .querySelector("[data-mega-news-prev]")
      ?.addEventListener("click", this.handlePrevious, options);
    this.root
      .querySelector("[data-mega-news-next]")
      ?.addEventListener("click", this.handleNext, options);
    this.root.addEventListener("mega:open", this.update, options);
    window.addEventListener("resize", this.update, {
      passive: true,
      signal: this.abortController.signal,
    });
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.abortController?.abort();
    this.abortController = null;
    this.mounted = false;
    return this;
  }
}

class HeaderController {
  constructor(treeStore) {
    this.treeStore = treeStore;
    this.cleanups = [];
    this.timers = [];
    this.sliders = [];
    this.mounted = false;
  }

  setupHeaderNavigation() {
    const state = this;
    const header = document.querySelector(".site-header");
    if (!header) return;
    const buttons = [...header.querySelectorAll("[data-menu]")];
    const abortController = new AbortController();
    const options = { signal: abortController.signal };
    state.cleanups.push(() => abortController.abort());
    header.classList.toggle("is-overlay", Boolean(document.querySelector(".home-page")));
    const syncHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
      document.getElementById("app")?.style.setProperty("--site-header-height", `${header.getBoundingClientRect().height}px`);
    };
    window.addEventListener("scroll", syncHeader, { ...options, passive: true });
    const headerObserver = new ResizeObserver(syncHeader);
    headerObserver.observe(header);
    state.cleanups.push(() => headerObserver.disconnect());
    const syncMenuSurface = () => header.classList.toggle("has-open-menu",
      buttons.some(button => button.getAttribute("aria-expanded") === "true"));
    const closeMegaPanels = () => {
      header.querySelectorAll(".mega-panel").forEach((panel) => panel.classList.remove("is-open"));
      buttons.forEach((button) => button.setAttribute("aria-expanded", "false"));
      syncMenuSurface();
    };
    const mobileNavigation = new MobileNavigation(header, closeMegaPanels, this.treeStore);
    mobileNavigation.initialize();
    state.cleanups.push(() => mobileNavigation.destroy());
    buttons.forEach((btn) => {
      const panel = header.querySelector(`[data-panel="${btn.dataset.menu}"]`);
      if (panel) {
        panel.id = `header-menu-${btn.dataset.menu}`;
        btn.setAttribute("aria-controls", panel.id);
        btn.setAttribute("aria-expanded", "false");
      }
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasOpen = panel?.classList.contains("is-open");
        closeMegaPanels();
        if (panel && !wasOpen) {
          panel.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          syncMenuSurface();
          panel
            .querySelector("[data-mega-news-slider]")
            ?.dispatchEvent(new CustomEvent("mega:open"));
        }
      }, options);
    });
    document.addEventListener("click", (event) => {
      if (!header.contains(event.target)) closeMegaPanels();
    }, options);
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const expandedButton = buttons.find((button) => button.getAttribute("aria-expanded") === "true");
      if (expandedButton) {
        closeMegaPanels();
        expandedButton.focus();
      }
    }, options);
    syncHeader();
    this.sliders = [...document.querySelectorAll("[data-mega-news-slider]")].map(
      (root) => new MegaNewsSliderWidget(root),
    );
    this.sliders.forEach((slider) => slider.mount());
    document.querySelectorAll("[data-language]").forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        alert(
          `${a.dataset.language} is shown as a wireframe option. Translation will be added in the content phase.`,
        );
      }, options),
    );
  }

  initialize() {
    if (this.mounted) return this;
    this.mounted = true;
    this.setupHeaderNavigation();
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.mounted = false;
    this.sliders.forEach((slider) => slider.destroy());
    this.sliders = [];
    this.timers.forEach((timer) => window.clearInterval(timer));
    this.timers = [];
    this.cleanups
      .splice(0)
      .reverse()
      .forEach((cleanup) => cleanup());
    return this;
  }
}

class GeneralPageController {
  constructor() {
    this.cleanups = [];
    this.timers = [];
    this.mounted = false;
  }

  setupMarketCards() {
    const marketAllButton = document.querySelector("[data-market-all]");
    const syncMarketAllLabel = () => {
      if (marketAllButton) {
        const cards = [...document.querySelectorAll(".market-card")];
        marketAllButton.textContent =
          cards.length && cards.every((card) => card.classList.contains("is-open"))
            ? "Collapse All"
            : "View All";
      }
    };
    const setMarketCardState = (card, open) => {
      card.classList.toggle("is-open", open);
      card
        .querySelectorAll(".market-toggle,.market-state-toggle")
        .forEach((control) => control.setAttribute("aria-expanded", String(open)));
      const name = card.querySelector(".market-summary h3")?.textContent || "market";
      card
        .querySelector(".market-state-toggle")
        ?.setAttribute("aria-label", `${open ? "Close" : "Open"} ${name} details`);
    };
    marketAllButton?.addEventListener("click", () => {
      const cards = [...document.querySelectorAll(".market-card")];
      const allOpen = cards.every((c) => c.classList.contains("is-open"));
      cards.forEach((card) => setMarketCardState(card, !allOpen));
      syncMarketAllLabel();
    });
    document.querySelectorAll(".market-toggle,.market-state-toggle").forEach((btn) =>
      btn.addEventListener("click", () => {
        const card = btn.closest(".market-card");
        setMarketCardState(card, !card.classList.contains("is-open"));
        syncMarketAllLabel();
      }),
    );
    document.querySelectorAll("[data-market-card]").forEach((card) => {
      const input = card.querySelector("[data-market-search]");
      const action = card.querySelector("[data-market-search-action]");
      const items = [...card.querySelectorAll("[data-market-item]")];
      const empty = card.querySelector("[data-market-no-results]");
      const applyMarketSearch = () => {
        const query = input.value.trim().toLowerCase();
        let visibleCount = 0;
        items.forEach((item) => {
          const visible = !query || item.textContent.toLowerCase().includes(query);
          item.hidden = !visible;
          if (visible) visibleCount += 1;
        });
        action.classList.toggle("is-clear", Boolean(query));
        action.setAttribute(
          "aria-label",
          query
            ? `Clear ${card.querySelector(".market-summary h3")?.textContent || "market"} search`
            : `Focus ${card.querySelector(".market-summary h3")?.textContent || "market"} search`,
        );
        if (empty) empty.hidden = visibleCount !== 0;
      };
      input?.addEventListener("input", applyMarketSearch);
      input?.addEventListener("search", applyMarketSearch);
      action?.addEventListener("click", () => {
        if (input.value) {
          input.value = "";
          applyMarketSearch();
        }
        input.focus();
      });
      applyMarketSearch();
    });
  }

  setupAnchorNavigation() {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    this.cleanups.push(() => controller.abort());
    document.querySelectorAll(".anchor-nav").forEach((nav) => {
      const track = nav.querySelector(".anchor-nav-track");
      if (!track) return;
      const previous = nav.querySelector("[data-anchor-prev]");
      const next = nav.querySelector("[data-anchor-next]");
      const compactOnly = nav.hasAttribute("data-anchor-compact-only");
      const tracksSections = () => !compactOnly || track.clientWidth > 0;
      const linksAndSections = () => [...track.querySelectorAll('a[href^="#"]')].flatMap(link => {
        let target;
        try { target = document.getElementById(decodeURIComponent(link.hash.slice(1))); } catch { return []; }
        return target && target.getClientRects().length ? [{ link, target }] : [];
      });
      const centeredScrollLeft = (link) => {
        const bounds = link.getBoundingClientRect();
        const viewport = track.getBoundingClientRect();
        return track.scrollLeft + bounds.left + bounds.width / 2 - viewport.left - viewport.width / 2;
      };
      const revealLink = (link) => {
        if (!link || track.scrollWidth <= track.clientWidth) return;
        const left = centeredScrollLeft(link);
        if (Math.abs(left - track.scrollLeft) > 1) track.scrollTo({ left, behavior: "instant" });
      };
      let activeLink = null;
      const setActive = (active, forceReveal = false) => {
        const changed = activeLink !== active;
        activeLink = active;
        track.querySelectorAll("a").forEach(link => {
          const selected = link === active;
          link.classList.toggle("is-active", selected);
          if (selected) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
        if (changed || forceReveal) revealLink(active);
      };
      const syncActive = (forceReveal = false) => {
        if (!tracksSections()) {
          if (activeLink) setActive(null);
          return;
        }
        const entries = linksAndSections();
        if (!entries.length) return;
        const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
        const line = headerHeight + nav.getBoundingClientRect().height + 32;
        let active = entries[0].link;
        entries.forEach(({ link, target }) => {
          if (target.getBoundingClientRect().top <= line) active = link;
        });
        setActive(active, forceReveal);
      };
      const sync = () => {
        const maximum = track.scrollWidth - track.clientWidth;
        if (previous) previous.disabled = track.scrollLeft <= 1;
        if (next) next.disabled = track.scrollLeft >= maximum - 1;
      };
      const advance = (direction) => {
        const current = track.scrollLeft;
        const centers = [...track.querySelectorAll("a")].map(centeredScrollLeft);
        const target = direction > 0
          ? centers.find((left) => left > current + 1)
          : centers.reverse().find((left) => left < current - 1);
        if (target !== undefined) track.scrollTo({ left: target, behavior: "instant" });
        sync();
      };
      previous?.addEventListener("click", () => advance(-1), options);
      next?.addEventListener("click", () => advance(1), options);
      track.addEventListener("scroll", sync, options);
      window.addEventListener("resize", sync, options);
      let frame = 0;
      window.addEventListener("scroll", () => {
        if (!frame) frame = window.requestAnimationFrame(() => { frame = 0; syncActive(); });
      }, { ...options, passive: true });
      window.addEventListener("resize", () => syncActive(true), options);
      nav.addEventListener("click", (event) => {
        if (
          !tracksSections() || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
        ) return;
        const link = event.target.closest('.anchor-nav-track a[href^="#"]');
        const entry = linksAndSections().find(item => item.link === link);
        if (!entry) return;
        event.preventDefault();
        const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
        const top = entry.target.getBoundingClientRect().top + window.scrollY - headerHeight - nav.getBoundingClientRect().height - 16;
        window.scrollTo({ top: Math.max(0, top), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        if (location.hash !== link.hash) history.pushState(history.state, "", `${location.pathname}${location.search}${link.hash}`);
        setActive(link, true);
      }, options);
      const observer = new MutationObserver(() => { sync(); syncActive(); });
      observer.observe(track, { childList: true, subtree: true });
      this.cleanups.push(() => { observer.disconnect(); window.cancelAnimationFrame(frame); });
      track.addEventListener("focusin", (event) => {
        const link = event.target.closest("a");
        if (!link) return;
        revealLink(link);
      }, options);
      sync();
      syncActive();
    });
  }

  setupLocationNavigation() {
    const track = document.querySelector("#location-category-filters");
    const previous = document.querySelector("[data-location-prev]");
    const next = document.querySelector("[data-location-next]");
    if (!track || !previous || !next) return;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const sync = () => {
      previous.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
    };
    const advance = direction => track.scrollBy({ left: direction * Math.max(160, track.clientWidth * .75), behavior: "smooth" });
    previous.addEventListener("click", () => advance(-1), options);
    next.addEventListener("click", () => advance(1), options);
    track.addEventListener("scroll", sync, { ...options, passive: true });
    window.addEventListener("resize", sync, options);
    const observer = new ResizeObserver(sync);
    observer.observe(track);
    this.cleanups.push(() => { controller.abort(); observer.disconnect(); });
    sync();
  }

  setupGeneralControls() {
    document.querySelectorAll(".accordion-head").forEach((btn) =>
      btn.addEventListener("click", () => {
        const box = btn.closest(".accordion");
        box.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(box.classList.contains("is-open")));
        const symbol = btn.querySelector(".accordion-symbol");
        if (symbol) symbol.textContent = box.classList.contains("is-open") ? "−" : "+";
      }),
    );
    document.querySelectorAll("[data-accordion-all]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const open = btn.dataset.accordionAll === "open";
        document.querySelectorAll(".accordion").forEach((box) => {
          box.classList.toggle("is-open", open);
          box.querySelector(".accordion-head")?.setAttribute("aria-expanded", String(open));
          const s = box.querySelector(".accordion-symbol");
          if (s) s.textContent = open ? "−" : "+";
        });
      }),
    );
    document.querySelectorAll(".lab-tab").forEach((btn) =>
      btn.addEventListener("click", () => {
        document.querySelectorAll(".lab-tab").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
      }),
    );
    document
      .querySelectorAll("[data-scroll-target]")
      .forEach((btn) =>
        btn.addEventListener("click", () =>
          document.getElementById(btn.dataset.scrollTarget)?.scrollIntoView({ behavior: "smooth" }),
        ),
      );
    document.querySelectorAll(".category-check").forEach((c) =>
      c.addEventListener("change", () => {
        const count = document.querySelectorAll(".category-check:checked").length;
        const label = document.querySelector("[data-selected-count]");
        if (label) label.textContent = `${count} selected`;
      }),
    );
    document.querySelector("[data-clear-filters]")?.addEventListener("click", () => {
      document
        .querySelectorAll(".search-block input[type=checkbox]")
        .forEach((c) => (c.checked = false));
      const l = document.querySelector("[data-selected-count]");
      if (l) l.textContent = "0 selected";
    });
    document
      .querySelector("[data-spec-search]")
      ?.addEventListener("click", () =>
        alert("Wireframe search applied. The results table below represents the result state."),
      );
  }

  setupPagination() {
    document.querySelectorAll("[data-page]").forEach((btn) =>
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-page]").forEach((b) => {
          b.style.background = "#fff";
          b.style.color = "#111";
        });
        btn.style.background = "#111";
        btn.style.color = "#fff";
      }),
    );
  }

  initialize() {
    if (this.mounted) return this;
    this.mounted = true;
    this.setupMarketCards();
    this.setupGeneralControls();
    this.setupPagination();
    this.setupAnchorNavigation();
    this.setupLocationNavigation();
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.mounted = false;
    this.timers.forEach((timer) => window.clearInterval(timer));
    this.timers = [];
    this.cleanups
      .splice(0)
      .reverse()
      .forEach((cleanup) => cleanup());
    return this;
  }
}

class InquiryController {
  constructor(context) {
    Object.assign(this, context);
    this.cleanups = [];
    this.timers = [];
    this.mounted = false;
  }

  setupInquiryControls() {
    const { navigate, removeInquiryItem, routes, state } = this;
    document.querySelector("[data-cart-container]")?.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-remove]");
      if (remove) {
        removeInquiryItem(Number(remove.dataset.remove));
        return;
      }
      const button = event.target.closest("[data-qty]");
      if (!button) return;
      const index = Number(button.dataset.qty);
      const quantity = state.cart[index] + Number(button.dataset.delta);
      if (quantity <= 0) {
        removeInquiryItem(index);
        return;
      }
      state.cart[index] = quantity;
      button.parentElement.querySelector("output").value = quantity;
    });
    document.querySelector("[data-back]")?.addEventListener("click", () => history.back());
    document.querySelector("[data-inquiry-form]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      navigate(routes.thanks);
    });
  }

  initialize() {
    if (this.mounted) return this;
    this.mounted = true;
    this.setupInquiryControls();
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.mounted = false;
    this.timers.forEach((timer) => window.clearInterval(timer));
    this.timers = [];
    this.cleanups
      .splice(0)
      .reverse()
      .forEach((cleanup) => cleanup());
    return this;
  }
}

class SupportController {
  constructor(context) {
    Object.assign(this, context);
    this.cleanups = [];
    this.timers = [];
    this.mounted = false;
    this.supportLocationTimer = 0;
    this.supportLocationHoverPaused = false;
    this.supportLocationFocusPaused = false;
  }

  setupSupportControls() {
    const { navigate, render, routes } = this;
    const state = this;
    document.querySelector("[data-support-request-type]")?.addEventListener("change", (event) => {
      history.replaceState(
        {},
        "",
        `${routes.support}?type=${encodeURIComponent(event.currentTarget.value)}`,
      );
      render(false);
    });
    const supportCategory = document.querySelector("[data-support-category]");
    if (supportCategory) {
      const trigger = supportCategory.querySelector("[data-support-category-trigger]");
      const panel = supportCategory.querySelector("[data-support-category-panel]");
      const search = supportCategory.querySelector("[data-support-category-search]");
      const summary = supportCategory.querySelector("[data-support-category-summary]");
      const checkboxes = [
        ...supportCategory.querySelectorAll("[data-support-category-option] input[type=checkbox]"),
      ];
      const otherCheckbox = supportCategory.querySelector("[data-support-category-other]");
      const otherField = supportCategory.querySelector("[data-support-category-other-field]");
      const otherInput = supportCategory.querySelector("[data-support-category-other-input]");
      const setCategoryOpen = (open) => {
        panel.hidden = !open;
        trigger.setAttribute("aria-expanded", String(open));
        supportCategory.classList.toggle("is-open", open);
        if (open) window.requestAnimationFrame(() => search.focus());
      };
      const updateCategorySummary = () => {
        const selected = checkboxes.filter((input) => input.checked).map((input) => input.value);
        summary.textContent =
          selected.length === 0
            ? "Select product categories"
            : selected.length <= 2
              ? selected.join(", ")
              : `${selected.length} product categories selected`;
        const showOther = Boolean(otherCheckbox?.checked);
        if (otherField) otherField.hidden = !showOther;
        if (otherInput) {
          otherInput.disabled = !showOther;
          otherInput.required = showOther;
        }
        checkboxes.forEach((checkbox) => {
          const option = checkbox.closest("[data-support-category-option]");
          const detail = option?.querySelector("[data-support-category-detail]");
          const detailInput = option?.querySelector("[data-support-category-detail-input]");
          if (detail) detail.hidden = !checkbox.checked;
          if (detailInput) detailInput.disabled = !checkbox.checked;
        });
      };
      const filterCategories = () => {
        const query = search.value.trim().toLowerCase();
        let visible = 0;
        supportCategory.querySelectorAll("[data-support-category-group]").forEach((group) => {
          let groupVisible = 0;
          group.querySelectorAll("[data-support-category-option]").forEach((option) => {
            const show = !query || option.textContent.toLowerCase().includes(query);
            option.hidden = !show;
            if (show) {
              groupVisible += 1;
              visible += 1;
            }
          });
          group.hidden = groupVisible === 0;
        });
        const empty = supportCategory.querySelector("[data-support-category-empty]");
        if (empty) empty.hidden = visible !== 0;
      };
      const handleCategoryDocumentClick = (event) => {
        if (!supportCategory.contains(event.target)) setCategoryOpen(false);
      };
      trigger.addEventListener("click", () => setCategoryOpen(panel.hidden));
      search.addEventListener("input", filterCategories);
      supportCategory.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !panel.hidden) {
          event.preventDefault();
          setCategoryOpen(false);
          trigger.focus();
        }
      });
      checkboxes.forEach((checkbox) =>
        checkbox.addEventListener("change", () => {
          updateCategorySummary();
          if (checkbox === otherCheckbox && checkbox.checked) {
            setCategoryOpen(false);
            window.requestAnimationFrame(() => otherInput?.focus());
            return;
          }
          if (checkbox.checked)
            window.requestAnimationFrame(() =>
              checkbox
                .closest("[data-support-category-option]")
                ?.querySelector("[data-support-category-detail-input]")
                ?.focus(),
            );
        }),
      );
      document.addEventListener("click", handleCategoryDocumentClick);
      state.cleanups.push(() => document.removeEventListener("click", handleCategoryDocumentClick));
      updateCategorySummary();
      filterCategories();
    }
    const supportFile = document.querySelector("[data-support-file]");
    supportFile?.addEventListener("change", () => {
      const file = supportFile.files?.[0];
      const name = document.querySelector("[data-support-file-name]");
      const status = document.querySelector("[data-support-file-status]");
      if (file && file.size > 6 * 1024 * 1024) {
        supportFile.value = "";
        if (name) name.textContent = "No file selected";
        if (status) {
          status.textContent = "This file is larger than 6 MB. Please choose a smaller file.";
          status.classList.add("is-error");
        }
        return;
      }
      if (name) name.textContent = file?.name || "No file selected";
      if (status) {
        status.textContent = "Maximum allowed file size is 6 MB";
        status.classList.remove("is-error");
      }
    });
    document.querySelector("[data-support-form]")?.addEventListener("submit", (event) => {
      event.preventDefault();
      navigate(routes.thanks);
    });
    const supportLocationGrid = document.querySelector("[data-support-location-grid]");
    const supportLocationPrev = document.querySelector("[data-support-location-prev]");
    const supportLocationNext = document.querySelector("[data-support-location-next]");
    if (supportLocationGrid && supportLocationPrev && supportLocationNext) {
      const supportLocationCards = [
        ...supportLocationGrid.querySelectorAll("[data-support-location-card]"),
      ];
      const supportLocationSection = supportLocationGrid.closest(".support-locations");
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.supportLocationTimer = 0;
      this.supportLocationHoverPaused = false;
      this.supportLocationFocusPaused = false;
      const sliderMetrics = () => {
        const card = supportLocationCards[0];
        const gap = parseFloat(getComputedStyle(supportLocationGrid).columnGap) || 0;
        const step = (card?.getBoundingClientRect().width || supportLocationGrid.clientWidth) + gap;
        const visible = Math.max(1, Math.round((supportLocationGrid.clientWidth + gap) / step));
        const maxScroll = Math.max(
          0,
          supportLocationGrid.scrollWidth - supportLocationGrid.clientWidth,
        );
        return { step, visible, maxScroll };
      };
      const updateSupportLocationControls = () => {
        const { maxScroll } = sliderMetrics();
        supportLocationPrev.disabled = supportLocationGrid.scrollLeft <= 2;
        supportLocationNext.disabled = supportLocationGrid.scrollLeft >= maxScroll - 2;
      };
      const moveSupportLocations = (direction) => {
        if (!this.mounted || !supportLocationGrid.isConnected) return;
        const { step, maxScroll } = sliderMetrics();
        const atStart = supportLocationGrid.scrollLeft <= 2;
        const atEnd = supportLocationGrid.scrollLeft >= maxScroll - 2;
        if (direction > 0 && atEnd) {
          supportLocationGrid.scrollTo({ left: 0, behavior: "smooth" });
          return;
        }
        if (direction < 0 && atStart) {
          supportLocationGrid.scrollTo({ left: maxScroll, behavior: "smooth" });
          return;
        }
        supportLocationGrid.scrollBy({
          left: step * direction,
          behavior: "smooth",
        });
      };
      const stopSupportLocationAuto = () => {
        window.clearInterval(this.supportLocationTimer);
        this.supportLocationTimer = 0;
      };
      const startSupportLocationAuto = () => {
        stopSupportLocationAuto();
        if (
          !this.mounted ||
          reducedMotion ||
          this.supportLocationHoverPaused ||
          this.supportLocationFocusPaused ||
          document.hidden ||
          supportLocationCards.length < 2
        )
          return;
        this.supportLocationTimer = window.setInterval(() => moveSupportLocations(1), 4500);
      };
      const resetSupportLocationAuto = () => {
        stopSupportLocationAuto();
        startSupportLocationAuto();
      };
      const onSupportLocationScroll = () =>
        window.requestAnimationFrame(updateSupportLocationControls);
      const onSupportLocationResize = () => {
        updateSupportLocationControls();
        resetSupportLocationAuto();
      };
      const onSupportLocationPointerEnter = () => {
        this.supportLocationHoverPaused = true;
        stopSupportLocationAuto();
      };
      const onSupportLocationPointerLeave = () => {
        this.supportLocationHoverPaused = false;
        startSupportLocationAuto();
      };
      const onSupportLocationFocusIn = () => {
        this.supportLocationFocusPaused = true;
        stopSupportLocationAuto();
      };
      const onSupportLocationFocusOut = (event) => {
        if (supportLocationSection?.contains(event.relatedTarget)) return;
        this.supportLocationFocusPaused = false;
        startSupportLocationAuto();
      };
      const onSupportLocationVisibility = () => {
        if (document.hidden) stopSupportLocationAuto();
        else startSupportLocationAuto();
      };
      supportLocationPrev.addEventListener("click", () => {
        moveSupportLocations(-1);
        resetSupportLocationAuto();
      });
      supportLocationNext.addEventListener("click", () => {
        moveSupportLocations(1);
        resetSupportLocationAuto();
      });
      supportLocationGrid.addEventListener("scroll", onSupportLocationScroll, {
        passive: true,
      });
      supportLocationSection?.addEventListener("pointerenter", onSupportLocationPointerEnter);
      supportLocationSection?.addEventListener("pointerleave", onSupportLocationPointerLeave);
      supportLocationSection?.addEventListener("focusin", onSupportLocationFocusIn);
      supportLocationSection?.addEventListener("focusout", onSupportLocationFocusOut);
      document.addEventListener("visibilitychange", onSupportLocationVisibility);
      window.addEventListener("resize", onSupportLocationResize, {
        passive: true,
      });
      state.cleanups.push(() => {
        stopSupportLocationAuto();
        supportLocationGrid.removeEventListener("scroll", onSupportLocationScroll);
        supportLocationSection?.removeEventListener("pointerenter", onSupportLocationPointerEnter);
        supportLocationSection?.removeEventListener("pointerleave", onSupportLocationPointerLeave);
        supportLocationSection?.removeEventListener("focusin", onSupportLocationFocusIn);
        supportLocationSection?.removeEventListener("focusout", onSupportLocationFocusOut);
        document.removeEventListener("visibilitychange", onSupportLocationVisibility);
        window.removeEventListener("resize", onSupportLocationResize);
      });
      updateSupportLocationControls();
      startSupportLocationAuto();
    }
  }

  initialize() {
    if (this.mounted) return this;
    this.mounted = true;
    this.setupSupportControls();
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.mounted = false;
    this.timers.forEach((timer) => window.clearInterval(timer));
    this.timers = [];
    this.cleanups
      .splice(0)
      .reverse()
      .forEach((cleanup) => cleanup());
    return this;
  }
}

class LocationsController {
  constructor() {
    this.cleanups = [];
    this.timers = [];
    this.mounted = false;
    this.activeLocationFilter = "all";
  }

  locationCategoryFromQuery() {
    const category = new URLSearchParams(location.search).get("category");
    return ["office", "agent", "distributor"].includes(category) ? category : "all";
  }

  setupLocationFilters() {
    const locationSearch = document.querySelector("[data-location-search]");
    const locationFilterButtons = [...document.querySelectorAll("[data-location-filter]")];
    const locationGroups = [...document.querySelectorAll("[data-location-group]")];
    const locationCards = [...document.querySelectorAll("[data-location-groups] .location-card")];
    this.activeLocationFilter = this.locationCategoryFromQuery();
    const applyLocationFilters = () => {
      const query = locationSearch?.value.trim().toLowerCase() || "";
      let visibleCount = 0;
      locationCards.forEach((card) => {
        const typeMatches =
          this.activeLocationFilter === "all" ||
          card.dataset.locationType === this.activeLocationFilter;
        const searchMatches = !query || card.textContent.toLowerCase().includes(query);
        const visible = typeMatches && searchMatches;
        card.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      locationGroups.forEach((group) => {
        const hasVisibleCards = [...group.querySelectorAll(".location-card")].some(
          (card) => !card.hidden,
        );
        group.hidden = !hasVisibleCards;
      });
      const empty = document.querySelector("[data-location-empty]");
      if (empty) empty.hidden = visibleCount !== 0;
    };
    const updateLocationCategoryQuery = () => {
      const params = new URLSearchParams(location.search);
      if (this.activeLocationFilter === "all") params.delete("category");
      else params.set("category", this.activeLocationFilter);
      const query = params.toString();
      const nextUrl = `${location.pathname}${query ? `?${query}` : ""}${location.hash}`;
      const currentUrl = `${location.pathname}${location.search}${location.hash}`;
      if (nextUrl !== currentUrl) history.pushState({}, "", nextUrl);
    };
    locationSearch?.addEventListener("input", applyLocationFilters);
    locationFilterButtons.forEach((btn) =>
      btn.addEventListener("click", () => {
        this.activeLocationFilter = btn.dataset.locationFilter;
        locationFilterButtons.forEach((button) => {
          const active = button === btn;
          button.classList.toggle("is-active", active);
          button.setAttribute("aria-pressed", String(active));
        });
        updateLocationCategoryQuery();
        applyLocationFilters();
      }),
    );
    applyLocationFilters();
  }

  initialize() {
    if (this.mounted) return this;
    this.mounted = true;
    this.setupLocationFilters();
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.mounted = false;
    this.timers.forEach((timer) => window.clearInterval(timer));
    this.timers = [];
    this.cleanups
      .splice(0)
      .reverse()
      .forEach((cleanup) => cleanup());
    return this;
  }
}

class NewsEventFiltersController {
  constructor(context) {
    Object.assign(this, context);
    this.cleanups = [];
    this.timers = [];
    this.mounted = false;
    this.newsResult = null;
    this.newsFrame = 0;
  }

  revealNewsNavigation(link = this.newsActiveLink) {
    const track = this.newsTrack;
    if (!link || !track || track.scrollWidth <= track.clientWidth) return;
    const linkBounds = link.getBoundingClientRect();
    const trackBounds = track.getBoundingClientRect();
    const delta = linkBounds.left + linkBounds.width / 2 - trackBounds.left - trackBounds.width / 2;
    if (Math.abs(delta) > 1) track.scrollBy({ left: delta, behavior: "instant" });
  }

  syncNewsCategoryNavigation() {
    if (!this.newsTrack) return;
    const isCalendar = location.pathname.replace(/\/$/, "") === "/news/event-calendar";
    const group = isCalendar ? "events" : this.newsResult?.state.group || newsStateFromSearch(location.search).group;
    this.newsTrack.querySelectorAll("a").forEach((link) => {
      const targetGroup = newsStateFromSearch(new URL(link.href, location.href).search).group;
      const selected = targetGroup === group;
      link.classList.toggle("is-active", selected);
      if (selected) {
        link.setAttribute("aria-current", "page");
        this.newsActiveLink = link;
      }
      else link.removeAttribute("aria-current");
      if (!isCalendar) {
        link.setAttribute("href", newsUrl(location.search, { group: targetGroup, subcategory: "" }, { resetPage: true }) + location.hash);
      }
    });
    this.revealNewsNavigation();
  }

  setupNewsCategoryNavigation() {
    this.newsTrack = document.querySelector(".news-page .anchor-nav-track");
    if (!this.newsTrack) return;
    this.newsController = new AbortController();
    const options = { signal: this.newsController.signal };
    window.addEventListener("resize", () => {
      window.cancelAnimationFrame(this.newsFrame);
      this.newsFrame = window.requestAnimationFrame(() => {
        this.newsFrame = 0;
        this.revealNewsNavigation();
      });
    }, options);
    this.newsTrack.addEventListener("focusin", (event) => this.revealNewsNavigation(event.target.closest("a")), options);
    this.cleanups.push(() => {
      this.newsController.abort();
      window.cancelAnimationFrame(this.newsFrame);
      this.newsResult = null;
      this.newsTrack = null;
      this.newsActiveLink = null;
    });
    this.syncNewsCategoryNavigation();
  }

  revealNewsContent(element) {
    if (!element) return;
    const navigation = this.newsTrack?.closest(".anchor-nav");
    const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom || 0;
    const stickyTop = navigation ? parseFloat(getComputedStyle(navigation).top) || 0 : 0;
    const offset = Math.max(headerBottom, stickyTop) + (navigation?.offsetHeight || 0) + 16;
    window.scrollBy({ top: element.getBoundingClientRect().top - offset, behavior: "instant" });
  }

  updateNews(changes, { replace = false, resetPage = true, syncInput = true, focusPage = false } = {}) {
    const requested = newsUrl(location.search, changes, { resetPage });
    const search = new URL(requested, location.href).search;
    this.newsResult = queryNews(search);
    const href = newsUrl(search, this.newsResult.state) + location.hash;
    if (href !== location.pathname + location.search + location.hash) {
      history[replace ? "replaceState" : "pushState"](history.state, "", href);
    }
    this.newsType.innerHTML = renderNewsCategoryOptions(this.newsResult.state);
    this.newsYear.innerHTML = renderNewsYearOptions(this.newsResult.state);
    if (syncInput) this.newsSearch.value = this.newsResult.state.query;
    this.newsResults.innerHTML = renderNewsResults(this.newsResult);
    this.syncNewsCategoryNavigation();
    if (focusPage) {
      this.newsResults.querySelector('[data-news-id] a')?.focus({ preventScroll: true });
      this.revealNewsContent(this.newsResults);
    }
  }

  setupNewsFilters() {
    this.newsType = document.querySelector("[data-news-type]");
    this.newsYear = document.querySelector("[data-news-year]");
    this.newsSearch = document.querySelector("[data-news-search]");
    this.newsResults = document.querySelector(".news-results");
    if (!this.newsType || !this.newsResults || !this.newsController) return;
    const options = { signal: this.newsController.signal };
    this.updateNews({}, { replace: true, resetPage: false });
    this.newsTrack.addEventListener("click", (event) => {
      const link = event.target.closest("a[data-link]");
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const group = newsStateFromSearch(new URL(link.href, location.href).search).group;
      this.updateNews({ group, subcategory: "" });
      this.revealNewsContent(this.newsType.closest(".news-filters"));
    }, options);
    this.newsType.addEventListener("change", () => this.updateNews({ subcategory: this.newsType.value }), options);
    this.newsYear.addEventListener("change", () => this.updateNews({ year: this.newsYear.value }), options);
    const applySearch = (replace = false) => this.updateNews({ query: this.newsSearch.value }, { replace, syncInput: false });
    this.newsSearch.addEventListener("input", () => applySearch(true), options);
    this.newsSearch.addEventListener("search", () => applySearch(true), options);
    this.newsSearch.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      applySearch();
    }, options);
    document.querySelector("[data-news-search-button]")?.addEventListener("click", () => {
      applySearch();
      this.newsSearch.focus({ preventScroll: true });
    }, options);
    this.newsResults.addEventListener("click", (event) => {
      const button = event.target.closest("[data-news-page]");
      if (button) this.updateNews({ page: Number(button.dataset.newsPage) }, { resetPage: false, focusPage: true });
    }, options);
  }

  setupEventFilters() {
    const eventYear = document.querySelector("[data-event-year-filter]");
    const eventSearch = document.querySelector("[data-event-search]");
    const eventSearchButton = document.querySelector("[data-event-search-button]");
    const eventItems = [...document.querySelectorAll("[data-event-search-item]")];
    const applyEventFilters = () => {
      const query = eventSearch?.value.trim().toLowerCase() || "";
      const year = eventYear?.value || "";
      let visible = 0;
      eventItems.forEach((item) => {
        const show =
          (!query || item.textContent.toLowerCase().includes(query)) &&
          (!year || item.dataset.eventYear === year);
        item.hidden = !show;
        if (show) visible += 1;
      });
      const empty = document.querySelector("[data-event-empty]");
      if (empty) empty.hidden = visible !== 0;
    };
    eventYear?.addEventListener("change", applyEventFilters);
    eventSearch?.addEventListener("input", applyEventFilters);
    eventSearchButton?.addEventListener("click", () => eventSearch?.focus());
  }

  initialize() {
    if (this.mounted) return this;
    this.mounted = true;
    this.setupNewsCategoryNavigation();
    this.setupNewsFilters();
    this.setupEventFilters();
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.mounted = false;
    this.timers.forEach((timer) => window.clearInterval(timer));
    this.timers = [];
    this.cleanups
      .splice(0)
      .reverse()
      .forEach((cleanup) => cleanup());
    return this;
  }
}

export class SiteInteractions {
  constructor(context) {
    this.controllers = [
      new HeaderController(context.treeStore),
      new GeneralPageController(),
      new InquiryController(context),
      new SupportController(context),
      new LocationsController(),
      new NewsEventFiltersController(context),
      new CommunicationController(context),
      new CarouselController(),
    ];
    this.mounted = false;
  }

  initialize() {
    if (this.mounted) return this;
    this.mounted = true;
    this.controllers.forEach((controller) => controller.initialize());
    return this;
  }

  destroy() {
    if (!this.mounted) return this;
    this.controllers
      .slice()
      .reverse()
      .forEach((controller) => controller.destroy());
    this.mounted = false;
    return this;
  }
}
