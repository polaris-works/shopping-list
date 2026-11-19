export const PRODUCTION_API = 'https://api.polarisworks.duckdns.org';
export const LOCAL_API = 'http://localhost:8090';
// ACC-12, ACC-16: the port of the Bodega API on a local host.
export const LOCAL_BODEGA_API = 'http://localhost:8080';
// ACC-16: the Bodega API shares the production origin of PocketBase. PocketBase answers `/api/...`
// and Bodega answers `/v1/...`, so the reverse proxy sends `/v1` to Bodega on the same host. The
// `servers` of the Bodega contract (`contract/openapi/bodega-v1.yaml`) name this host for production.
export const PRODUCTION_BODEGA_API = PRODUCTION_API;

// ACC-16: the servers of the account that `backend.json` can name, the default first.
export const BACKENDS = ['pocketbase', 'bodega'];
export const DEFAULT_BACKEND = BACKENDS[0];

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]', '::1'];

const API_URLS = {
  pocketbase: { local: LOCAL_API, production: PRODUCTION_API },
  bodega: { local: LOCAL_BODEGA_API, production: PRODUCTION_BODEGA_API },
};

// The API URL for the host that serves the app and the backend (ACC-12, ACC-16).
// `location.hostname` gives `[::1]` for IPv6.
export const apiUrl = (hostname, backend = DEFAULT_BACKEND) => {
  const urls = API_URLS[backend] ?? API_URLS[DEFAULT_BACKEND];
  return LOCAL_HOSTS.includes(hostname) ? urls.local : urls.production;
};

// ACC-16: the backend of the content of `backend.json`; anything else gives the default.
export const backendOf = (json) => (BACKENDS.includes(json?.backend) ? json.backend : DEFAULT_BACKEND);

// ACC-16: reads `backend.json` of the app. No file, a failed fetch or a body that is not JSON gives
// the default.
export const loadBackend = async (fetch, url = './backend.json') => {
  try {
    const response = await fetch(url);
    return response.ok ? backendOf(await response.json()) : DEFAULT_BACKEND;
  } catch {
    return DEFAULT_BACKEND;
  }
};
