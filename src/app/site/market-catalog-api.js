import { publishedSeriesPaths } from "./market-data.js";
import { resolveFamilies } from "./market-families.js";

export const marketCatalogPrefix = "/api/application-catalog/";

const json = (body, status = 200) => Response.json(body, { status });
const unavailable = (status) => json({ success: false }, status);
const dimensionKeys = ["acf.length", "acf.width", "acf.height"];
const headers = { accept: "application/json" };

async function catalogData(url) {
  const response = await fetch(url, { headers, redirect: "error", signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error("Catalog request failed");
  const payload = await response.json();
  if (!payload.success || !payload.data) throw new Error("Invalid catalog response");
  return payload.data;
}

function positiveDimension(raw) {
  const value = typeof raw === "string" ? raw.trim() : raw;
  if (typeof value !== "number" &&
      (typeof value !== "string" || !/^\+?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value))) {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

async function seriesDimensions(url, path) {
  url.searchParams.set("per_page", "100");
  const min = [null, null, null];
  const max = [null, null, null];
  let lastPage = 1;
  let total;
  let seen = 0;
  for (let page = 1; page <= lastPage; page += 1) {
    url.searchParams.set("page", String(page));
    const { series, parts, pagination } = await catalogData(url);
    if (series?.type !== "series" || series.path !== path || !Array.isArray(parts) ||
        pagination?.page !== page || !Number.isInteger(pagination.last_page) ||
        pagination.last_page < page || !Number.isInteger(pagination.total) ||
        (page > 1 && (pagination.last_page !== lastPage || pagination.total !== total))) {
      throw new Error("Invalid catalog parts page");
    }
    lastPage = pagination.last_page;
    total = pagination.total;
    seen += parts.length;
    for (const part of parts) {
      dimensionKeys.forEach((key, axis) => {
        const value = positiveDimension(part.values?.[key]);
        if (value === null) return;
        min[axis] = Math.min(min[axis] ?? value, value);
        max[axis] = Math.max(max[axis] ?? value, value);
      });
    }
  }
  if (seen !== total) throw new Error("Incomplete catalog parts response");
  return { min, max };
}

function mediaUrl(value, base) {
  if (typeof value !== "string" || !value.startsWith("/api/media/public.php?")) return null;
  const media = new URL("media/public.php", base);
  const path = new URL(value, base).searchParams.get("path");
  if (!path) return null;
  media.searchParams.set("path", path);
  return "/api/media/public.php?" + media.searchParams.toString();
}

function partSample(part) {
  if (!part?.sku) return null;
  const dimensions = ["acf.length", "acf.width", "acf.height"].map((key) => {
    const value = String(part.values?.[key] ?? "");
    return /^\d+(?:\.\d+)?$/.test(value) && Number(value) > 0 ? value : null;
  });
  return {
    sku: part.sku,
    dimensions: dimensions.every(Boolean) ? dimensions : null,
  };
}

export class MarketCatalogApi {
  async indexFor(base) {
    if (this.index?.base === base.href && this.index.expires > Date.now()) return this.index;
    const roots = await catalogData(new URL("tree", base));
    if (!Array.isArray(roots) || !roots.length) throw new Error("Catalog tree unavailable");
    const entries = [];
    const names = new Map();
    function visit(node, rootId, parent) {
      if (node.type === "series" && parent && typeof node.name === "string" &&
          typeof node.path === "string" && Number.isInteger(node.id) &&
          Number.isInteger(parent.id) && Number.isInteger(rootId)) {
        const entry = {
          id: node.id, path: node.path, rootId, categoryId: parent.id,
          series: node.name, partCount: node.partCount,
        };
        entries.push(entry);
        const name = node.name.toLowerCase();
        if (!names.has(name)) names.set(name, []);
        names.get(name).push(entry);
      }
      for (const child of node.children ?? []) visit(child, rootId, node);
    }
    for (const root of roots) visit(root, root.id, null);
    for (const entry of entries) {
      const others = names.get(entry.series.toLowerCase()).filter((other) => other.id !== entry.id);
      if (others.length) entry.sameNamePaths = others.map(({ path, categoryId }) => ({ path, categoryId }));
    }
    const exact = entries.filter((entry) => publishedSeriesPaths.has(entry.path));
    const families = resolveFamilies(entries);
    const byPath = new Map([...exact, ...Object.values(families).flat()].map((entry) => [entry.path, entry]));
    this.index = { base: base.href, expires: Date.now() + 60_000, exact, families, byPath };
    return this.index;
  }

  async handle(request, apiBase) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { allow: "GET, HEAD" } });
    }
    const url = new URL(request.url);
    const segments = url.pathname.slice(marketCatalogPrefix.length).split("/");
    const resourceType = segments.shift();
    if (resourceType !== "series" && !(resourceType === "selections" && !segments.length)) {
      return unavailable(404);
    }
    const mode = ["parts", "dimensions"].includes(segments.at(-1)) ? segments.pop() : null;
    const path = segments.join("/");
    if (resourceType === "series" && !publishedSeriesPaths.has(path) && mode !== "dimensions") {
      return unavailable(404);
    }
    if (!apiBase) return unavailable(503);

    try {
      const base = new URL(apiBase);
      if (!["http:", "https:"].includes(base.protocol) || base.username || base.password) {
        return unavailable(503);
      }
      base.pathname = base.pathname.replace(/\/?$/, "/");
      if (resourceType === "selections") {
        const { exact, families } = await this.indexFor(base);
        return request.method === "HEAD" ? new Response(null) : json({ success: true, data: { exact, families } });
      }
      if (mode === "dimensions" && !publishedSeriesPaths.has(path)) {
        if (!(await this.indexFor(base)).byPath.has(path)) return unavailable(404);
      }
      const upstream = new URL("series/" + segments.map(encodeURIComponent).join("/"), base);
      if (mode === "dimensions") {
        upstream.pathname += "/parts";
        const data = await seriesDimensions(upstream, path);
        return request.method === "HEAD" ? new Response(null) : json({ success: true, data });
      }
      if (mode === "parts") {
        upstream.pathname += "/parts";
        upstream.searchParams.set("per_page", "1");
      }
      const response = await fetch(upstream, {
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) return unavailable(response.status === 404 ? 404 : 502);
      const payload = await response.json();
      const data = payload?.data;
      const resource = mode === "parts" ? data?.series : data?.resource;
      if (!payload.success || resource?.type !== "series" || resource.path !== path) {
        return unavailable(502);
      }

      const entry = mode === "parts" ? null : await this.indexFor(base)
        .then(({ byPath }) => byPath.get(path)).catch(() => null);
      const output = mode === "parts"
        ? partSample(data.parts?.[0])
        : {
            name: resource.name,
            image: mediaUrl(data.media?.series_product_image, base),
            datasheet: mediaUrl(data.media?.series_product_spec, base),
            search: entry?.id === resource.id && !entry.sameNamePaths?.some((other) => other.categoryId === entry.categoryId)
              ? { rootId: entry.rootId, categoryId: entry.categoryId, series: entry.series }
              : null,
          };
      if (request.method === "HEAD") return new Response(null);
      return json({ success: true, data: output });
    } catch {
      return unavailable(502);
    }
  }
}
