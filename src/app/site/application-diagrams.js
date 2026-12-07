import diagramCallouts from "../../data/applications/diagram-callouts.json";

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
);

// The frame matches Automotive. Project the existing image coordinates into its
// centered object-fit: contain rectangle so nothing is stretched or clipped.
const frameWidth = 1320;
const frameHeight = 583;
const artworkInset = 4; // Equal percentage on each edge; the outer frame stays fixed.
const pointOnFrame = (illustration, x, y) => {
  const scale = (1 - 2 * artworkInset / 100) *
    Math.min(frameWidth / illustration.width, frameHeight / illustration.height);
  const width = illustration.width * scale;
  const height = illustration.height * scale;
  return [((frameWidth - width) / 2 + x * width / 100).toFixed(2),
    ((frameHeight - height) / 2 + y * height / 100).toFixed(2)];
};
const percent = (value, axis) => (100 * value / axis).toFixed(4) + "%";
const shortCalloutNames = {
  "speaker-headphone-microphone": "Speaker / Headphone / Mic",
  "intelligent-control-board": "Control Board",
  "wireless-communication": "Wireless Comms",
};

const cardAttributes = (item) => `href="#${escapeHtml(item.id)}" data-open-card="${escapeHtml(item.id)}"`;

export function applicationDiagram(key, illustration, items, { title, fallback = false } = {}) {
  const frameItems = items.map((item) => ({
    ...item,
    actual: pointOnFrame(illustration, item.x, item.y),
    pin: pointOnFrame(illustration, item.pinX ?? item.x, item.pinY ?? item.y),
  }));
  const callouts = frameItems.map((item) => {
    const [x, y, elbowX, elbowY, edge] = diagramCallouts[key][item.blockId];
    return { ...item, textAnchor: [x, y], edge, points: [[x, y], [elbowX, elbowY], item.pin] };
  });
  const leaders = callouts.map(({ points }) => {
    const path = points.map(([x, y]) => `${x},${y}`).join(" ");
    return `<polyline class="diagram-leader-halo" points="${path}" vector-effect="non-scaling-stroke"/><polyline points="${path}" vector-effect="non-scaling-stroke"/>`;
  }).join("");
  const pinLeaders = frameItems.filter(({ actual, pin }) => actual.join(",") !== pin.join(","))
    .map(({ actual: [x, y], pin: [px, py] }) => `<line x1="${x}" y1="${y}" x2="${px}" y2="${py}" vector-effect="non-scaling-stroke"/>`).join("");
  const labels = callouts.map((item) =>
    `<a class="diagram-name from-${item.edge}" ${cardAttributes(item)} style="--label-x:${percent(item.textAnchor[0], frameWidth)};--label-y:${percent(item.textAnchor[1], frameHeight)}" aria-label="${item.number}. ${escapeHtml(item.label)}">${escapeHtml(item.shortLabel || shortCalloutNames[item.blockId] || item.label)}</a>`,
  ).join("");
  const numbers = frameItems.map((item) =>
    `<a class="diagram-pin" ${cardAttributes(item)} style="--pin-x:${percent(item.pin[0], frameWidth)};--pin-y:${percent(item.pin[1], frameHeight)}" aria-label="${item.number}. ${escapeHtml(item.label)}" tabindex="-1">${item.number}</a>`,
  ).join("");
  const mobileKey = items.map((item) =>
    `<li><a ${cardAttributes(item)}><span class="diagram-key-number" aria-hidden="true">${item.number}</span><span>${escapeHtml(item.label)}</span></a></li>`,
  ).join("");
  const src = illustration.path + (illustration.revision ? `?v=${illustration.revision}` : "");
  return `<div class="system-hotspot-stage has-system-image application-diagram" style="--market-image-ratio:${frameWidth}/${frameHeight};--diagram-art-inset:${artworkInset}%">
    <div class="system-hotspot-image has-image diagram-art">
      <img src="${escapeHtml(src)}" alt="${escapeHtml(illustration.alt)}" width="${illustration.width}" height="${illustration.height}"${illustration.eager ? "" : ' loading="lazy"'}>
      <svg class="diagram-leaders" aria-hidden="true" focusable="false" viewBox="0 0 ${frameWidth} ${frameHeight}" preserveAspectRatio="none">${leaders}</svg>
      ${pinLeaders ? `<svg class="diagram-leaders diagram-pin-leaders" aria-hidden="true" focusable="false" viewBox="0 0 ${frameWidth} ${frameHeight}" preserveAspectRatio="none">${pinLeaders}</svg>` : ""}
      ${labels}${numbers}
    </div>
      <nav class="diagram-key" aria-label="${escapeHtml(title)} component key"><ul>${mobileKey}</ul></nav>
    ${fallback ? '<div class="system-hotspot-image market-stage-placeholder" data-system-image-fallback hidden>Exploded view unavailable</div>' : ""}
  </div>`;
}

