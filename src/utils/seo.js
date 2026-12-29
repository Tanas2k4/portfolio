const SITE_URL = "https://tanas2k4.dev";
const DEFAULT_TITLE = "Trần Trọng Tấn | Software Engineer & Backend Developer";
const DEFAULT_DESCRIPTION =
  "Portfolio of Trần Trọng Tấn (tanas2k4) — Final-year Software Engineering student at HUTECH University, creator of Kairo and co-creator of Rookwork, specializing in backend development with .NET and Spring Boot.";

function upsertMeta(selector, attributes) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    document.head.appendChild(el);
  }
  Object.entries(attributes).forEach(([key, value]) => {
    el.setAttribute(key, value);
  });
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/**
 * Updates document title, <html lang>, meta description, canonical, Open Graph & Twitter tags.
 */
export function updateSEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  lang = "en",
  type = "website",
} = {}) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;

  document.title = title;
  document.documentElement.lang = lang === "vi" ? "vi" : "en";

  upsertMeta('meta[name="description"]', { name: "description", content: description });
  upsertLink("canonical", canonicalUrl);

  upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
  upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
  upsertMeta('meta[property="og:description"]', {
    property: "og:description",
    content: description,
  });
  upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });

  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
  upsertMeta('meta[name="twitter:description"]', {
    name: "twitter:description",
    content: description,
  });
}
