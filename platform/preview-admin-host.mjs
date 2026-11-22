const LIVE_ADMIN_HOST = 'admin.hephzibahbehulah.com';
const HOSTNAME = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function previewAdminHostname(env = {}) {
  const setting = env.HB_PREVIEW_ADMIN_HOST;
  if (setting === undefined) return undefined;
  if (typeof setting !== 'string' || setting === LIVE_ADMIN_HOST || !HOSTNAME.test(setting)) return null;
  return setting;
}

export function isAdminHostname(hostname, env) {
  const preview = previewAdminHostname(env);
  return preview === undefined ? hostname === LIVE_ADMIN_HOST : hostname === preview;
}
