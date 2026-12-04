import marketsTemplate from "../../pages/layouts/market-application.html";
import {
  applicationMarkets,
  findMarket,
  marketFitId,
  marketHref,
  marketIllustrations,
  seriesReferences,
  systemHref,
} from "./market-data.js";

const applicationArtwork = "/assets/applications/illustrative/";
const accordionArtwork = "/assets/applications/accordion/";
const blockArtwork = Object.freeze({
  "wifi-bluetooth": "connectivity",
  "dc-dc-converter": "dcdc",
  "power-conditioning": "conditioning",
  "speaker-headphone-microphone": "audio",
  "connectivity": "connectivity",
  "battery": "battery",
  "remote-control": "controls",
  "charger": "acdc",
  "camera": "camera",
  "vehicle-control-module": "motion",
  "cpu": "cpu",
  "wireless-connectivity": "connectivity",
  "sensor": "sensor",
  "ac-dc-converter": "acdc",
  "display-panel": "display",
  "driver-board": "driver",
  "power-supply": "acdc",
  "power-supply-unit": "acdc",
  "wireless-charging": "charging",
  "temperature-detection": "temperature",
  "controller-board": "motion",
  "interface": "interface",
  "wifi-connection": "connectivity",
  "motor-driver": "motor",
  "camera-module": "camera",
  "wifi": "connectivity",
  "usb-hdmi": "interface",
  "power-supply-circuit": "acdc",
  "wireless-module": "connectivity",
  "ac-power": "acdc",
  "power-management": "conditioning",
  "power-board": "driver",
  "nfc-module": "nfc",
  "intelligent-control-board": "controls",
  "wireless-communication": "connectivity",
  "main-control-board": "controls",
});
const accordionImage = (slug) =>
  `<img src="${accordionArtwork}${slug}.webp" alt="" width="480" height="320" loading="lazy" decoding="async">`;

const marketHero = (market) =>
  market.id === "industrial"
    ? marketIllustrations["industrial-robots"].path
    : applicationArtwork + market.id + "-hero.webp";

const supportHref = "/support?type=Technical%20Support";

const marketCopy = {
  consumer: {
    fit: "CONSUMER",
    overview:
      "Compact magnetic and EMC components for audio, portable devices and powered appliances.",
    quality: "CONSUMER ELECTRONICS",
  },
  healthcare: {
    fit: "HEALTHCARE",
    overview: "Component options for low-power sensor, display and control circuits.",
    quality: "HEALTHCARE DEVICES",
  },
  industrial: {
    fit: "INDUSTRIAL",
    overview: "Magnetic and EMC components for controls, power conversion and connected equipment.",
    quality: "INDUSTRIAL & ENERGY SYSTEMS",
  },
  "smart-home": {
    fit: "SMART HOME",
    overview:
      "Component options for connected controls, appliance boards and low-power electronics.",
    quality: "CONNECTED SMART HOME SYSTEMS",
  },
};

const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

const cardId = (system, block) => system.id + "-" + block.id;
const seriesLabel = (path) => seriesReferences[path].name;

function circuitBlockLink(system, block, index) {
  const id = cardId(system, block);
  return `<li><a class="hotspot-link" href="#${id}" data-open-card="${id}">
    <span class="market-hotspot-number">${index + 1}</span>${escapeHtml(block.title)}
  </a></li>`;
}

function explodedViewReference(reference) {
  const source = reference
    ? `<a href="${escapeHtml(reference.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(reference.label)}<span class="sr-only"> (opens in a new tab)</span></a>`
    : "";
  return `<p class="market-exploded-reference">
    <span>Verified Exploded View Pending</span>
    ${source}
  </p>`;
}

