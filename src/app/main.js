import { MarketApplicationController } from "./site/market-applications.js";
import { SiteInteractions } from "./site/interactions.js";
import { SiteEnhancements } from "./site/enhancements.js";
import { footer as siteFooter, header as siteHeader, pageRegistry } from "./site/pages.js";
import { SITE_ORIGIN, SOCIAL_IMAGE_PATH, seo } from "./seo.js";
import { ProductPages } from "./product-pages.js";
import { CatalogTreeStore, matchProductRoute } from "./product-catalog.js";
import { loadInquirySelection } from "./catalog-inquiry.js";
import { bindInquiryMedia } from "./site/inquiry-summary.js";

const ROUTES = Object.freeze({
  home: "/",
  company: "/company",
  achievements: "/company/achievements",
  quality: "/company/quality",
  sustainability: "/company/sustainability",
  applications: "/applications",
  automotive: "/applications/automotive",
  communication: "/applications/communication",
  products: "/products",
  general: "/products/general",
  emc: "/products/general/emc",
  a4k: "/products/general/emc/a4k",
  tools: "/tools/spec-search",
  news: "/news",
  calendar: "/news/event-calendar",
  detail: "/news/radial-leaded-inductor",
  locations: "/locations",
  support: "/support",
  inquiry: "/inquiry",
  thanks: "/thank-you",
});

class SiteState {
  constructor() {
    this.cart = [];
    this.inquiryProducts = [];
    this.inquiryQueryKey = null;
    this.inquiryResolvedKey = null;
    this.inquiryLoading = false;
    this.newsPage = 1;
  }
}

export class SiteApplication {
  constructor(root = document.getElementById("app")) {
    if (!root) throw new Error("Site application root #app is missing");
    this.root = root;
    this.routes = ROUTES;
    this.state = new SiteState();
    this.started = false;
    this.inquiryAbortController = null;
    this.productAbortController = null;
    this.renderVersion = 0;
    this.navigate = this.navigate.bind(this);
    this.removeInquiryItem = this.removeInquiryItem.bind(this);
    this.render = this.render.bind(this);
    this.handleDocumentClick = this.handleDocumentClick.bind(this);
    this.handleHistoryChange = this.handleHistoryChange.bind(this);
    this.marketApplications = new MarketApplicationController();
    const treeStore = new CatalogTreeStore();
    this.interactions = new SiteInteractions({
      app: this.root,
      navigate: this.navigate,
      marketApplications: this.marketApplications,
      removeInquiryItem: this.removeInquiryItem,
      render: this.render,
      routes: this.routes,
      state: this.state,
      treeStore,
      updateInquiryQuery: () => this.updateInquiryQuery(),
    });
    this.enhancements = new SiteEnhancements();
    this.productPages = new ProductPages({
      treeStore,
      navigate: this.navigate,
      onReady: (name) => this.setProductMetadata(name),
    });
  }

  start() {
    if (this.started) return this;
    this.started = true;
    document.addEventListener("click", this.handleDocumentClick);
    window.addEventListener("popstate", this.handleHistoryChange);
    this.render();
    return this;
  }

  stop() {
    if (!this.started) return this;
    this.started = false;
    document.removeEventListener("click", this.handleDocumentClick);
    window.removeEventListener("popstate", this.handleHistoryChange);
    this.marketApplications.destroy();
    this.interactions.destroy();
    this.enhancements.destroy();
    this.cancelInquiryRequest();
    this.cancelProductRequest();
    return this;
  }

  destroy() {
    return this.stop();
  }

  cancelInquiryRequest() {
    if (this.inquiryAbortController) {
      this.inquiryAbortController.abort();
      this.state.inquiryLoading = false;
    }
    this.inquiryAbortController = null;
  }

  cancelProductRequest() {
    this.productAbortController?.abort();
    this.productAbortController = null;
    this.productPages.cancel();
  }

