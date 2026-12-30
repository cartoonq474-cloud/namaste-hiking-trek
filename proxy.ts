import { next } from '@vercel/functions';

const API_ORIGIN = (process.env.NHT_API_ORIGIN || 'https://api.namastehikingtrek.com').replace(/\/+$/, '');

const STATIC_PREFIX_RE = /^\/(?:css|js|images|video|data|partials|Trek(?:\s|%20)Images|team(?:\s|%20)images)\//i;
const STATIC_EXT_RE = /\.(?:css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp4|webm|pdf|json|xml|txt|webmanifest)$/i;

/**
 * Handcrafted static HTML routes committed in this repository.
 * Requests to these paths pass straight through to Vercel's static CDN so the
 * deployed frontend matches the local static site 100%.
 * Brand-new pages published from the Admin CMS (not in this set) fall through
 * to /live-html automatically. Append ?live=1 to preview CMS SSR on any route.
 */
const STATIC_ROUTES = new Set<string>([
  "/",
  "/about",
  "/about-us",
  "/annapurna-region-treks",
  "/blog/everest-base-camp-vs-annapurna-circuit",
  "/blogs",
  "/careers",
  "/contact",
  "/csr",
  "/custom-plan",
  "/dolpo-region-treks",
  "/equipment-checklist",
  "/everest-region-treks",
  "/ganesh-himal-region-treks",
  "/kanchenjunga-region-treks",
  "/langtang-region-treks",
  "/legal-documents",
  "/makalu-region-treks",
  "/manaslu-region-treks",
  "/mustang-region-treks",
  "/nepal-tour-packages",
  "/nepal-travel-guide",
  "/nepal-trekking-packages",
  "/nepal-visa",
  "/peak-climbing-nepal",
  "/privacy-policy",
  "/recommended-medical-kit",
  "/regions",
  "/restricted-area-treks-nepal",
  "/reviews",
  "/rolwaling-region-treks",
  "/team",
  "/team images/ang-tshering-sherpa",
  "/team images/bhagawan-kumal",
  "/team images/bir-gurung",
  "/team images/david-gurung",
  "/team images/dawa-tenzing-sherpa",
  "/team images/ganga-gurung",
  "/team images/hemlal-gurung",
  "/team images/jiban-gurung",
  "/team images/kamal-gurung",
  "/team images/kapil-jung-kunwar",
  "/team images/lakpa-nuru-sherpa",
  "/team images/lal-gurung",
  "/team images/mingma-sherpa",
  "/team images/nishan-gurung",
  "/team images/pasang-nuru-sherpa",
  "/team images/pemba-sherpa",
  "/team images/ram-gurung",
  "/team images/suman-gurung",
  "/team images/surya-bahadur-kumal",
  "/team/ang-tshering-sherpa",
  "/team/bhagawan-kumal",
  "/team/bir-gurung",
  "/team/david-gurung",
  "/team/dawa-tenzing-sherpa",
  "/team/ganga-gurung",
  "/team/hemlal-gurung",
  "/team/jiban-gurung",
  "/team/kamal-gurung",
  "/team/kapil-jung-kunwar",
  "/team/lakpa-nuru-sherpa",
  "/team/lal-gurung",
  "/team/mingma-sherpa",
  "/team/nishan-gurung",
  "/team/pasang-nuru-sherpa",
  "/team/pemba-sherpa",
  "/team/ram-gurung",
  "/team/suman-gurung",
  "/team/surya-bahadur-kumal",
  "/terms-and-conditions",
  "/tour/chitwan-national-park-safari",
  "/tour/kathmandu-cultural-heritage-tour",
  "/tour/kathmandu-pokhara-chitwan-tour",
  "/tour/lumbini-birthplace-of-buddha-tour",
  "/tour/nagarkot-sunrise-bhaktapur-tour",
  "/tour/nepal-luxury-helicopter-tour",
  "/tour/pokhara-valley-nature-tour",
  "/tours",
  "/tours-nepal",
  "/travel-info",
  "/travel-insurance",
  "/trek",
  "/trek/annapurna-base-camp-luxury-trek",
  "/trek/annapurna-base-camp-trek",
  "/trek/annapurna-circuit-trek",
  "/trek/annapurna-circuit-trek-with-tilicho-lake",
  "/trek/annapurna-sanctuary-trek",
  "/trek/dhaulagiri-circuit-trek",
  "/trek/everest-base-camp-luxury-trek",
  "/trek/everest-base-camp-trek",
  "/trek/everest-base-camp-via-gokyo-lakes",
  "/trek/everest-base-camp-with-cho-la-pass-trek",
  "/trek/everest-three-high-passes-trek",
  "/trek/everest-three-passes-trek",
  "/trek/everest-view-trek",
  "/trek/ghorepani-poon-hill-trek",
  "/trek/gokyo-lakes-and-cho-la-pass",
  "/trek/gokyo-lakes-trek",
  "/trek/gosaikunda-lake-trek",
  "/trek/helambu-trek",
  "/trek/kanchenjunga-base-camp-trek",
  "/trek/khopra-ridge-trek",
  "/trek/langtang-gosaikunda-trek",
  "/trek/langtang-valley-trek",
  "/trek/lower-mustang-trek",
  "/trek/makalu-base-camp-trek",
  "/trek/manaslu-circuit-trek",
  "/trek/manaslu-tsum-valley-trek",
  "/trek/mardi-himal-trek",
  "/trek/mera-peak-climbing",
  "/trek/mohare-danda-trek",
  "/trek/nar-phu-valley-trek",
  "/trek/panchase-trek",
  "/trek/pikey-peak-trek",
  "/trek/poon-hill-abc-trek",
  "/trek/rara-lake-trek",
  "/trek/rolwaling-valley-trek",
  "/trek/ruby-valley-trek",
  "/trek/tamang-heritage-trail-trek",
  "/trek/tilicho-lake-trek",
  "/trek/tsum-valley-trek",
  "/trek/upper-mustang-trek",
  "/trekking-regions-nepal",
  "/treks",
  "/treks/annapurna-base-camp-luxury-trek",
  "/treks/annapurna-base-camp-trek",
  "/treks/annapurna-circuit-trek",
  "/treks/annapurna-circuit-trek-with-tilicho-lake",
  "/treks/annapurna-sanctuary-trek",
  "/treks/dhaulagiri-circuit-trek",
  "/treks/everest-base-camp-luxury-trek",
  "/treks/everest-base-camp-trek",
  "/treks/everest-base-camp-via-gokyo-lakes",
  "/treks/everest-base-camp-with-cho-la-pass-trek",
  "/treks/everest-three-high-passes-trek",
  "/treks/everest-three-passes-trek",
  "/treks/everest-view-trek",
  "/treks/ghorepani-poon-hill-trek",
  "/treks/gokyo-lakes-and-cho-la-pass",
  "/treks/gokyo-lakes-trek",
  "/treks/gosaikunda-lake-trek",
  "/treks/helambu-trek",
  "/treks/kanchenjunga-base-camp-trek",
  "/treks/khopra-ridge-trek",
  "/treks/langtang-gosaikunda-trek",
  "/treks/langtang-valley-trek",
  "/treks/lower-mustang-trek",
  "/treks/makalu-base-camp-trek",
  "/treks/manaslu-circuit-trek",
  "/treks/manaslu-tsum-valley-trek",
  "/treks/mardi-himal-trek",
  "/treks/mera-peak-climbing",
  "/treks/mohare-danda-trek",
  "/treks/nar-phu-valley-trek",
  "/treks/panchase-trek",
  "/treks/pikey-peak-trek",
  "/treks/poon-hill-abc-trek",
  "/treks/rara-lake-trek",
  "/treks/rolwaling-valley-trek",
  "/treks/ruby-valley-trek",
  "/treks/tamang-heritage-trail-trek",
  "/treks/tilicho-lake-trek",
  "/treks/tsum-valley-trek",
  "/treks/upper-mustang-trek",
  "/why-us",
]);

