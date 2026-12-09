import { catalogValueState, meaningfulText } from "./catalog-availability.js";
import { mediaFrom } from "./catalog-series-media.js";
import { productApi } from "./product-api.js";

const PACKING_KEYS = ["spq", "acf.spq", "series_spq_per_reel", "tape_chip_per_reel"];
const SUMMARY_UNIT_KEYS = new Set(["acf.insertion_loss", "acf.power", "acf.module_length", "acf.module_width"]);

function packingFor(part, fields, metadata) {
  const sources = [
    ...fields.filter(({ key }) => PACKING_KEYS.includes(key))
      .map((field) => ({ ...field, value: part.values?.[field.key] })),
    ...PACKING_KEYS.flatMap((key) => metadata.filter((field) => field.key === key)),
  ];
  const packing = sources.find(({ value }) => catalogValueState(value) === "available");
  if (!packing) return null;
  const type = meaningfulText(packing.label)?.match(/\bper\s+(.+)$/i)?.[1].toLowerCase() || "";
  return { value: packing.value, type };
}

function partMedia(part, fields, kind) {
  const assets = new Map();
  for (const field of fields) {
    if (field.type !== "file" || !part.mediaDetails?.[field.key]) continue;
    const asset = mediaFrom(part, field.key, kind);
    if (asset && !assets.has(asset.url)) assets.set(asset.url, { ...asset, label: field.label });
  }
  return [...assets.values()];
}

function needsSummaryUnit(field, part) {
  return SUMMARY_UNIT_KEYS.has(field.key) && !field.unit &&
    !/[([]/.test(field.label) &&
    /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(meaningfulText(part.values?.[field.key]) ?? "");
}

async function seriesSpecifications(path, id, signal) {
  try {
    const summary = await productApi.seriesSummary(path, { signal });
    return summary.series?.id === id && summary.series.path === path ? summary.specifications : null;
  } catch (error) {
    if (signal.aborted) throw error;
    return null;
  }
}

async function loadSeriesParts(path, selections, results, signal) {
  const firstId = selections[0].series.id;
  try {
    const detail = await productApi.series(path, { signal });
    if (detail.resource.id !== firstId || detail.resource.path !== path) {
      throw new Error("Selected series data is inconsistent.");
    }

    const remaining = new Map(selections.map((part) => [part.id, part]));
    const seriesImage = mediaFrom(detail, "series_product_image", "image");
    const seriesPdf = mediaFrom(detail, "series_product_spec", "pdf");
    let specifications;
    let page = 0;
    let lastPage;
    do {
      const response = await productApi.parts(path, { signal, page: ++page, perPage: 100 });
      if (response.series.id !== firstId || response.series.path !== path) {
        throw new Error("Selected series parts are inconsistent.");
      }
      lastPage = response.pagination.last_page;
      for (const part of response.parts) {
        const selection = remaining.get(part.id);
        if (!selection || part.sku !== selection.sku) continue;
        const needsUnits = response.fields.some((field) => needsSummaryUnit(field, part));
        if (needsUnits && specifications === undefined) {
          specifications = await seriesSpecifications(path, firstId, signal);
        }
        const fields = response.fields.map((field) => {
          const unit = specifications?.[field.key]?.unit;
          return unit && needsSummaryUnit(field, part) ? { ...field, unit } : field;
        });
        const images = partMedia(part, fields, "image");
        if (seriesImage && !images.some(({ url }) => url === seriesImage.url)) images.push(seriesImage);
        const documents = partMedia(part, fields, "pdf");
        results.set(part.id, {
          ...part,
          fields: fields.filter(({ key, type }) => type !== "file" && !PACKING_KEYS.includes(key)),
          series: detail.resource.name,
          category: detail.breadcrumb.filter(({ type }) => type === "category").map(({ name }) => name),
          packing: packingFor(part, fields, detail.metadata),
          images,
          documents: documents.length ? documents : seriesPdf ? [seriesPdf] : [],
        });
        remaining.delete(part.id);
      }
    } while (remaining.size && page < lastPage);
  } catch (error) {
    if (signal.aborted) throw error;
  }
}

export async function loadInquirySelection(ids, signal) {
  const results = new Map(ids.map((id) => [id, { id, status: "unavailable" }]));
  const grouped = new Map();
  for (let offset = 0; offset < ids.length; offset += 100) {
    const batch = ids.slice(offset, offset + 100);
    try {
      const { parts } = await productApi.searchPartIds(batch, { signal });
      const found = new Map(parts.map((part) => [part.id, part]));
      for (const id of batch) {
        const selection = found.get(id);
        if (!selection) {
          results.set(id, { id, status: "not-found" });
          continue;
        }
        results.set(id, { id, sku: selection.sku, status: "unavailable" });
        const path = selection.series?.path;
        if (!path) continue;
        if (!grouped.has(path)) grouped.set(path, []);
        grouped.get(path).push(selection);
      }
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  const series = [...grouped];
  for (let offset = 0; offset < series.length; offset += 4) {
    await Promise.all(series.slice(offset, offset + 4).map(([path, selections]) =>
      loadSeriesParts(path, selections, results, signal)));
  }
  return ids.map((id) => results.get(id));
}
