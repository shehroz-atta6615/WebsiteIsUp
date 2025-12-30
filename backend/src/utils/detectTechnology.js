


export function detectTechnology({ url = "", html = "", headers = {} }) {
  // normalize headers to lowercase keys
  const h = {};
  for (const [k, v] of Object.entries(headers || {})) {
    h[String(k).toLowerCase()] = String(v);
  }

  const urlL = String(url || "").toLowerCase();
  const htmlL = String(html || "").toLowerCase();
  const headersDump = Object.entries(h)
    .map(([k, v]) => `${k}:${v}`)
    .join("\n")
    .toLowerCase();

  // IMPORTANT: Do NOT rely on plain text "shopify" in body.
  const hay = `${urlL}\n${headersDump}\n${htmlL}`;

  const hits = [];

  const add = (name, score) => hits.push({ name, score });

  const hasHeader = (key) => Object.prototype.hasOwnProperty.call(h, key);
  const headerStartsWith = (prefix) =>
    Object.keys(h).some((k) => k.startsWith(prefix));
  const headerValIncludes = (key, needle) =>
    String(h[key] || "").toLowerCase().includes(String(needle).toLowerCase());

  // -----------------------
  // CMS / Site builders
  // -----------------------

  // Webflow (DEV SINC)
  if (hay.includes("website-files.com")) add("Webflow", 10);
  if (hay.includes("webflow.js")) add("Webflow", 9);
  if (hay.includes("data-wf-site") || hay.includes("data-wf-page")) add("Webflow", 8);
  if (hay.includes("w-webflow-badge") || hay.includes("w-nav") || hay.includes("w-inline-block"))
    add("Webflow", 6);
  if (hay.includes('name="generator"') && hay.includes("webflow")) add("Webflow", 7);

  // WordPress
  if (hay.includes("wp-content") || hay.includes("wp-includes")) add("WordPress", 10);
  if (hay.includes("/wp-json/")) add("WordPress", 7);
  if (hay.includes('name="generator"') && hay.includes("wordpress")) add("WordPress", 8);

  // Wix
  if (hay.includes("wixsite.com") || hay.includes("wixstatic.com")) add("Wix", 10);

  // Squarespace
  if (hay.includes("squarespace.com") || hay.includes("static.squarespace.com")) add("Squarespace", 10);

  // Framer
  if (hay.includes("framerusercontent.com") || hay.includes("framer.com/m/")) add("Framer", 10);

  // Shopify (STRICT signals only)
  const shopifyStrong =
    hay.includes("cdn.shopify.com") ||
    hay.includes("myshopify.com") ||
    hay.includes("shopifycloud.com") ||
    /<meta[^>]+name=["']shopify-/.test(hay) ||
    /window\.shopify|shopify\.theme|shopify\.routes/.test(hay) ||
    headerStartsWith("x-shopify-") ||
    headerValIncludes("server", "shopify") ||
    headerValIncludes("via", "shopify");

  if (shopifyStrong) add("Shopify", 12);

  // Magento
  if (hay.includes("mage/cookies") || hay.includes("magento")) add("Magento", 9);

  // BigCommerce
  if (hay.includes("cdn.bc0a.com") || hay.includes("bigcommerce")) add("BigCommerce", 9);

  // -----------------------
  // Frameworks
  // -----------------------

  // Next.js
  if (hay.includes("__next_data__") || hay.includes("/_next/")) add("Next.js", 9);
  if (hay.includes("next-head-count")) add("Next.js", 6);

  // Nuxt
  if (hay.includes("__nuxt") || hay.includes("/_nuxt/")) add("Nuxt", 8);

  // Gatsby
  if (hay.includes("gatsby") && (hay.includes("webpackchunk") || hay.includes("__gatsby"))) add("Gatsby", 7);

  // React (generic)
  if (hay.includes("data-reactroot") || hay.includes("react-dom") || hay.includes("__react_devtools_global_hook__"))
    add("React", 6);

  // Vue
  if (hay.includes("data-v-") || hay.includes("__vue__")) add("Vue", 6);

  // SvelteKit
  if (hay.includes("sveltekit") || hay.includes("/_app/immutable/")) add("SvelteKit", 8);

  // -----------------------
  // Backend hints
  // -----------------------
  if (headerValIncludes("x-powered-by", "php") || hay.includes(".php")) add("PHP", 4);
  if (hay.includes("laravel_session") || headerValIncludes("x-powered-by", "laravel")) add("Laravel", 7);
  if (hasHeader("x-aspnet-version") || hay.includes("asp.net")) add("ASP.NET", 7);

  // -----------------------
  // Decide primary by score
  // -----------------------
  const bestByName = new Map();
  for (const hit of hits) {
    const prev = bestByName.get(hit.name);
    if (!prev || hit.score > prev.score) bestByName.set(hit.name, hit);
  }

  const unique = Array.from(bestByName.values())
    .sort((a, b) => b.score - a.score)
    .map((x) => x.name);

  const primary = unique[0] || "Unknown";
  return { primary, detected: unique };
}

