export function getAppBaseUrl() {
  const configuredUrl = (
    process.env.APP_BASE_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL ??
    'http://127.0.0.1:3000'
  ).replace(/\/$/, '');

  if (/^https?:\/\//.test(configuredUrl)) {
    return configuredUrl;
  }

  return `https://${configuredUrl}`;
}

export function buildAppUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${getAppBaseUrl()}${normalizedPath}`;
}
