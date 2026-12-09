import { catalogMediaUrl } from "./catalog-media.js";

const categoryChildren = (node) =>
  (node?.children || []).filter((child) => child?.type === "category");

const textValue = (...values) => {
  for (const value of values) {
    const text = String(value ?? "").trim();
    if (text) return text;
  }
  return "";
};

function mark(element, path, field) {
  if (element) element.dataset.catalogContentBound = `${path}:${field}`;
}

function setText(element, value, path, field) {
  if (!element || !value) return;
  element.textContent = value;
  mark(element, path, field);
}

function setImage(element, value, alt, path, field) {
  const url = catalogMediaUrl(value);
  if (!element || !url) return;
  if (alt) element.alt = alt;
  element.removeAttribute("srcset");
  element.removeAttribute("sizes");
  element.closest("picture")?.querySelectorAll("source").forEach((source) => source.remove());
  element.src = url;
  mark(element, path, field);
  mark(element.closest(".hero-brand, .product-family-visual, .ph, .family-icon"), path, field);
}

const mobileHeroPaths = new Set([
  "/products",
  "/products/general",
  "/products/general/emc",
  "/products/general/magnetic",
  "/products/general/transformer",
  "/products/general/wireless-power-transfer",
  "/products/automotive",
  "/products/automotive/emc",
  "/products/automotive/magnetic",
  "/products/automotive/wireless-power-transfer",
]);

function describeProductHero(panel, alt) {
  let description = panel.querySelector(":scope > [data-product-hero-description]");
  if (!description) {
    description = document.createElement("span");
    description.dataset.productHeroDescription = "";
    panel.append(description);
  }
  if (alt) {
    description.setAttribute("role", "img");
    description.setAttribute("aria-label", alt);
  } else {
    description.removeAttribute("role");
    description.removeAttribute("aria-label");
  }
}

function setProductHero(panel, value, mobileValue, alt, path, field) {
  if (!panel) return;
  const supportsMobileHero = mobileHeroPaths.has(window.location.pathname.replace(/\/$/, "") || "/");
  const mobileUrl = supportsMobileHero && catalogMediaUrl(mobileValue);
  if (mobileUrl) {
    const mobilePreload = new Image();
    mobilePreload.addEventListener("load", () => {
      if (!panel.isConnected) return;
      panel.style.setProperty("--product-hero-mobile-image", `url("${mobileUrl}")`);
      panel.dataset.productHeroMobile = "";
      panel.dataset.productHeroNarrow = "";
      describeProductHero(panel, alt);
    }, { once: true });
    mobilePreload.src = mobileUrl;
  }

  const url = catalogMediaUrl(value);
  if (!url) return;

  // Keep the responsive fallback visible if a catalog asset is absent or broken.
  const preload = new Image();
  preload.addEventListener("load", () => {
    if (!panel.isConnected) return;
    panel.style.setProperty("--product-hero-image", `url("${url}")`);
    panel.dataset.productHero = "";
    if (supportsMobileHero) panel.dataset.productHeroNarrow = "";
    mark(panel, path, field);
    describeProductHero(panel, alt);
  }, { once: true });
  preload.src = url;
}

function bindLandingHero(main, landing) {
  const content = landing.content || {};
  const panel = main.querySelector(".hero-panel");
  if (Object.hasOwn(content, "products_landing_introduction")) {
    const introduction = content.products_landing_introduction;
    const paragraph = main.querySelector(".hero-panel p");
    if (paragraph && (typeof introduction === "string" || introduction === null)) {
      paragraph.textContent = typeof introduction === "string" ? introduction : "";
      paragraph.hidden = paragraph.textContent.trim() === "";
      mark(paragraph, "/products", "products_landing_introduction");
    }
  }
  setProductHero(
    panel,
    landing.media?.products_landing_hero_image_media_id,
    landing.media?.products_landing_hero_mobile_image_media_id,
    textValue(content.products_landing_hero_image_alt),
    "/products",
    "products_landing_hero_image_media_id",
  );
}

function bindCategoryHero(main, root, rootResponse) {
  const rootContent = rootResponse?.content || {};
  setText(
    main.querySelector(".hero-panel p"),
    textValue(rootContent.category_introduction),
    root.path,
    "category_introduction",
  );
  setProductHero(
    main.querySelector(".hero-panel"),
    rootResponse?.media?.category_hero_image_media_id,
    rootResponse?.media?.category_hero_mobile_image_media_id,
    textValue(rootContent.category_hero_image_alt),
    root.path,
    "category_hero_image_media_id",
  );
}

