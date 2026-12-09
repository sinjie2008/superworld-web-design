# LO Wireframe Project Memory

## Project snapshot

- Project ID: `appgprj_6a573c28aa488191a3f5547d0918f47b`
- Public site: `https://lo-wireframe.yoongsinjie.chatgpt.site`
- Snapshot date: 2026-07-30
- Stack: static site build using esbuild and Sass.

## Durable decisions

- Specification Search reads the existing MySQL-backed `/api/spec-search/` endpoints through the local same-origin proxy. Its Inquiry action passes repeated positive `inquiry` IDs and matching `sku` parameters.
- Inquiry identifies selected parts with the Public Product API’s exact `search?part_ids[]` mode. It verifies each result against its canonical Series and Parts responses, keeps URL ID order, and starts each part at quantity 1. Existing category, Series and SKU query parameters remain navigation context.
- Removing a cart row also removes its `inquiry` parameter; decrementing quantity 1 removes the row.
- Product root, group, and family pages hydrate from FECS. Every Series route discovered from the live Tree mounts the shared Series detail shell using the canonical API path and ID.
- Series detail renders Specifications in the order supplied by the FECS single-series **specificationSummary** array. Product Type and Dimensions belong in the overview. Show the separate FECS Product Type when it differs from the category heading. Summary cards stay on one row from 1025 px and wrap up to four per row at 561–1024 px or two per row at 560 px and below. Keep the detail metadata and category batch aggregates for their existing consumers. Catalog Manager stores the original electrical test conditions and the API formats the compact frequency display.
- Series selections use current API part IDs and persist across filtering and paging. Estimated loss uses paired, valid DCR and current values for each selected part with explicit unit conversion and the legacy defaults for bare catalog values.
- Series detail and embedded parts tables share `series-detail-*` CSS classes. The Series section navigation sticks 16 px below the measured site header. Section jumps account for both sticky bars. Horizontally center buttons by scrolling `.series-detail-section-nav`, since button `scrollIntoView()` also moves the page vertically.
- Series Detail applies section backgrounds to full-width outer sections and uses an inner `.container` for content. Enquiry applies its background to `.series-detail-selection-cta` and omits the divider below the card.
- The shared Our Products menu links to both `/products/general` and `/products/automotive`.
- The Company Product Lines and Home core product lines use the same category lists, family artwork and card frames. Both render the same card layout when switching between General and Automotive.
- Applications is a direct link to `/applications` in the shared navigation. The overview page links to the individual markets from its cards.
- The compact navigation uses the shared desktop header links as its route source. The native dialog opens at widths up to 1024 px, and up to 1366 px with a coarse primary pointer and no hover. Changes to the breakpoint must update `_header.scss` and `mobile-navigation.js` together.
- Compact product navigation loads the same FECS tree index as the catalog pages. Group labels open their existing pages, adjacent disclosure buttons expand children, and subcategory links use the same section IDs rendered on category pages.
- The compact menu list scrolls within `.mobile-navigation__nav`. The search and footer sit outside that region, and the outer panel can scroll when the viewport cannot fit the controls. Reset the list scroll after opening the dialog, since a hidden scroll container can retain its previous position.
- Compact submenu dividers appear between visible groups. The first visible group stays flush after search hides earlier groups.
- The compact navigation panel slides up when its dialog opens. Apply the animation only when reduced motion is off so keyboard focus and scroll locking still take effect immediately.
- Compact navigation highlights pair the corporate green background with white labels and chevrons. Keep the state styles scoped to the dialog, including when a touch browser retains `:hover` after a tap.
- The compact navigation footer links to the company's official WeChat QR image and LinkedIn profile. The contact page at `https://www.superworld.com.sg/connect-us/` lists both destinations. Website translations require a supported deployment configuration for this frontend.
- The Contact Us page lives at `/support` and uses the `type` query parameter for General Inquiry, Request for Quotation, Technical Support, Quality / Complaint, Book An Appointment, and Anonymous layouts.
- Book An Appointment adds location and preferred-date fields; Anonymous omits contact and business fields while keeping attachment and remarks.
- The Support page locations section is a responsive slider across all six company offices: three cards on desktop, two on tablet, and one on mobile. It advances one card every 4.5 seconds, loops to the start, pauses on hover/focus or reduced-motion settings, and keeps manual Prev/Next controls without a position counter.
- Inquiry and Support text, date, and select controls share a 52 px standard height; selects use the same custom chevron with consistent right spacing.
- Support product categories use a searchable, grouped multi-checkbox picker with subcategories. Selecting Other reveals a required free-text field.
- Selecting a Support product subcategory reveals an inline optional field for its series name or part number; clearing the checkbox hides and disables that field.
- Support inquiry fields and the Contact/Business column rows align to shared vertical positions. Nested two-field groups use a 14 px row gap without last-child grid stretching, and both bordered detail panels share the same height.
- The Global Presence `/locations` page defaults to the `ALL` filter and groups visible cards under `OFFICE`, `AGENT`, and `DISTRIBUTOR` labels. Search and category filters hide any group whose cards have no matches.
- The Regional Support map on Home and Global Presence starts with Singapore (HQ) selected. Rotation begins when the map enters view and stops after a location is selected manually.
- The `/locations` category filter is URL-addressable through `?category=office`, `?category=agent`, and `?category=distributor`; selecting `ALL` removes the parameter. Direct links and browser history restore the selected category.
- The `/locations` filter toolbar uses a dedicated two-column grid on desktop: four 96 px category buttons, a 24 px gap, a flexible search field, and 31 px symmetric vertical padding. At 760 px and below it stacks the tabs above search; at 560 px and below the tabs keep their 96 px width and scroll inside their own container without a visible scrollbar.
- Every application-market detail item displays a descriptive `Explore <item>` link centered below its separate image placeholder when a destination exists. AI, HPC & Emerging Tech links use `?system=server`, `?system=router`, and `?system=settopbox` to activate communication tabs. Automotive links use `?application=<slug>` to open and scroll to the matching automotive sub-application card without rendering or normalizing a `system` parameter. Other markets show a non-interactive `Details unavailable` label until destinations exist.
- Mapped sub-application blocks use `View Bundle` to query the exact union of their live catalog series. Shared application catalog endpoints resolve published paths and category-scoped families from the FECS tree, then read all part pages for the independent length, width, and height ranges. Unmapped guidance retains Technical Support.
- Specification Search reparses `window.location.search` on every `initialize()` call so first-time SPA navigation applies query parameters immediately.
- Every application `series-chip` reveals dimensions and a Series-specific search link on hover, keyboard focus or selection. The row keeps the panel open so the link remains reachable, and clicking pins it until the chip is clicked again. If the catalog has no published match, the panel shows the unavailable state and Custom Coils links to Technical Support.
- Spec Search uses repeated `root` parameters for a cross-root selection, repeated `category` for leaf categories and repeated `filter.series` for canonical names. Cross-root results use `root_id: null` and the selected category scope in one Products API request. The bare URL shows the full catalog. A resolved application link always includes the matching categories and series.
- Application detail CTA button groups stay on one horizontal row on desktop and may wrap only on narrow mobile layouts.
- All empty `.ph` image placeholders use the shared `placeholderImage()` helper with dimension-only `https://placehold.co/{width}x{height}` URLs; meaningful context stays in `alt` text and existing real images remain unchanged.
- The Support hero logo slot uses a 430 × 152 `https://placehold.co/` image, preserving the original 215:76 logo ratio while the existing CSS scales it within the container on smaller screens.
- The Quality hero brand slot uses a 420 × 148 `https://placehold.co/` image. Its desktop shell uses `var(--container-width)` and its panel is 410 px high; at 680 px and below the existing `height:auto` rule keeps the stacked mobile layout content-driven.
- Quality certificate cards render a real 300 × 201 `https://placehold.co/` `<img>` inside `.quality-certificate-visual`; the existing visual frame and Certification tag remain, and `object-fit:contain` keeps the placeholder dimensions readable at responsive card widths.
- The Event Calendar route omits its `.page-intro`; the page starts with the shared news hero immediately after the breadcrumb while other routes keep their intro sections.
- Image fitting is purpose-driven: banners, heroes, cards, thumbnails, and photographic placeholders use the reusable `image-cover` container class with hidden overflow; logos, certificates, full-product imagery, maps, and technical diagrams remain `contain`.
- `src/app/seo.js` owns metadata for the 20 original canonical routes and generic fallback metadata for dynamic product routes. The worker renders title, description, canonical, robots, Open Graph, Twitter, JSON-LD, and a crawlable heading fallback before client JavaScript runs.
- `/robots.txt` and `/sitemap.xml` are generated by `src/app/worker.js`; sitemap entries come only from indexable metadata records. Unknown routes return a noindex 404, and known non-root trailing-slash URLs redirect permanently to the canonical path.
- `/inquiry` and `/thank-you` are intentionally `noindex,follow` because they are transactional cart/confirmation states. All other registered pages are indexable.
- Social metadata uses the generated `/assets/og.png` card. Structured data is limited to content-backed Organization, WebSite, BreadcrumbList, Product, and ContactPage entities.
- All page-level content boundaries derive from the shared `--container-width` token. Full-bleed visuals may span the viewport, but their readable content, top-level anchor navigation, confirmation panels, and every `.container` must stay within that boundary at desktop, tablet, and mobile widths.
- Shared paragraphs have no global character-based maximum width; their width comes from the parent container or an explicit component-specific rule.
- The shared header and footer use the color Penpot artwork at its native 453:168 ratio. The header brand is 160 px wide through 560 px and 178 px in the wider compact layout, with automatic image height inside the 72 px primary navigation.
- Every shared `.hero-brand` renders a 560 × 320 dimension-only `placehold.co` image with 280w, 560w, 840w, and 1120w `srcset` candidates, contextual alt text, and a preserved 7:4 ratio. The company hero slider uses the same helper for all three slides.
- The News feature carousel keeps 44 px dot buttons while rendering 34 × 8 px rectangular indicators through `::before`; its `.carousel.news-feature-carousel` rules must outrank the later global carousel normalization. The News search places borders on its input and button rather than the grid wrapper so the control stays single-bordered.
- News detail pages keep the `Share` label outside the image-backed `.socials` component. `.news-share` aligns the label and icon group with a 12 px gap so the label cannot overlap the icons; footer social icons continue using `.socials` alone.
- Header News mega-menu event placeholders are 320 × 130 and explicitly reset `.ph` minimum height to zero; otherwise the shared 180 px placeholder minimum forces cropping and hides the dimension label.
- The Achievements detail sections use a dedicated desktop hierarchy of 32 px section titles, 24 px award titles, 14 px years, and 13 px descriptions. Distinguished keeps its heading above the two-column grid with a 540:620 image frame; Customer places its heading inside the left column so it aligns with the 540:670 image frame. Both sections become text-first single columns at 560 px and below.