function publishedExplodedView(system, illustration) {
  const markers =
    illustration.hotspots
      ?.map(({ blockId, x, y, label, labelPosition }) => {
        const index = system.modules.findIndex((block) => block.id === blockId);
        if (index < 0) return "";
        const id = cardId(system, system.modules[index]);
        const labelX = labelPosition?.x ?? x;
        const labelY = labelPosition?.y ?? y;
        const leader = labelPosition ? `<svg class="market-hotspot-leader" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <line x1="${x}" y1="${y}" x2="${labelX}" y2="${labelY}" vector-effect="non-scaling-stroke"></line>
          </svg>` : "";
        const markerClass = labelPosition ? " has-leader" : "";
        return `${leader}<a class="hotspot-link market-physical-hotspot${markerClass}" href="#${id}" data-open-card="${id}" style="left:${labelX}%;top:${labelY}%" aria-label="${index + 1}. ${escapeHtml(label)}"><span>${index + 1}</span></a>`;
      })
      .join("") || "";
  const note = illustration.note ? " " + escapeHtml(illustration.note) : "";
  return `<div class="system-hotspot-stage has-system-image" style="--market-image-ratio:${illustration.width}/${illustration.height}">
        <div class="system-hotspot-image has-image market-image-frame">
            <img src="${illustration.path}?v=${illustration.revision}" alt="${escapeHtml(illustration.alt)}" width="${illustration.width}" height="${illustration.height}" loading="lazy">
          ${markers}
        </div>
        <div class="system-hotspot-image market-stage-placeholder" data-system-image-fallback hidden>Exploded view unavailable</div>
      </div>
      <p class="market-image-credit">
        Representative engineering illustration.${note}
      </p>`;
}

function systemStage(system) {
  const illustration = marketIllustrations[system.id];
  const view = illustration
    ? publishedExplodedView(system, illustration)
    : explodedViewReference(system.explodedViewReference);

  return `${view}
    <nav class="market-functional-nav" aria-label="${escapeHtml(system.title)} circuit block navigation">
      <p>Open a circuit block</p>
      <ul>
        ${system.modules.map((block, index) => circuitBlockLink(system, block, index)).join("")}
      </ul>
    </nav>`;
}

function mappingRow(mapping, id) {
  const categories = [...new Set(mapping.series.map((path) => seriesReferences[path].category))];
  const selectionNotes = mapping.condition
    ? `<details class="market-selection-notes">
        <summary>Selection notes</summary>
        <p>${escapeHtml(mapping.condition)}</p>
      </details>`
    : "";
  return `<div class="mapping-row">
    <div class="component-image-placeholder" data-market-series-image>Product image unavailable</div>
    <div>
      <div class="component-name">${escapeHtml(mapping.role)}</div>
      <div class="market-component-category">${escapeHtml(categories.join(" / "))}</div>
      <div class="component-desc">${escapeHtml(mapping.why)}</div>
      ${selectionNotes}
    </div>
    <div class="series-chips">
      ${mapping.series.map((path) => `<button class="series-chip" type="button" aria-expanded="false" aria-controls="${id}" data-series-path="${escapeHtml(path)}">${escapeHtml(seriesLabel(path))}</button>`).join("")}
    </div>
    <div class="series-detail" id="${id}" aria-label="Series dimensions" aria-live="polite" hidden></div>
  </div>`;
}