/** Hydrate category-owned copy and imagery for product routes. */
export async function hydrateCategoryContent(api, route, main, { signal, isCurrent, cache } = {}) {
  const results = new Map();
  if (!["root", "group", "family"].includes(route?.type)) return results;

  const isActive = () => !signal?.aborted && (typeof isCurrent !== "function" || isCurrent());
  const rootIcons = new Map(
    [...main.querySelectorAll(".category-index-icon[data-category-path]")].map((element) => [element.dataset.categoryPath, element]),
  );
  const rootTargets = route.type === "root"
    ? (route.nodes || []).flatMap((group) => categoryChildren(group).flatMap(categoryChildren))
      .filter((node) => rootIcons.has(node.path))
    : [];

  const root = route.node;
  const children = categoryChildren(root);
  const targets = route.type === "root" ? rootTargets : [root, ...children];
  if (route.type === "group") targets.push(...children.flatMap(categoryChildren));

  const uniqueTargets = [...new Map(targets.map((node) => [node.path, node])).values()];
  const landingTask = route.type === "root"
    ? api.landing({ signal }).then((landing) => {
        if (!isActive()) return;
        if (__CATALOG_DIAGNOSTICS__) results.set("/products", { status: "fulfilled", response: landing });
        if (landing) bindLandingHero(main, landing);
      }).catch((error) => {
        if (__CATALOG_DIAGNOSTICS__ && isActive()) results.set("/products", { status: "rejected", error });
      })
    : Promise.resolve(null);
  let nextTarget = 0;
  async function loadNext() {
    while (nextTarget < uniqueTargets.length && isActive()) {
      const node = uniqueTargets[nextTarget++];
      try {
        const cached = cache?.get(node.path);
        const response = cached && Date.now() - cached.loadedAt < 15000
          ? cached.response
          : await api.category(node.path, { signal });
        if (!isActive()) return;
        if (cache && response !== cached?.response) {
          cache.delete(node.path);
          cache.set(node.path, { response, loadedAt: Date.now() });
          if (cache.size > 64) cache.delete(cache.keys().next().value);
        }
        results.set(node.path, { status: "fulfilled", response });
        if (node === root) bindCategoryHero(main, root, response);
        const icon = rootIcons.get(node.path);
        const url = catalogMediaUrl(response?.media?.category_icon_image_media_id);
        if (icon && url) {
          const image = document.createElement("img");
          image.alt = "";
          image.addEventListener("load", () => {
            if (!isActive()) return;
            icon.replaceChildren(image);
            icon.classList.add("has-image");
            mark(icon, node.path, "category_icon_image_media_id");
          }, { once: true });
          image.src = url;
        }
      } catch (error) {
        if (isActive()) results.set(node.path, { status: "rejected", error });
      }
    }
  }
  await Promise.all([landingTask, ...Array.from({ length: Math.min(4, uniqueTargets.length) }, loadNext)]);
  if (!isActive() || route.type === "root") return results;
  const responseFor = (node) => results.get(node.path)?.response;

  if (route.type === "group") {
    const sections = [...main.querySelectorAll("section.product-family")];
    children.forEach((family) => {
      const response = responseFor(family);
      const content = response?.content || {};
      const section = sections.find((candidate) => candidate.dataset.catalogCategoryPath === family.path);
      if (!section) return;
      const description = section.querySelector(".section-heading p");
      const descriptionText = typeof content.category_banner_description === "string"
        ? content.category_banner_description.trim()
        : "";
      if (description) {
        description.textContent = descriptionText;
        description.hidden = !descriptionText;
        if (descriptionText) mark(description, family.path, "category_banner_description");
      }
      setImage(
        section.querySelector(".product-family-visual img"),
        response?.media?.category_banner_image_media_id,
        textValue(content.category_banner_image_alt, `${family.name} banner`),
        family.path,
        "category_banner_image_media_id",
      );
      const links = section.querySelectorAll(".family-icon");
      categoryChildren(family).forEach((leaf, index) => {
        const link = links[index];
        const leafResponse = responseFor(leaf);
        const icon = link?.querySelector("img");
        if (icon) icon.alt = "";
        setImage(
          icon,
          leafResponse?.media?.category_icon_image_media_id,
          "",
          leaf.path,
          "category_icon_image_media_id",
        );
      });
    });
  } else {
    const sections = [...main.querySelectorAll("section.section-sm")];
    children.forEach((leaf) => {
      const response = responseFor(leaf);
      const section = sections.find((candidate) => candidate.querySelector("h2")?.textContent.trim() === leaf.name);
      if (!section) return;
      setText(
        section.querySelector(":scope > .container > p"),
        textValue(response?.content?.category_introduction),
        leaf.path,
        "category_introduction",
      );
    });
  }

  return results;
}
