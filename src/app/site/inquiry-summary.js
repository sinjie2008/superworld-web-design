import { meaningfulText } from "../catalog-availability.js";
import { bindSeriesDownload, imageNode } from "../catalog-series-media.js";
import { productFieldLabel } from "../product-pages.js";

const DIMENSION_KEYS = ["acf.length", "acf.width", "acf.height"];

export function renderInquirySummary(state, escape, emptyAction) {
  if (state.inquiryQueryKey && state.inquiryResolvedKey !== state.inquiryQueryKey) {
    return '<div class="inquiry-empty" role="status">Loading selected products…</div>';
  }
  if (!state.inquiryProducts.length) {
    return `<div class="inquiry-empty"><h3>Your inquiry cart is empty.</h3>${emptyAction}</div>`;
  }

  const datum = (label, value) => `<div><dt>${escape(label)}</dt><dd>${value}</dd></div>`;
  return state.inquiryProducts.map((product, index) => {
    const sku = escape(meaningfulText(product.sku) || meaningfulText(product.name) || `Part ID ${product.id}`);
    const title = `<h3>${sku}</h3>`;
    const quantity = `<div class="cart-quantity">
      <span class="cart-quantity-label">Quantity</span>
      <div class="quantity">
        <button type="button" data-qty="${index}" data-delta="1" aria-label="Increase quantity for ${sku}">+</button>
        <output aria-label="Quantity for ${sku}">${state.cart[index]}</output>
        <button type="button" data-qty="${index}" data-delta="-1" aria-label="Decrease quantity for ${sku}">−</button>
      </div>
      <button class="cart-remove" type="button" data-remove="${index}" aria-label="Remove ${sku} from inquiry">Remove</button>
    </div>`;
    const frame = (content) => `<article class="cart-row" data-cart-row="${index}" data-cart-product-id="${product.id}">
      <div class="cart-number"><span class="cart-item-label">Item </span>${index + 1}</div>
      <div class="cart-product">${content}</div>
      ${quantity}
    </article>`;

    if (product.status) {
      const message = product.status === "not-found" ? "Selected product not found." : "Product data unavailable.";
      return frame(`${title}<p class="inquiry-error" role="status">${message}</p>`);
    }

    const values = product.fields.flatMap((field) => {
      const raw = product.values?.[field.key];
      const value = typeof raw === "boolean" ? String(raw) : meaningfulText(raw);
      return value === null || /^(?:NaN|X{4,})$/i.test(value)
        ? []
        : [{ key: field.key, label: productFieldLabel(field), value }];
    });
    const dimensions = values.filter(({ key }) => DIMENSION_KEYS.includes(key));
    const axes = DIMENSION_KEYS.map((key) => dimensions.find((field) => field.key === key));
    const mm = axes.every((axis) => axis?.label.endsWith("(mm)") && /^\d+(?:\.\d+)?$/.test(axis.value));
    const dimensionHtml = mm
      ? datum("L × W × H", escape(axes.map(({ value }) => value).join(" × ") + " mm"))
      : dimensions.length
        ? dimensions.map(({ label, value }) => datum(label, escape(value))).join("")
        : datum("Dimensions", "Unavailable");
    const packing = product.packing
      ? `${product.packing.type ? `(${escape(product.packing.type)}) : ` : ""}${escape(product.packing.value)}`
      : "Unavailable";
    const specifications = values.filter(({ key }) => !DIMENSION_KEYS.includes(key));
    const specificationHtml = specifications.length
      ? specifications.map(({ label, value }) => datum(label, escape(value))).join("")
      : datum("Technical specifications", "Unavailable");
    const documents = product.documents.length
      ? product.documents.map((asset, i) =>
          datum(product.documents.length > 1 ? asset.label || "Specification" : "Specification",
            `<a class="cart-download" data-cart-download="${i}" href="${escape(asset.url)}" download="${escape(asset.filename)}" aria-label="Download ${escape(asset.filename)} for ${sku}">Download</a>`)).join("")
      : datum("Specification", "PDF unavailable");

    return frame(`<div class="cart-product-top">
      <div class="cart-image" data-cart-image><span>Image unavailable</span></div>
      <div class="cart-product-copy">
        ${title}
        <p class="cart-series">${escape(product.series)} <span>· Part ID ${product.id}</span></p>
        <dl class="cart-dimensions">${dimensionHtml}${datum("SPQ", packing)}</dl>
      </div>
      <div class="cart-category"><strong>Category</strong>
        <p>${product.category.map(escape).join(" &gt; ") || "Unavailable"}</p>
      </div>
    </div>
    <dl class="cart-specs">${specificationHtml}${documents}</dl>`);
  }).join("");
}

export function bindInquiryMedia(container, products) {
  const productsById = new Map(products.map((product) => [product.id, product]));
  container.querySelectorAll("[data-cart-product-id]").forEach((row) => {
    const product = productsById.get(Number(row.dataset.cartProductId));
    if (!product || product.status) return;
    const frame = row.querySelector("[data-cart-image]");
    const placeholder = frame.firstElementChild;
    const showImage = (index) => {
      if (!frame.isConnected) return;
      const asset = product.images[index];
      if (!asset) {
        frame.replaceChildren(placeholder);
        return;
      }
      frame.replaceChildren(imageNode(asset, `${product.sku || product.name} product image`, {
        onError: () => showImage(index + 1),
      }));
    };
    if (product.images.length) showImage(0);
    row.querySelectorAll("[data-cart-download]").forEach((link) => {
      bindSeriesDownload(link, product.documents[Number(link.dataset.cartDownload)], {
        onError: (unavailable) => {
          if (!link.isConnected) return;
          if (unavailable) link.removeAttribute("href");
          link.textContent = unavailable ? "PDF unavailable" : "Download failed. Try again";
          link.setAttribute("aria-label", link.textContent);
        },
      });
    });
  });
}