## Known pitfalls

- Catalog missing-data diagnostics are development-only. `npm run dev`/`build:dev` compile them ON; `build:prod`/default `build` compile them OFF. All diagnostic calls/metadata must stay inside `__CATALOG_DIAGNOSTICS__` guards; the diagnostic Sass partial must never be imported by the production style entry. Production builds run the generated-worker leakage checker.
- `.gitattributes` keeps `src/pages/**/*.html` as LF on Windows. Git autocrlf previously converted 20 unchanged route fragments to CRLF and caused the pinned Prettier gate to fail; keep the LF rule aligned with the existing formatter config.
- `CatalogMissingDiagnostics` owns its overlay controls, ResizeObserver, window/document listeners and frame; ProductPages.cancel destroys it. Table repaint prunes detached targets, and route/request identity guards prevent stale diagnostics.
- Product introduction diagnostics use the actual landing or category response and the matching DOM binding marker. A successful General or Automotive response with no custom introduction uses the page's authored copy. A failed request keeps its own diagnostic.
- Product category pages hydrate CSV-backed `content` and registered public `media` from `/api/categories/{path}`. The EMC category owns both its 560 × 320 page hero and its separate 1320 × 420 banner on General. The icon belongs to the child category. Category Fields Set still contains separate scoped variables.
- Series technical sections and section navigation are built from available metadata and registered media. Summary supplies engineering displays, part count and canonical media status. Verified part media can override the Series image or datasheet.
- Features use fresh nodes containing allowed formatting from an inert template. The legacy feature keys are used when the consolidated feature list lacks meaningful entries.
- Required public fields retain their columns. The successful, unfiltered Facets response supplies the Series-wide evidence for optional columns, including values on later pages and numeric zero.
- Start the preview again after rebuilding: it imports the worker once. `npm run dev` always rebuilds ON; `node scripts/dev.mjs` serves the existing artifact. Loopback is the default; broad --host binding is an explicit exposure choice. Mode-specific asset query keys prevent cached development assets crossing into production.
- Separate backend follow-up: standalone manager/mutation routes have no repository auth guard; Laravel middleware defaults empty. Legacy publicCatalogSnapshot does not filter public-hidden fields. Frontend build isolation does not remediate backend access control; no PHP/data changes belong to this diagnostics task.

