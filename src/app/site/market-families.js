const automotiveEmc = "automotive-products/automotive-emc-components/";
const automotiveMagnetic = "automotive-products/automotive-magnetic-components/";
const generalEmc = "general-products/emc-components/";
const generalMagnetic = "general-products/magnetic-components/";
const transformers = "general-products/transformer/";
const converter = transformers + "power-converter-transformer";

// Resolve family labels within their engineering category. Core assignments come
// from the model-specific drawings for these power converter transformers.
const familyRules = new Map([
  ["ZQ", [automotiveEmc + "automotive-ferrite-chip-bead", /^ZQ\d/]],
  ["ZQ Large Current", [automotiveEmc + "automotive-ferrite-chip-bead-large-current", /^ZQ\d/]],
  ["PIAQ", [automotiveMagnetic + "automotive-molded-power-inductor", /^PIAQ\d/]],
  ["PICQ", [automotiveMagnetic + "automotive-molded-power-inductor", /^PICQ\d/]],
  ["PIFQ", [automotiveMagnetic + "automotive-molded-power-inductor", /^PIFQ\d/]],
  ["WAQ", [automotiveMagnetic + "automotive-common-mode-choke", /^WAQ/]],
  ["PBP", [generalMagnetic + "molded-power-inductor", /^PBP\d/]],
  ["SMF", [generalMagnetic + "trans-inductor-voltage-regulator-inductor", /^SMF\d/]],
  ["SMC", [generalMagnetic + "power-bead", /^SMC\d/]],
  ["SPQ", [generalMagnetic + "planar-inductor", /^SPQ\d/]],
  ["Z", [generalEmc + "ferrite-chip-bead", /^Z\d/]],
  ["Z Large Current", [generalEmc + "ferrite-chip-bead-large-current", /^Z\d/]],
  ["SPA", [generalMagnetic + "semi-shielded-power-inductor", /^SPA\d/]],
  ["PNS", [generalMagnetic + "semi-shielded-power-inductor", /^PNS\d/]],
  ["SPS", [generalMagnetic + "semi-shielded-power-inductor", /^SPS\d/]],
  ["SDB", [generalMagnetic + "shielded-power-inductor", /^SDB\d/]],
  ["PDC", [generalMagnetic + "unshielded-power-inductor", /^PDC\d/]],
  ["SLT", [transformers + "lan-transformer", /^SLT\d/]],
  // STB and STF are separately named series in the same choke category.
  ["W", [generalMagnetic + "common-mode-choke", /^W/]],
  ["SPTPQ", [transformers + "planar-transformer", /^SPTPQ/]],
  ["L", [generalEmc + "multilayer-power-chip-inductor", /^L\d/]],
  ["C", [generalEmc + "chip-inductor", /^C\d/]],
  ["SCI", [generalMagnetic + "ceramic-wire-wound-inductor", /^SCI\d/]],
  ["WI", [generalMagnetic + "wire-wound-inductor", /^WI\d/]],
  ["EP Core", [converter, /^(?:SEPA7HSF-50370|SEPA7HTF-50741)$/]],
  ["EE Core", [converter, /^(?:SEEA5HSF-50542|SEEB0VTF-50728)$/]],
  ["EFD Core", [converter, /^(?:EFDB5HSF-10321|EFDB5HTF-50733)$/]],
]);

function matchesFamily(rule, path, seriesName) {
  const [category, pattern] = rule;
  return path.slice(0, path.lastIndexOf("/")) === category && pattern.test(seriesName);
}

export function resolveFamilies(entries) {
  return Object.fromEntries([...familyRules].map(([name, rule]) => [
    name,
    entries.filter((entry) => entry.partCount > 0 && matchesFamily(rule, entry.path, entry.series)),
  ]));
}