function normalizeRoutePath(rawPathname: string): string {
  let decoded = rawPathname;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    // Keep raw pathname if malformed URI encoding
  }
  let normalized = decoded.replace(/\/{2,}/g, '/');
  if (normalized.length > 1) {
    normalized = normalized.replace(/\/+$/, '');
  }
  normalized = normalized.replace(/\.html$/i, '').toLowerCase();
  if (normalized === '' || normalized === '/index') {
    return '/';
  }
  if (normalized.endsWith('/index')) {
    return normalized.slice(0, -'/index'.length) || '/';
  }
  return normalized;
}

export default async function proxy(request: Request): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return next();
  }

  const url = new URL(request.url);
  const { pathname } = url;

  if (STATIC_PREFIX_RE.test(pathname) || STATIC_EXT_RE.test(pathname)) {
    return next();
  }

  // Allow bypassing live CMS cache/SSR for debugging with ?static=1
  if (url.searchParams.get('static') === '1') {
    return next();
  }

  const forceLive = url.searchParams.get('live') === '1';
  const normalizedRoute = normalizeRoutePath(pathname);

  // Static-first: serve handcrafted static HTML directly from Vercel CDN
  if (!forceLive && STATIC_ROUTES.has(normalizedRoute)) {
    return next();
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const upstream = await fetch(
        `${API_ORIGIN}/live-html?path=${encodeURIComponent(pathname)}`,
        {
          method: 'GET',
          headers: { Accept: 'text/html' },
          signal: controller.signal,
        }
      );

      if (upstream.ok) {
        const html = await upstream.text();
        const entityHeader = upstream.headers.get('x-nht-cms-entity') || 'cms';
        return new Response(request.method === 'HEAD' ? null : html, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=0, s-maxage=10, stale-while-revalidate=60',
            'X-CMS-Rendered': 'live',
            'X-NHT-CMS-Entity': entityHeader,
          },
        });
      }
    } finally {
      clearTimeout(timeoutId);
    }
  } catch {
    // Fail open: fall back to static CDN / 404.html if API is slow or unavailable
  }

  return next();
}
