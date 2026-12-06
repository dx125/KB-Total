// The only place an `<a href>` with a URL from outside the app is rendered (ESLint forbids raw
// `href`s elsewhere). Untrusted URLs — official resources come from many sources, including
// chat messages — are checked by `safeExternalUrl`: only http(s) links to public hosts, plain
// `mailto:` addresses and `tel:` numbers become links; anything else (e.g. `javascript:`) is
// shown as plain text.
import type { ReactNode } from 'react';
import { safeExternalUrl } from '../lib/links';

export function ExternalLink({
  url,
  children,
  className,
  fallbackClassName,
}: {
  /** Untrusted URL, as it came from the API. */
  url: unknown;
  /** The link text (e.g. the resource name). */
  children: ReactNode;
  /** Classes of the link. */
  className?: string;
  /** Classes of the plain text shown instead when the URL is missing or unsafe. */
  fallbackClassName?: string;
}) {
  const safe = safeExternalUrl(url);
  if (!safe) return <span className={fallbackClassName}>{children}</span>;
  // Web pages open in a new tab; email / phone links hand over to an app in place.
  const newTab = safe.kind === 'web' ? ({ target: '_blank', rel: 'noopener noreferrer' } as const) : {};
  // Where the link really goes, whatever its text says (IDN hosts show as punycode) — unless
  // the text already is exactly that (e.g. an address shown as itself).
  const showLabel = typeof children !== 'string' || children.trim().toLowerCase() !== safe.label.toLowerCase();
  return (
    <>
      {/* eslint-disable-next-line no-restricted-syntax -- the one raw href: checked by safeExternalUrl above */}
      <a href={safe.href} {...newTab} className={className}>
        {children}
      </a>
      {showLabel && <span className="text-slate-600"> · {safe.label}</span>}
    </>
  );
}