- Keep the Specification Search and Inquiry query schema aligned; the Inquiry action must navigate to `/inquiry`, not open a `mailto:` URL.
- Bump the affected asset query version in `src/pages/layouts/document.html` when its source changes so returning visitors load the new build. Page templates are bundled into `app.js`, so a markup change also needs a new app version.
- Product table values and IDs come from the live API. A Series renders only applicable data and exposes an error or retry state when a required request fails. Development diagnostics classify missing field values and unverified mappings.
- Series Detail pairs Send Inquiry with Download Spec in the Enquiry card when a verified datasheet is available. The Downloads section lists additional files with distinct URLs.
- The shared Series table uses Fields order and labels, with explicit units where declared. Registered, verified media details and file Facet counts control optional downloads. The GLB viewer is served as a same-origin module and loads only when a valid model is opened or is the sole product media.
- Family rows retain the original table markup. Rows visible for 200 ms load API facets with at most four requests in flight and a 15-second, 64-entry runtime cache. Skip queued rows that leave view. Map dimensions, impedance, DCR (converted from mΩ to Ω for the default family heading), and current into the existing cells. Development also fetches public definitions to diagnose empty required ranges; optional empty values and all production output have no missing-value outline.
- On Windows, npm scripts must not invoke a bare `bash`: CMD resolves `C:\Windows\System32\bash.exe` before Git Bash, and Git may also check shell scripts out with CRLF. The build entry point is therefore `node scripts/build.mjs`, so `npm run build` and `npm run dev` work consistently in CMD, PowerShell, and POSIX shells.
- A green bundle does not exercise live data paths; final validation must include browser-console checks and real Public Product API and Specification Search initialization.
- Specification Search scoping must preserve the former build semantics: integration tokens and sizing belong on the scope wrapper, while standalone `:root`, `html`, and `body` rules stay nested descendants rather than becoming wrapper `&` rules. Mapping `body { margin: 0 }` onto the wrapper removes the shared `.container` margins and enlarges the page title; compare wrapper geometry and screenshots against baseline after SCSS changes.

- The General Components Chip Array Ferrite Bead card links to `/products/general/emc#superworld_electronics_products_general_emc_chip_array_ferrite_bead`; update the asset query version in `src/pages/layouts/document.html` whenever client assets change.

## Typography and spacing system