function subApplication(system, block, index) {
  const id = cardId(system, block);
  const open = index === 0;
  const artwork = blockArtwork[block.id];
  const blockImage = accordionImage(artwork ? "block-" + artwork : "system-" + system.id);
  const componentGuidance = block.componentGuidance;
  const componentContent = componentGuidance
    ? `<h4 class="mapping-title">Component guidance</h4>
      <dl class="market-component-guidance">
        <dt class="component-name">${escapeHtml(componentGuidance.category)}</dt>
        <dd class="component-desc">${escapeHtml(componentGuidance.purpose)}</dd>
      </dl>`
    : `<h4 class="mapping-title">Component Families &amp; Series Candidates</h4>
      <div class="mapping-list">
        ${block.mappings.map((mapping, row) => mappingRow(mapping, id + "-series-" + (row + 1))).join("")}
      </div>`;
  const consultation = block.consultation
    ? `<p class="market-consultation">${escapeHtml(block.consultation)}
        <a data-link href="${supportHref}">Ask Technical Support</a>
      </p>`
    : "";
  const action = block.mappings.length
    ? `<a data-link class="system-action-btn bundle-btn" data-market-bundle aria-disabled="true">View Bundle</a>`
    : `<a data-link class="system-action-btn bundle-btn" href="${supportHref}">Technical Support</a>`;
  return `<article class="subapp-card${open ? " is-open" : ""}" id="${id}" data-subapp-card>
    <div class="subapp-summary">
      <button class="subapp-trigger" id="${id}-trigger" type="button" aria-expanded="${open}" aria-controls="${id}-panel">
        <span class="subapp-no">${String(index + 1).padStart(2, "0")}</span>
        <span class="subapp-image market-thumbnail has-application-thumbnail" aria-hidden="true">${blockImage}</span>
        <span class="subapp-title"><span class="market-subapp-title">${escapeHtml(block.title)}</span></span>
        <span class="subapp-desc">${escapeHtml(block.description)}</span>
      </button>
      <div class="subapp-actions">
        ${action}
        <button class="accordion-icon" type="button" aria-label="Toggle ${escapeHtml(block.title)}" aria-controls="${id}-panel" aria-expanded="${open}">${open ? "−" : "+"}</button>
      </div>
    </div>
    <div class="subapp-panel${open ? " is-open" : ""}" id="${id}-panel" aria-labelledby="${id}-trigger" ${open ? "" : "hidden"}>
      <div class="subapp-panel-grid">
        <div class="design-block panel-block">
          <h4>Design Need</h4>
          <p>${escapeHtml(block.need)}</p>
          <figure class="application-accordion-visual">
            <picture>${blockImage}</picture>
            <figcaption>Representative engineering illustration</figcaption>
          </figure>
        </div>
        <div>
          ${componentContent}
          ${consultation}
        </div>
      </div>
    </div>
  </article>`;
}

function systemTabs(market, search) {
  const requested = new URLSearchParams(search).get("system");
  const initial = market.systems.find((system) => system.id === requested) ?? market.systems[0];
  return `<div class="system-tabs-nav" role="tablist" aria-label="${escapeHtml(market.name)} systems">
    ${market.systems
      .map((system) => {
        const active = system === initial;
        return `<button class="system-tab-btn${active ? " active" : ""}" id="${system.id}-tab" type="button" role="tab" aria-selected="${active}" aria-controls="${system.id}-system" tabindex="${active ? 0 : -1}" data-system="${system.id}">${escapeHtml(system.title)}</button>`;
      })
      .join("")}
  </div>
  ${market.systems
    .map((system) => {
      const active = system === initial;
      return `<section class="system-panel${active ? " active" : ""}" id="${system.id}-system" role="tabpanel" aria-labelledby="${system.id}-tab" data-system-panel="${system.id}" data-section-id-preserve ${active ? "" : "hidden"}>
      ${systemStage(system)}
      <div class="accordion-toolbar">
        <button class="system-action-btn show-all-btn" type="button">Expand All</button>
        <button class="system-action-btn is-outline collapse-all-btn" type="button">Collapse All</button>
      </div>
      <div class="subapp-list market-detail-list">${system.modules.map((block, index) => subApplication(system, block, index)).join("")}</div>
    </section>`;
    })
    .join("")}`;
}

