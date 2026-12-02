import { buildQueryString } from "../features/spec-search/query.js";

const catalogPrefix = "/api/application-catalog/";
const maxDimensionRequests = 6;
export const specificationSearch = "/tools/spec-search";
export const customCoilsFamily = "Custom Coils";

export class MarketCatalog {
  constructor() {
    this.requests = new Map();
  }

  request(key) {
    const cached = this.requests.get(key);
    if (cached && cached.expires > Date.now()) return cached.promise;
    const entry = { expires: Infinity };
    const request = (async () => {
      const response = await fetch(catalogPrefix + key, { signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error("Catalog request failed");
      const payload = await response.json();
      if (!payload.success) throw new Error("Catalog response unavailable");
      entry.expires = Date.now() + 300_000;
      return payload.data;
    })().catch((error) => {
      this.requests.delete(key);
      throw error;
    });
    entry.promise = request;
    this.requests.set(key, entry);
    return request;
  }

  read(path, suffix = "") {
    return this.request("series/" + path.split("/").map(encodeURIComponent).join("/") + suffix);
  }

  async selections() {
    const { exact, families } = await this.request("selections");
    return { byPath: new Map(exact.map((entry) => [entry.path, entry])), families };
  }

  async range(selections) {
    const ranges = [];
    for (let offset = 0; offset < selections.length; offset += maxDimensionRequests) {
      const batch = selections.slice(offset, offset + maxDimensionRequests);
      ranges.push(...await Promise.all(batch.map(({ path }) => this.read(path, "/dimensions"))));
    }
    return formatDimensionRange(ranges);
  }
}

export function exactSearchHref(selections) {
  if (!selections.length || selections.some((entry) => !entry || !entry.path || !entry.series ||
      !Number.isInteger(entry.rootId) || !Number.isInteger(entry.categoryId))) return null;
  const roots = [...new Set(selections.map(({ rootId }) => rootId))];
  const categories = new Set(selections.map(({ categoryId }) => categoryId));
  const paths = new Set(selections.map(({ path }) => path));
  const hasUnmappedMatch = selections.some(({ sameNamePaths }) => sameNamePaths?.some(
    ({ categoryId, path }) => categories.has(categoryId) && !paths.has(path),
  ));
  if (hasUnmappedMatch) return null;
  const series = [...new Set(selections.map((entry) => entry.series))];
  const query = buildQueryString(roots, [...categories], { series });
  return specificationSearch + "?" + query;
}

function formatDimensionRange(ranges) {
  const min = [];
  const max = [];
  for (let axis = 0; axis < 3; axis += 1) {
    const lows = ranges.map((range) => range.min[axis]).filter((value) => Number.isFinite(value) && value > 0);
    const highs = ranges.map((range) => range.max[axis]).filter((value) => Number.isFinite(value) && value > 0);
    if (!lows.length || !highs.length) return null;
    min.push(Math.min(...lows));
    max.push(Math.max(...highs));
  }
  const low = min.join(" × ");
  return min.every((value, axis) => value === max[axis]) ? low : low + " ~ " + max.join(" × ");
}
