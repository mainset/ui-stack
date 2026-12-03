/**
 * docs.mainset.io router: the first path segment picks the docs site,
 * the request is proxied to where that site is hosted, path unchanged.
 *
 *   docs.mainset.io/ui-stack/uk/ui-core/… → mainset.github.io/ui-stack/uk/ui-core/…
 *
 * Every site is built with its segment as the public path (PUBLIC_PATH=/ui-stack/),
 * so its links and assets already match and nothing in the HTML is rewritten.
 */

// Segment → origin that serves `/<segment>/…`. Add a line per docs site.
const SITES = {
  'ui-stack': 'https://mainset.github.io',
};

// Where `docs.mainset.io/` goes until there is a shell page listing all sites
const DEFAULT_SITE = 'ui-stack';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const segment = url.pathname.split('/')[1];

    if (segment === '') {
      return Response.redirect(`${url.origin}/${DEFAULT_SITE}/`, 302);
    }

    const origin = SITES[segment];
    if (!origin) {
      return new Response('Not found', { status: 404 });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }

    const response = await fetch(`${origin}${url.pathname}${url.search}`, {
      method: request.method,
      headers: request.headers,
      redirect: 'manual',
    });

    // GitHub Pages redirects `/ui-stack/ui-core` → `https://mainset.github.io/ui-stack/ui-core/`:
    // keep the visitor on docs.mainset.io
    const location = response.headers.get('Location');
    if (location) {
      const target = new URL(location, origin);
      if (target.origin === origin) {
        const headers = new Headers(response.headers);
        headers.set(
          'Location',
          `${url.origin}${target.pathname}${target.search}${target.hash}`,
        );
        return new Response(response.body, {
          status: response.status,
          headers,
        });
      }
    }

    return response;
  },
};