function overviewCard(market) {
  const title = escapeHtml(market.name);
  return `<article class="market-card" data-market-card data-market-name="${title}">
    <div class="ph image-cover market-overview-placeholder" aria-hidden="true"><img src="${marketHero(market)}" alt="" width="660" height="390" loading="lazy"></div>
    <div class="market-summary">
      <div class="market-summary-copy">
        <h3>${title}</h3>
        <p>${escapeHtml(marketCopy[market.id].overview)}</p>
      </div>
      <button class="market-state-toggle" type="button" aria-expanded="false" aria-label="Open ${title} details">
        <span class="market-state-icon" aria-hidden="true"></span>
      </button>
    </div>
    <div class="market-details">
      <div class="market-search">
        <input type="search" data-market-search aria-label="Search within ${title}" placeholder="Search ..." autocomplete="off">
        <button type="button" data-market-search-action aria-label="Focus ${title} search">
          <span class="market-search-icon" aria-hidden="true"></span>
        </button>
      </div>
      <div class="market-detail-list">
        ${market.systems
          .map(
            (system) => `<article class="market-detail-item" data-market-item>
          <div class="market-detail-copy">
            <h4>${escapeHtml(system.title)}</h4>
            <ul>${system.modules.map((block) => "<li>" + escapeHtml(block.title) + "</li>").join("")}</ul>
          </div>
          <div class="market-detail-image">
            <div class="market-detail-image-placeholder" aria-hidden="true">${accordionImage("system-" + system.id)}</div>
            <div class="market-detail-actions">
              <a data-link class="link-arrow" href="${systemHref(market, system)}">System Details<span class="sr-only"> for ${escapeHtml(system.title)}</span></a>
            </div>
          </div>
        </article>`,
          )
          .join("")}
      </div>
      <p class="market-no-results" data-market-no-results hidden>No matching application.</p>
    </div>
    <div class="market-actions">
      <button class="market-toggle" type="button" aria-expanded="false">View Details</button>
      <a data-link class="button market-more-link" href="${marketHref(market)}">Explore Market<span class="sr-only"> ${title}</span></a>
    </div>
  </article>`;
}

export function marketPageSlots(path, search, replaceSlot) {
  if (path === "/applications") {
    return { APPLICATION_MARKET_CARDS: applicationMarkets.map(overviewCard).join("") };
  }
  const market = findMarket(path);
  if (!market) return null;
  const copy = marketCopy[market.id];
  const areaCount = market.systems.reduce((count, system) => count + system.modules.length, 0);
  const slots = {
    MARKET_NAME: escapeHtml(market.name),
    MARKET_HERO_THEME: "app-" + market.id,
    MARKET_HEADING: escapeHtml(market.heroTitle),
    MARKET_INTRO: escapeHtml(market.intro),
    MARKET_SUMMARY_HEADING: escapeHtml(market.summary.heading),
    MARKET_SUMMARY_INTRO: escapeHtml(market.summary.text),
    MARKET_SYSTEM_COUNT: String(market.systems.length),
    MARKET_AREA_COUNT: String(areaCount),
    MARKET_DESIGN_FOCUS: escapeHtml(market.summary.focus),
    MARKET_FIT_ID: marketFitId(market),
    MARKET_FIT_TITLE: "FIND THE RIGHT SERIES BY " + copy.fit + " SYSTEM",
    MARKET_DESIGN_HEADING: escapeHtml(market.designTitle),
    MARKET_DESIGN_INTRO: escapeHtml(market.designIntro),
    MARKET_DESIGN_CARDS: market.needs
      .map(
        ({ title, text }, index) =>
          `<article class="design-card">
        <p class="design-card-number">${String(index + 1).padStart(2, "0")}</p>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(text)}</p>
      </article>`,
      )
      .join(""),
    MARKET_SYSTEM_TABS: systemTabs(market, search),
    MARKET_QUALITY_MARKET: escapeHtml(copy.quality),
    MARKET_QUALITY_MANUFACTURING: escapeHtml(market.quality.manufacturing),
    MARKET_QUALITY_PERFORMANCE: escapeHtml(market.quality.performance),
    MARKET_QUALITY_ENGINEERING: escapeHtml(market.quality.engineering),
    MARKET_JOURNEY_IDENTIFY: escapeHtml(market.journey.identify),
    MARKET_JOURNEY_REVIEW: escapeHtml(market.journey.review),
    MARKET_JOURNEY_MATCH: escapeHtml(market.journey.match),
    MARKET_JOURNEY_CONTACT: escapeHtml(market.journey.contact),
    MARKET_SUPPORT: escapeHtml(market.support),
  };

  return {
    MARKET_CONTENT: Object.entries(slots).reduce(
      (markup, [slot, value]) => replaceSlot(markup, slot, value),
      marketsTemplate,
    ),
  };
}
