const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);
const ALLOWED_REDIRECT_HOSTS = new Set(['app.example.com', 'www.example.com']);

export function isSafeUrl(input: string): boolean {
  let url: URL;
  try {
    url = new URL(input, 'https://app.example.com'); // base for relative URLs
  } catch {
    return false;
  }
  if (!ALLOWED_PROTOCOLS.has(url.protocol)) return false;
  // Reject credentials in URL (user:pass@host) — a phishing trick
  if (url.username || url.password) return false;
  return true;
}

export function isSafeRedirect(target: string): boolean {
  let url: URL;
  try {
    url = new URL(target);
  } catch {
    return false; // relative redirects must be handled separately and allowed explicitly
  }
  return ALLOWED_PROTOCOLS.has(url.protocol) && ALLOWED_REDIRECT_HOSTS.has(url.host);
}