- Shared type roles use Poppins for headings, navigation, and actions, and Inter for body copy, labels, form controls, and tables.
- Responsive type tokens are: page title 28-42 px, section title 22-29 px, subheading 18-20 px, card title 16 px, body 14 px (15 px on narrow viewports), label 13 px, caption 12 px, action 13 px, and table content 14 px. Mobile text-entry controls use 16 px to avoid browser zoom and improve readability.
- Every `.card` and `*-card` uses the shared card roles: 16 px titles, 14 px desktop body text, 15 px narrow-view body text, and 13 px tags/chips/badges. Numeric callouts such as `.design-card-number` keep their emphasis size.
- Home news and certification card tags share the borderless style in `components/_cards.scss` and use `--color-card-tag-bg` and `--color-card-tag-text` for their palette.
- Pair `--color-green-surface` (#297d46) with white `--color-on-green`. Keep the brighter `--color-brand-green` for decoration and use `--color-green-text` for green text on light surfaces. Descendant labels must inherit the surface foreground. The embedded News article specification cards use the same `data-label` for both initial markup and the variable columns from the live catalog.
- Bordered card slides inside `.carousel-window` need 1 px bottom padding on the clipping window so their bottom border remains visible. The shared selector covers `.card`, `.media-card`, `.release-product-card`, and `.certification-card`; governance principle cards intentionally remain left-border-only.
- Shared spacing uses a 4 px base scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, and 80 px. Section spacing is responsive from 48-72 px, compact sections from 36-48 px, standard form controls are 52 px high, and interactive targets are at least 44 px.
- Specification Search maps its embedded styles to the same monochrome Poppins/Inter type roles, spacing scale, and 52 px controls. Category and facet `.form-check` rows and labels intentionally omit the 44 px minimum height and retain an 8 px inline gap; result-table inquiry checkboxes are 20 × 20 px, and wide tables remain horizontally scrollable inside their container.
- Specification Search `.content-column` intentionally has no padding at any viewport width; its inner sections own the visible spacing so content is not inset twice.
- Specification Search keeps selected chips in a wrapping list with a 7.5rem vertical scroll cap. Compact chips retain a 24px remove control. Update the separate Spec Search stylesheet cache key when changing this scope.
- Specification Search facet inputs are 40 px high and use one real `.facet-search-action` button that shows a magnifier when empty, switches to a clear cross when text is entered, and restores every hidden option when cleared.
- Specification Search result-table `.series-image` cells use the live `seriesImage` URL and keep the existing borderless 80 × 80 `<img>` with `object-fit:contain`. Missing or failed images use the inline fallback.
- Specification Search Product cells display `items.name` and link to the owning series using the catalog route registry and `seriesId`; the frontend-only `seriesUrl` is excluded from specification columns. Product sorting and search use the item name while series-name text search remains supported.
- Specification Search pagination keeps the first, last, and nearby pages with ellipses for skipped ranges; controls never shrink or wrap their text, and the group wraps inside the footer on narrow screens.
- The generic `ProductPages` series hydrator preserves the supplied A4K page and article layouts while supplying live table rows, search, selection, loss analysis where supported, and Inquiry.
- All live series tables request 10 parts per page by default and keep server-side pagination for searches and page-size changes (10, 25, 50, or 100). The footer shows the visible range and page count, keeps page controls disabled during loading and at boundaries, and retains selections across pages for Inquiry and loss analysis.
- Communication and automotive route sections use an 18 px desktop overlap below the hero; the existing 24 px mobile overlap remains at 760 px and below.
- The Sustainability pillars section is a deliberate exception to the shared compact card typography: at desktop it uses a 1210 px three-column grid, responsive 30 px card titles, 28 px leads, 14-16 px body copy, and 13-16 px tags. Its centered 910:526 carousel overlaps the cards by 51 px; at 561–1024 px Social and Environmental sit in two columns above full-width Governance and a non-overlapping carousel; at 560 px and below the cards stack.
- Typography/spacing QA covers all 20 routes at 1440x1000, 1024x900, and 390x844. Dynamic checks include mobile navigation, carousels, Support category/form controls, and Specification Search category, facet, result-selection, and inquiry states.
- Browser and worker JavaScript lives under `src/app/`, the 20 original route fragments and shared layouts live under `src/pages/`, and SCSS entry/partials live under `src/styles.scss` and `src/styles/`. The build imports fixed HTML as text; generic product content is hydrated from the live API.
- All 23 `src/pages/**/*.html` source files use pinned Prettier 3.9.6 with CSS-aware whitespace, preserved prose wrapping, a 100-column print width, and LF endings. Use `npm run format:html`; `npm run validate` begins with `npm run check:html` so compressed or inconsistently formatted HTML cannot return unnoticed. JavaScript template literals that generate dynamic HTML remain outside this source-formatting boundary.
- `src/app/site/pages.js` fills only finite `<!--APP_SLOT:...-->` regions for dynamic news, location, support, and inquiry content; fixed route markup remains owned by the HTML fragments, and artifact validation enforces these placement and responsibility boundaries.
- Stateful browser and worker runtime modules use class-based Vanilla ES2020 boundaries: `SiteApplication` owns routing, rendering, and query-driven Inquiry loading; `SiteInteractions` exposes feature-specific setup methods plus per-render cleanup; `SiteEnhancements` owns its observer, cleanup callbacks, and every `prepare*` lifecycle as explicit instance methods; and `PageRegistry`, `SeoRegistry`, and `SiteWorker` own their registries and request lifecycle. Stateful runtime data must not live in module-scope `let` declarations.
- Specification Search composes class-based singleton collaborators for the application, state, DOM cache, query synchronization, data providers/service, rendering, requests, and events. Stateless query parsing/building, data copying, column derivation, and API contract validation intentionally remain pure functions; the artifact validator enforces these class boundaries and rejects `var` and jQuery usage.
- Main-site SCSS uses the overridable `$scope_prefix: "#app" !default` in `src/styles/base/_scope.scss`; scoped partials emit through `:where(#app)` so the boundary adds no selector specificity. Only document-level `:root`, `html`, `body`, `@font-face`, and the pre-`#app` `.skip-link` remain global.
- Main-site SCSS ownership is `layout/`, `components/`, and `pages/`, with the late `src/styles/_overrides.scss` retained as a scoped compatibility layer. Partials use BEM-style `&` nesting and keep responsive `@media` rules inside the selector they modify; `src/styles.scss` composes them with `@use`, not deprecated `@import`.
- Specification Search remains a separate CSS bundle under its overridable `$scope_prefix: "#superworld_electronics_tools_spec_search_specification_search" !default`; its integration `:root`, `html`, and `body` selectors intentionally remain descendants of that wrapper so embedded geometry does not change.
- SiteApplication is the sole SPA route owner: it destroys stateful interaction/enhancement controllers and aborts the Inquiry request before replacing `#app`; stateful widgets retain their own initialize/destroy ownership.
- Specification Search composes its stateful collaborators in `SpecificationSearchApplication`; `initialize()` first tears down the previous mount, non-Spec routes therefore act as an idempotent unload, and the private application instance is exposed only through the frozen `window.SpecSearchApp` facade (`initialize`, `getConfig`, `getState`).
- SiteApplication calls `window.SpecSearchApp.initialize()` after every route render, including non-Spec routes, so the facade also releases Spec Search listeners, cached DOM, renderer listeners, and active requests on unload.
- `scripts/validate-artifact.mjs` runs `src/app/features/spec-search/lifecycle-check.mjs`; that behavioral check covers repeated initialize/destroy listener counts, stale DOM invalidation, request abort, and the frozen facade keys. Generated artifacts remain build-only; never edit `worker/index.js`, `dist/**`, or `.generated/**` by hand.
- The esbuild `--minify` flag minifies the JavaScript wrapper but preserves HTML imported through `--loader:.html=text`; keep that flag enabled while maintaining readable, non-minified HTML in `src/pages/`.
- Current production cache query versions are `/styles.css?v=157`, `/spec-search.css?v=113`, `/app.js?v=157`, and `/spec-search.js?v=105`. Development builds compile the document to `v=dev-157` for both mode-dependent assets.

## Local restoration

- On 2026-08-03, the latest Sites-linked source was restored locally, then moved to `C:\laragon\www\lo-wireframe` as the canonical local checkout.
- Use npm with the committed `package-lock.json`: `npm ci`, `npm run build`, `npm run validate`, and `npm run dev`.
- The verified local preview is `http://localhost:4173`; the build and artifact validation pass for all 20 registered routes.
- Source access uses a short-lived credential obtained from the Sites connector. The remote URL contains no credential, and no Git authorization header is persisted.
- Hosted configuration at restoration time has no production environment variables and no D1 or R2 binding.
- npm 11 may warn that `@parcel/watcher` and `esbuild` install scripts are pending approval; the current install, build, validation, and preview still succeed without changing that policy.
- GitHub mirror: `https://github.com/sinjie2008/superworld-web-design.git`; keep the Sites repository as `origin` and use a separate `github` remote for mirror pushes.

## Penpot tablet and mobile implementation (2026-10-15)

- Responsive references are the 27 boards in each of `04 Tablet Design` (768px) and `05 Mobile Design` (390px), mapped to the existing routes and query states. Keep each layout in its owning HTML section/renderer and SCSS partial; never create parallel mobile pages or duplicate interactive controls.
- `prepareSectionIds()` rewrites section IDs during mount. Responsive selectors must use stable owning section classes or the final generated IDs; source shorthand IDs such as `#what-drives-us` will not match the live DOM.
- Specification Search keeps its single semantic results table and shared state. At <=1024px the same tbody rows become two-column cards, and <=560px one column. Column header sorting remains available in a local scroll strip; numeric/category labels, header associations and explicit table roles keep the rearranged view accessible. Sorting/page-size/pagination retain selection; API category/facet reloads retain their existing reset behavior. Missing API PDF URLs stay unavailable.
- Inquiry uses the same cart renderer and controls at all widths. Tablet separates identity, specifications and quantity; mobile stacks the same fields. Inquiry and Contact forms intentionally navigate to `/thank-you` only; do not add form submission APIs.
- Shared section navigation uses one `.anchor-nav-track` and two scroll controls. The controls and their listeners belong to `GeneralPageController` and are cleaned up on route unload. Header menu listeners also share an AbortController, with Escape/focus restoration and breakpoint cleanup.
- Brand artwork is a read-only 3x PNG export of the Penpot vector logo, stored at `src/assets/brand-responsive.png` and served by the frontend worker. Header/footer use it at all widths; other responsive hero pictures keep their owning layouts. The original `/assets/logo.webp` is baked grayscale, not a color asset.
- Cache version changes must be synchronized in `src/pages/layouts/document.html`, `scripts/build.mjs`, `scripts/validate-artifact.mjs`, and `scripts/check-catalog-diagnostics.mjs`; those scripts assert literal versions.
- Chrome window resize clamps narrow windows at 500px. Use device viewport emulation and verify both innerWidth and document.clientWidth for 390/320px checks. A mobile min-height plus aspect-ratio can expand the layout viewport; fixed-width-contained system images avoid this.
- Preview imports the built worker once. After a build, restart only the known preview process with `node scripts/dev.mjs` to retain the production artifact; `npm run dev` rebuilds with diagnostics enabled.

- Runtime product hydration updates only `.anchor-nav-track`; replacing the entire navigation would discard scroll controls and listeners. Carousel offsets measure the rendered slide width and actual gap, then clamp to remaining track content, so responsive preview cards never scroll into blank space.
- Responsive preview cards use `min(300px, 100%)` so the same 300px design card fits 320px viewports. Full-width news event regions expand relative to their container instead of `100vw`, which includes a desktop scrollbar and caused 8px overflow at 1024px.
- Final responsive verification covered all 20 registered routes at 1440, 1024, 820, 768, 560, 430, 390 and 320px, plus the nine Penpot News/Contact query states at 768/390px. Production build, HTML/artifact/lifecycle validation and live API flows passed; external evidence is in the task's `responsive-qa/implementation-report.md`, not a permanent repository test suite.

## Slide-request fixes (2026-10-16)

- Home navigation overlays the hero transparently at the top and becomes white on hover, focus, open menus or scroll. Header height is measured into `--site-header-height`; section navigation sticks immediately below it, tracks the reached section and preserves query parameters when changing hashes.
- Home hero art uses separate text-free desktop, tablet, and mobile images. The heading and underline are HTML overlays in the first slide. The header stays transparent at the top and changes to paper on hover, focus, open menus, or scroll. Home viewing actions use View More; regional entries use three tablet columns and two mobile columns without dropping any region.
- Carousel offsets use rendered card width and gap and stop at remaining content. Manual controls clamp and expose disabled boundaries; autoplay may loop. Runtime track replacements reset the owning widget, while dots retain their DOM nodes and keyboard focus. Company product controls share the same chevrons and boundary behavior.
- Product release preview cards are 324 × 400 px on tablet/mobile; Support location cards are 320 × 432 px. Keep their existing owning tracks and single control sets. The prior generic 300 px preview rule is not a universal card size.
- Locations category buttons retain intrinsic desktop widths; tablet/mobile use an overflow rail with real Prev/Next controls. Highlighting regions uses an outline rather than layout-changing padding or borders. Filters/search and category query parameters remain owned by LocationsController.
- News cards use a 300:220 ratio and cover their frame. Event Calendar has its own 310:168 responsive image reference; do not apply the generic News card ratio there. Product News retains the 248 × 134 tablet image and right-hand details stack.
- Inquiry reads dimensions and specifications from ordered public part fields. SPQ comes from published packing metadata, and cart quantity uses the original independent cart state. Validated part images and PDFs take priority over associated Series media. An unavailable part keeps its ID in the cart, and asynchronous cart updates preserve form input.
- Slide-request QA and screenshots are external under the task's `slide-bugfix-2026-10-16/` evidence folder. No permanent project tests were added.

## Slide follow-up 15 and 26–33 (2026-10-16)

- Footer bottom information follows the latest slide reference: Terms/Privacy left and Copyright right at 561–1024px; two centered rows with an 8px gap at <=560px. Keep both lines present in the shared footer.
- Company Overview keeps its existing picture with a 350×420 mobile source; avoid cropping wide placeholder dimensions into tall mobile frames. The current Home hero sizing is recorded under Home hero and footer icon visibility.
- Shared section navigation reveals the active link by scrolling only its horizontal track when the reached section changes. Manual rail movement remains available until the active section changes again; keyboard focus also reveals its link. Do not use link scrollIntoView(), which moves the page vertically.
- Compact shared anchor rails use centered snap points with a 12 px preview of each adjacent label. Arrow buttons move between the measured centers. Market application pages use the same rail for compact section navigation.
- Mobile Company Milestones use 230px items (bounded by the available width) to show neighboring circles. Center the track from actual item geometry. Loop resets must synchronously flush the no-transition position and active clone before restoring transitions, including child circle transitions; otherwise the browser animates across five items. Mobile details remain in normal flow, with controls 24px below them. Wider circle centering must account for the circle exceeding its item's content box.
- Mobile Product News follows the native 342×480 Penpot card: 16px inner offset, 310×168 picture, left-aligned category/copy, title-side 44px link, SKU/dimensions and a full-width date strip. Keep the same renderer and state; desktop/tablet retain their existing layout and 248×134 image source.
- Environmental carousel uses a 342×292 mobile frame/source and a 704×360 tablet source; reset the shared .ph.map minimum height in this owning component. Misconduct hotline/email are separate grid rows with a 16px gap.
- Quality, Locations and Specification Search icons remain inside their existing search controls. Specification Search needs an input/icon wrapper because its mobile label becomes a grid; a naked sibling SVG becomes an unwanted extra row. News input/button heights are both 52px.
- This round used styles149, app151, spec-search CSS112 and spec-search JS105. Increment versions after source repairs before browser QA; immutable asset caching otherwise mixes old JS/CSS with freshly rendered HTML.
- Follow-up evidence is external under `slide-followup-15-26-33/`. The original uncommitted development worker was backed up there before production regeneration; never hand-edit the generated worker. Backend and Penpot remain unchanged.

## Slide follow-up 15 and 34–37 (2026-10-17)

- Home Quality and Latest News use 300px cards and 16px gaps through 1024px. Bound the card by `calc(100% - 48px)` so narrow screens retain a visible neighboring card; the existing carousel widget still owns movement, boundaries and autoplay.
- Products Latest Release uses `min(324px, calc(100% - 48px))` for slide widths through 1024 px. The 16 px gap leaves at least 32 px of the next card visible on narrow phones.
- Shared section navigation centers the active or focused link within its horizontal track. Symmetric responsive track padding lets the first and last links center too. Manual rail movement remains available until the active section changes; preserve query parameters and avoid vertical `scrollIntoView()`.
- Search magnifiers share 24×24 SVG geometry with a 2px round stroke. Applications, News and Spec facets consume the non-emitting `components/_search-icon.scss` mixins; Quality, Locations and Spec results use matching inline SVGs. The clear cross uses the same dimensions and stroke, with the original controls and accessible labels.
- At <=560px, direct CTA button groups stack and each direct button fills the available width. The independent `.series-detail-selection-cta > div:last-child` follows the same full-width rule while keeping its selected-parts Inquiry action and unavailable-download behavior.
- Specification Search centers its page-size control at <=560px while keeping the same select and table state.
- At <=560px, Specification Search puts the pale background on each Product Categories card. The categories and Products section containers use the white page surface.
- At <=560px, the Applications overview places Prev and Next at opposite ends below Core Solutions. The Design Need illustrations in application accordions fill the content column with their original proportions.
- Current assets are styles157, app157, spec-search CSS113 and spec-search JS105. Keep the document, build and validation version assertions synchronized.

## Slide follow-up 23–28 and 44–45 (2026-10-17)

- Responsive Prev/Next controls use native 8×12px chevrons with a 2px round stroke and at least 80×48px targets. Tablet labels use Inter 14/20 regular; mobile labels use Poppins 13/18 regular. Preserve desktop control styling.
- Related News on `/news/radial-leaded-inductor` uses 300px cards, 16px gaps and a 48px narrow-screen reserve for the next-card preview. Its existing carousel owns autoplay, touch handling and clamped boundaries.
- Product family placeholders request 80×80 images through a responsive `<picture>` source; Event Calendar uses 310×168 through 1024px; Inquiry uses 72×72 through 560px. Preserve real product images, desktop sources and desktop `contain` behavior; responsive frames use `cover`.
- Product-series search has a shared 24px magnifier at the right of its existing input. The detail navigation centers using actual element bounds, with symmetric rail padding, and releases its resize/focus/scroll listeners on route changes.
- News category navigation derives its single active link and `aria-current="page"` from the shared News query model. Legacy brochures → Resources; business/csr/announcements → Company; product/eol → Product; events/calendar → Events remain compatible. Recenter on mount, resize and keyboard focus.
- Chrome DevTools window resizing does not replace an existing device viewport override. Use explicit `emulate.viewport` and assert `innerWidth` before claiming a tested width. Wait for the product `data-catalog-series-id` before testing hydrated controls.

## News navigation and filtering (2026-10-17)

- News currently uses the frontend's finite article data, not a News CMS endpoint. Read-only inspection of the configured backend database found catalog/product/Typst tables and product parent-category relationships only. Do not create a second database taxonomy or modify product categories to implement News filters.
- `src/app/news-catalog.js` is the single source for News parent groups, existing leaf categories, original article records, URL normalization, combined filtering, newest-first ordering and real pagination. Latest News is the aggregate view; the existing leaf named Latest Product News stays under Product News. Do not introduce Product Updates without source content.
- Per explicit user confirmation, Molded Power Inductor is one Product Releases record. End-of-Life Notices remains an empty available category; do not fabricate an EOL announcement or duplicate articles to fill cards/pages. The nine unique list records retain their original titles, dates, destinations and product metadata.
- News URLs retain `category` for the main group (latest/product/events/business/brochures), with `subcategory`, `year`, `q` and `page` for filters. Legacy category=csr/announcements/eol infers the appropriate parent and leaf. Normalize invalid or cross-parent filters gracefully and preserve unrelated/repeated query parameters.
- Header News links labelled Business Updates, New Product Releases and Product Enhancements explicitly target their leaf via `subcategory`; Product Enhancements retains the existing Latest Product News content. Main five-tab and footer links remain group views. Preserve the original menu labels and styling.
- Switching a News main tab clears the leaf and resets page 1 while retaining year/search; changing any filter also resets page 1. Apply all filters before sorting/slicing eight articles per page. Browser history restores all controls from the URL.
- News results reuse the owning `pages.js` renderer and existing grid/product-list HTML. The controller updates results and options in place, preserving the header, hero, main DOM, input focus and the existing five tabs. Its listeners and scheduled frame are released with its AbortController on route changes. Event Calendar retains its independent filtering.
- After user paging, focus the first article link and reveal the results below the measured sticky header/navigation. Main-tab changes reveal the existing filter controls. Short result pages would otherwise leave the reader at the footer after the document height shrinks.
- Keep the News layout and responsive styles unchanged. Its pagination only needs the existing black/white active colors and an explicit scoped `[hidden]` rule: the author `.pagination { display:flex }` otherwise overrides the browser's hidden default and exposes page 1 for an empty result set.

## Category images via single Catalog CSV (2026-11-10)

- Source `src/app/product-pages.js` now reads category `content` from public `/api/categories/{path}` on product group/family routes. `category_introduction` drives the category hero paragraph; `category_hero_image_media_id` drives the 560x320 hero; family `category_banner_description` and `category_banner_image_media_id` drive the 1320x420 section in `/products/general`.
- Category and Series media use registered public aliases through the same-origin `/api/media/public.php?path=__library__/...` endpoint. Category image bindings preserve their existing fallback. Series detail omits unavailable media. Responsive `<picture>` sources/srcset are removed when switching to a real category image so mobile sees it too.
- The Catalog backend accepts category-only rows with `record_type=category`, `import_mode=upsert`, `category_path`; `product_name` is blank for those rows. The 105-header CSV has two category rows plus one C0 product row. The backend `category_content` table is additive; category metadata is exposed through the public category API.
- Existing untracked `src/app/catalog-category-content.js`, `catalog-media.js`, `catalog-series-content.js` were observed in this working tree and were not modified by this task.
- Dev preview built using `npm run build:dev` and `npm run validate` (20 routes passing), restarted to load the new worker with app/style `dev-158`; the prior 3 MB generated worker was backed up to Downloads before rebuilding.
- No real uploaded media UUIDs were available for UI image verification. The content/API/import/export logic passed disposable DB tests; actual media selection needs a ready Media Library image and CSV UUID.

## Product index Category icons (2026-11-17)

- Root and group Category icons use the same Public Product API media field, category_icon_image_media_id. Derive paths from the live catalog tree and resolve media with catalogMediaUrl(). Keep Category media ownership in FECS.
- Root hydration uses a four-request Category queue, a 15-second cache capped at 64 successful responses, and route-signal checks. A loaded image fills the original 20px slot. Missing or failed image loads keep the same footprint, and adjacent link text provides the accessible name.
- Group icons with bound API images use contain and decorative empty alt text. Category family anchors and Series media continue through the existing renderers.
- The site CSS and JavaScript asset versions are 161 in production and dev-161 in development. Synchronize document and build assertions on future bumps. Use an isolated build when a checkout already contains generated-worker edits.

## Specification Search media and SPQ (2026-11-17)

- Resolve Series images and PDF links with the same Specification Search media helper. The preview routes relative public catalog media to FECS, and registered aliases continue through `/api/media/public.php`. Absolute HTTP(S) URLs retain their origin.
- The live products response exposes a nonempty Series `series_spq_per_reel` as string `spq`. Leave missing values empty in the existing SPQ column and preserve the legacy `acf.spq` lookup. Spec Search JavaScript is version 106.

## FECS Family banners (2026-11-19)

- The seven General and Automotive Family banners hydrate through FECS `category_banner_image_media_id` and `category_banner_image_alt`. Add or replace them through a Category CSV upsert and a ready Media Library UUID. Product photos remain attached to their owning Series.
- The shared Family banner cover frame is 420, 180, and 112 px high at the verified 1440, 768, and 390 px viewports. Position important product pixels well inside a 1320 × 420 banner and validate the actual center crop at all three widths.

- For a Family banner revision, keep old media bytes available for rollback and update the banner UUIDs through a targeted Category upsert. Scale actual product silhouettes when composing art. For responsive crop QA, center the banner in the target viewport before capture and compare its pixels with the expected centered cover image.

- 2026-11-25 recovery: canonical frontend is `C:\laragon\www\superworld-web-design`. The older lo-wireframe checkout is a historical migration source only. Recovery branch: `recovery/2026-11-25`.

## FECS Series Summary (2026-11-25)

- Product families load FECS Category Summaries, bind Series by canonical path and ID, and render engineering display strings and public media provided by FECS. The Tree still provides navigation and Category responses supply descriptions and banners. Series overview values use Single Series Summary. Keep per-part filtering, selection and loss comparison on the detail APIs.
- Family headings on `/products/general` and `/products/automotive` link to their matching family route. `renderGroup()` uses the FECS family route registry so automotive links follow the canonical paths too.
- Apply family table labels after replacing cloned rows. The mobile card styles read each cell's `data-label`. Verify those attributes and the rendered labels at the 1024px breakpoint when changing columns.
- Clear loading diagnostics before cloning family rows. Run dimension and media diagnostics after the matching Category Summary is bound, and report later image or PDF request failures on their own cells.

- Application diagrams for Consumer, Healthcare, Industrial and Smart Home use original WebPs from the market asset folders. Canonical normalized anchors and asset hashes live in `src/data/applications/illustrations.json`. The image loads at its intrinsic ratio and its content box sets the SVG leader and button coordinate system.

## Home hero and footer icon visibility (2026-11-26)

- The home hero first slide uses three generated text-free backgrounds: desktop 2034 × 773, tablet 1681 × 936, and mobile 1229 × 1280. Desktop keeps its 2034:773 frame with `contain`; tablet and mobile keep the original 530 px frame height with `cover`. The headline and gradient underline remain HTML. Start on the product banner and use the shared 4.5-second autoplay loop.
- Align `.home-hero-copy` to the shared `--container-width` gutters. Position the copy below the closed navigation so its heading and underline stay inside the hero, including when the compact menu opens. The underline starts blue and switches to green at 66%.
- Footer social sprite circles are supplemented by a 3 px white border on each icon target for clear contrast against the blue footer.

## Specification Search catalogue pagination (2026-11-27)

- With no `root` in the URL, both root radios start unchecked and FECS searches all eligible roots. The General category cards remain the initial picker. An explicit root or category narrows the products request.
- Products requests opt into FECS pagination. `total` is the full match count, `items` contains the requested page, and `column_keys` keeps specification columns stable across pages. Keep search and sort in the same request so they run across the whole scope.
- Keep Inquiry selection by product ID and SKU across result pages. Restore URL selections with the products API's `inquiry_ids` and preserve the repeated ID/SKU order when opening the cart.
- Specification Search restores `q` before loading the catalogue scope and synchronizes it through the existing search input. A new term starts on page 1, an empty term removes `q`, and category selection retains the search term.

## Products hero media

The ten Products landing, group and family routes use catalog-managed Hero backgrounds. The landing reads its copy and media from `/api/catalog/landing`. Categories use their own `/api/categories/{path}` response. Bind each Hero as soon as its own response arrives so icon and child-category requests do not delay the artwork. The 1320 × 396 artwork reserves space for left-aligned copy.

At 560 px and below, all ten product routes support FECS artwork via `data.media.products_landing_hero_mobile_image_media_id` or `data.media.category_hero_mobile_image_media_id`. The seven dedicated 780 × 460 panels need components in the safe area because the image region trims the top and bottom margins to fit the existing Hero height. `/products` and `/products/general` use the existing general wide and mobile WebPs through FECS; `/products/automotive` uses the existing automotive wide and mobile WebPs. These original mobile assets retain bottom alignment. Missing or failed mobile artwork uses the registered desktop Hero, followed by the existing static fallback. From 561 to 1024 px, the Automotive overview uses its registered mobile artwork when available, falling back to the same static artwork. Series headings and 1320 × 420 product-family banners retain their own renderers.

## Thank You confirmation layout (2026-12-09)

- At 560 px and below, only the decorative Thank You background extends edge to edge and meets the footer without a gap. Keep copy and buttons on the shared breadcrumb gutters. Tablet stays unchanged. Desktop enlarges the original artwork within the right column while keeping the copy on the same gutters.
