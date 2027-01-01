import createMiddleware from "next-intl/middleware";
import { NextRequest } from "next/server";
import { routing, type Locale } from "./i18n/routing";

const handleI18nRouting = createMiddleware(routing);

/** Arab League members (ISO 3166-1 alpha-2): visitors from here get Arabic, everyone else English. */
const ARABIC_COUNTRIES = new Set([
  "EG", "SA", "AE", "KW", "QA", "BH", "OM", "JO", "LB", "SY", "IQ",
  "PS", "YE", "LY", "TN", "DZ", "MA", "SD", "MR", "SO", "DJ", "KM",
]);

/** Country headers set by common hosts/CDNs (request.geo was removed in Next 15). */
const COUNTRY_HEADERS = [
  "x-vercel-ip-country", // Vercel
  "x-country", // Netlify
  "cf-ipcountry", // Cloudflare
  "cloudfront-viewer-country", // AWS CloudFront
  "x-appengine-country", // Google App Engine / Cloud Run
];

function countryOf(request: NextRequest): string | undefined {
  for (const name of COUNTRY_HEADERS) {
    const value = request.headers.get(name)?.toUpperCase();
    // "XX" = unknown, "T1" = Tor — ignore those and fall back to the browser language.
    if (value && /^[A-Z]{2}$/.test(value) && value !== "XX") return value;
  }
}

/**
 * Locale resolution (next-intl): URL prefix → NEXT_LOCALE cookie (the visitor's own choice) → Accept-Language → "ar".
 * We swap the Accept-Language step for the visitor's country when the host tells us one, so e.g. Egypt → /ar and
 * the USA → /en on first visit, while an explicit /en or /ar link and a previously chosen language still win.
 */
export default function proxy(request: NextRequest) {
  const country = countryOf(request);
  if (!country) return handleI18nRouting(request);

  const geoLocale: Locale = ARABIC_COUNTRIES.has(country) ? "ar" : "en";
  const headers = new Headers(request.headers);
  headers.set("accept-language", geoLocale);
  return handleI18nRouting(new NextRequest(request, { headers }));
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
