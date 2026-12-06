// External URLs from the API (resources gathered from many sources, including chat messages)
// are untrusted. Only this module decides whether one may become a link; render it through
// <ExternalLink> (src/components/ExternalLink.tsx), never as a raw `href` (ESLint enforces it).
//
// Allow-list, not block-list: the value is parsed with the browser's own URL parser — the same
// one that decides what a click does — so tricks like `java\tscript:`, ` JAVASCRIPT:`,
// `&#106;avascript:` or `//evil.example` can't slip past a string check. The *normalized* href
// is what gets rendered, so what was checked is exactly what the browser follows.

export interface SafeUrl {
  /** Safe to put into `href`: the normalized URL (web) or one rebuilt from checked parts. */
  href: string;
  /** A web page (opens in a new tab), an email address or a phone number (open an app). */
  kind: 'web' | 'email' | 'phone';
  /**
   * Where the link really goes, to show next to its text: the host as the browser will contact
   * it (IDN as punycode, without `www.`), the email address(es), or the phone number.
   */
  label: string;
}

const MAX_LENGTH = 2048;
const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;
/** A plain address: common local-part characters only (no quotes, brackets, `%`, spaces). */
const EMAIL = /^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
const MAX_RECIPIENTS = 5;
/** Digits with the usual separators, optional leading `+`; no parameters (`;ext=`…). */
const PHONE = /^\+?[0-9(][0-9 ().-]*[0-9]$/;

/**
 * `raw` as a link target, or null. Allowed:
 * - absolute `http:` / `https:` URLs to a public host name — not user:password@ (phishing:
 *   `https://gub.uy@evil.example`), IP addresses, `localhost`, `.local` or dotless names;
 * - `mailto:` with 1–5 plain addresses (rebuilt without `?subject=`/`body=` parameters);
 * - `tel:` with a plain number (3–20 digits).
 *
 * Rejected: every other scheme (`javascript:`, `data:`, `vbscript:`, `file:`, `blob:`…), relative
 * and protocol-relative URLs, empty or over-long values, anything that is not a string. Never throws.
 */
export function safeExternalUrl(raw: unknown): SafeUrl | null {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  if (!text || text.length > MAX_LENGTH) return null;

  let url: URL;
  try {
    url = new URL(text); // no base: relative and protocol-relative URLs fail here
  } catch {
    return null;
  }
  switch (url.protocol) {
    case 'https:':
    case 'http:':
      return webUrl(url);
    case 'mailto:':
      return emailUrl(url);
    case 'tel:':
      return phoneUrl(url);
    default:
      return null;
  }
}

function webUrl(url: URL): SafeUrl | null {
  if (url.username || url.password) return null;
  const hostname = url.hostname.replace(/\.$/, '');
  if (!hostname.includes('.') || IPV4.test(hostname) || hostname.startsWith('[')) return null;
  if (hostname.endsWith('.localhost') || hostname.endsWith('.local')) return null;
  return { href: url.href, kind: 'web', label: hostname.replace(/^www\./, '') };
}

/** The parser accepts almost anything after `mailto:`, so the addresses are checked and reused. */
function emailUrl(url: URL): SafeUrl | null {
  const addresses = url.pathname.split(',').map((a) => a.trim());
  if (addresses.length > MAX_RECIPIENTS || !addresses.every((a) => EMAIL.test(a))) return null;
  return { href: `mailto:${addresses.join(',')}`, kind: 'email', label: addresses.join(', ') };
}

/** Same for `tel:`: a plain number only; the href keeps just `+` and digits. */
function phoneUrl(url: URL): SafeUrl | null {
  const number = url.pathname.trim();
  const digits = number.replace(/\D/g, '');
  if (!PHONE.test(number) || digits.length < 3 || digits.length > 20) return null;
  return { href: `tel:${number.startsWith('+') ? '+' : ''}${digits}`, kind: 'phone', label: number };
}