const legacyDiagrams = {
  AUTOMOTIVE_DIAGRAM: {
    key: "automotive", title: "Automotive",
    file: "automotive-color-map", width: 1250, height: 520, alt: "Automotive application map",
    items: [
      ["tcu", "TCU", 59.12, 83.08],
      ["sensing-camera", "Sensing Camera", 40.88, 16.92],
      ["infotainment", "Infotainment", 77.03, 23.41],
      ["tpms", "TPMS", 77.88, 79.83],
      ["headlamp", "Headlamp", 22.46, 28.69],
      ["keyless-entry", "Keyless Entry", 77.88, 53.04],
      ["wireless-charging", "Wireless Charging", 40.54, 84.3],
      ["adas", "ADAS", 21.11, 78.62],
    ],
  },
  SERVER_DIAGRAM: {
    key: "server", title: "AI / HPC Server",
    file: "server-color-map", width: 1240, height: 570, alt: "AI and HPC server exploded diagram with six component hotspots",
    items: [
      ["cpu", "CPU / GPU VRM", 73, 48],
      ["gpu", "AI Accelerator Module", 80, 20, "AI Accelerator"],
      ["dcdc", "High-Current DC-DC Converter", 77, 75, "High-Current DC-DC"],
      ["lan", "High-Speed LAN / Ethernet Interface", 38, 84, "High-Speed LAN"],
      ["storage", "NVMe Storage / SSD", 22, 84, "NVMe Storage / SSD"],
      ["adapter", "Network Adapter / NIC", 47.15, 85.67, "Network Adapter / NIC"],
    ],
  },
  ROUTER_DIAGRAM: {
    key: "router", title: "Router",
    file: "router-map", width: 1240, height: 574, alt: "Exploded Wi-Fi router showing power, wireless and Ethernet modules",
    items: [
      ["acdc", "AC-DC Converter", 12, 44],
      ["dcdc", "DC-DC Converter", 37, 74],
      ["wifi", "WiFi Module", 84, 43],
      ["ethernet", "Ethernet Interface", 81, 74],
    ],
  },
  STB_DIAGRAM: {
    key: "stb", title: "Set Top Box",
    file: "set-top-box-map", width: 1240, height: 574, alt: "Exploded set-top box showing interface, power, signal and tuner modules",
    items: [
      ["interface", "Interface", 12, 59],
      ["dcdc", "DC-DC Converter", 26, 58],
      ["signal", "Signal Processor", 81, 38],
      ["rf", "RF Tuner", 81, 66],
    ],
  },
};

export function legacyApplicationDiagrams(path) {
  const names = path === "/applications/automotive" ? ["AUTOMOTIVE_DIAGRAM"] :
    path === "/applications/communication" ? ["SERVER_DIAGRAM", "ROUTER_DIAGRAM", "STB_DIAGRAM"] : [];
  return Object.fromEntries(names.map((name) => {
    const { key, title, file, width, height, alt, items } = legacyDiagrams[name];
    const image = { path: `/assets/applications/illustrative/${file}.webp`, width, height, alt, eager: key === "automotive" || key === "server" };
    return [name, applicationDiagram(key, image, items.map(([blockId, label, x, y, shortLabel], index) =>
      ({ blockId, label, x, y, shortLabel, id: key + "-" + blockId, number: index + 1 })), { title })];
  }));
}