  inquiryIdsFromQuery() {
    return Array.from(
      new Set(
        new URLSearchParams(location.search)
          .getAll("inquiry")
          .filter((value) => /^[1-9][0-9]*$/.test(value))
          .map(Number)
          .filter(Number.isSafeInteger),
      ),
    );
  }

  inquirySelectionKey() {
    const params = new URLSearchParams(location.search);
    return JSON.stringify({
      ids: this.inquiryIdsFromQuery(),
      series: params.get("series") || "",
      skus: params.getAll("sku"),
    });
  }

  syncInquiryStateFromQuery() {
    if (location.pathname !== this.routes.inquiry) return;
    const key = this.inquirySelectionKey();
    if (key === this.state.inquiryQueryKey) return;
    Object.assign(this.state, {
      inquiryQueryKey: key,
      inquiryResolvedKey: this.inquiryIdsFromQuery().length ? null : key,
      inquiryLoading: false,
      inquiryProducts: [],
      cart: [],
    });
  }

  async loadInquiryProducts() {
    const ids = this.inquiryIdsFromQuery();
    const key = this.state.inquiryQueryKey;
    if (!ids.length || this.state.inquiryLoading || this.state.inquiryResolvedKey === key) return;

    const controller = new AbortController();
    this.inquiryAbortController = controller;
    this.state.inquiryLoading = true;
    let products;
    try {
      products = await loadInquirySelection(ids, controller.signal);
    } catch {
      products = ids.map((id) => ({ id, status: "unavailable" }));
    }
    if (controller.signal.aborted || this.inquiryAbortController !== controller) return;
    this.inquiryAbortController = null;
    this.state.inquiryLoading = false;
    this.state.inquiryResolvedKey = key;
    this.state.inquiryProducts = products;
    this.state.cart = products.map(() => 1);
    this.refreshInquirySummary();
  }

  refreshInquirySummary() {
    const container = this.root.querySelector("[data-cart-container]");
    if (!container) return;
    container.innerHTML = pageRegistry.slotsForPath(this.routes.inquiry, this.state).INQUIRY_SUMMARY_CONTENT;
    bindInquiryMedia(container, this.state.inquiryProducts);
  }

  updateInquiryQuery() {
    const params = new URLSearchParams(location.search);
    params.delete("inquiry");
    params.delete("sku");
    this.state.inquiryProducts.forEach((product) => params.append("inquiry", String(product.id)));
    this.state.inquiryProducts.forEach((product) =>
      params.append("sku", String(product.sku || "")),
    );
    const query = params.toString();
    history.replaceState({}, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
    const key = this.inquirySelectionKey();
    this.state.inquiryQueryKey = key;
    this.state.inquiryResolvedKey = key;
  }

  removeInquiryItem(index) {
    this.state.inquiryProducts.splice(index, 1);
    this.state.cart.splice(index, 1);
    this.updateInquiryQuery();
    this.refreshInquirySummary();
    const remaining = this.root.querySelectorAll("[data-remove]");
    (remaining[Math.min(index, remaining.length - 1)] ?? this.root.querySelector(".inquiry-empty a"))?.focus({ preventScroll: true });
  }

  navigate(href, scrollTop = true) {
    const url = new URL(href, location.origin);
    history.pushState({}, "", url.pathname + url.search + url.hash);
    this.render(scrollTop);
  }

  syncPageMetadata() {
    const metadata = seo.metadataForPath(location.pathname);
    const canonicalUrl = `${SITE_ORIGIN}${location.pathname.replace(/\/+$/, "") || "/"}`;
    const socialImageUrl = `${SITE_ORIGIN}${SOCIAL_IMAGE_PATH}`;

    document.title = metadata.title;
    this.upsertMeta("name", "description", metadata.description);
    this.upsertMeta(
      "name",
      "robots",
      metadata.index === false ? "noindex,follow" : "index,follow,max-image-preview:large",
    );
    this.upsertMeta("property", "og:title", metadata.title);
    this.upsertMeta("property", "og:description", metadata.description);
    this.upsertMeta("property", "og:type", "website");
    this.upsertMeta("property", "og:url", canonicalUrl);
    this.upsertMeta("property", "og:image", socialImageUrl);
    this.upsertMeta("property", "og:image:width", "1200");
    this.upsertMeta("property", "og:image:height", "630");
    this.upsertMeta("property", "og:site_name", "Superworld Electronics");
    this.upsertMeta("name", "twitter:card", "summary_large_image");
    this.upsertMeta("name", "twitter:title", metadata.title);
    this.upsertMeta("name", "twitter:description", metadata.description);
    this.upsertMeta("name", "twitter:image", socialImageUrl);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl;

    const structuredData = seo.structuredDataForPath(location.pathname);
    let script = document.getElementById("page-structured-data");
    if (!structuredData) {
      script?.remove();
      return;
    }
    if (!script) {
      script = document.createElement("script");
      script.id = "page-structured-data";
      script.type = "application/ld+json";
      document.head.append(script);
    }
    script.textContent = JSON.stringify(structuredData);
  }

  setProductMetadata(name) {
    if (!matchProductRoute(location.pathname)) return;
    const title = `${name} | Superworld Electronics`;
    const description = `Browse current ${name} products and specifications from Superworld Electronics.`;
    document.title = title;
    this.upsertMeta("name", "description", description);
    this.upsertMeta("property", "og:title", title);
    this.upsertMeta("property", "og:description", description);
    this.upsertMeta("name", "twitter:title", title);
    this.upsertMeta("name", "twitter:description", description);
  }

  upsertMeta(attribute, name, content) {
    let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
    if (!element) {
      element = document.createElement("meta");
      element.setAttribute(attribute, name);
      document.head.append(element);
    }
    element.setAttribute("content", content);
  }

  render(scrollTop = true) {
    const version = ++this.renderVersion;
    this.marketApplications.destroy();
    this.interactions.destroy();
    this.enhancements.destroy();
    this.cancelInquiryRequest();
    this.cancelProductRequest();
    this.syncInquiryStateFromQuery();
    const pageSlots = pageRegistry.slotsForPath(location.pathname, this.state);
    this.root.innerHTML =
      siteHeader + pageRegistry.render(location.pathname, pageSlots) + siteFooter;
    this.syncPageMetadata();
    this.enhancements.initialize();
    this.interactions.initialize();
    this.marketApplications.initialize();
    window.SpecSearchApp?.initialize?.();
    const articleSeries =
      location.pathname === this.routes.detail
        ? this.root.querySelector("[data-a4k-product-table]")
        : null;
    if (matchProductRoute(location.pathname) || articleSeries) {
      const controller = new AbortController();
      this.productAbortController = controller;
      void this.productPages.hydrate(
        articleSeries ? this.routes.a4k : location.pathname,
        this.root,
        {
          signal: controller.signal,
          isCurrent: () => version === this.renderVersion,
          embedded: Boolean(articleSeries),
        },
      );
    }
    if (location.pathname === this.routes.inquiry) {
      bindInquiryMedia(this.root.querySelector("[data-cart-container]"), this.state.inquiryProducts);
      void this.loadInquiryProducts();
    }
    const hashTarget = location.hash
      ? document.getElementById(decodeURIComponent(location.hash.slice(1)))
      : null;
    if (hashTarget) hashTarget.scrollIntoView({ block: "start", behavior: "instant" });
    else if (scrollTop) window.scrollTo({ top: 0, behavior: "instant" });
  }

  handleDocumentClick(event) {
    const anchor = event.target.closest("a[data-link]");
    if (
      !anchor ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const href = anchor.getAttribute("href");
    if (!href || href.startsWith("#")) return;
    event.preventDefault();
    this.navigate(href);
  }

  handleHistoryChange() {
    this.render();
  }
}

new SiteApplication().start();
