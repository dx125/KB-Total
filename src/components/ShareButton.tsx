// "Share" for a card page. On touch devices with the Web Share API it opens the system share
// sheet (messengers, mail, …); elsewhere it copies the link and says so. If the clipboard is
// unavailable (plain-http origin, permission denied) it shows the link, selected, to copy by hand.
import { useEffect, useState } from 'react';
import { t, type Locale } from '../i18n';

type State = 'idle' | 'copied' | 'manual';

/** How long "Link copied" stays on screen. */
export const COPIED_MS = 3000;

/** The system share sheet is for phones and tablets; on desktop copying the link is the norm. */
function prefersShareSheet(): boolean {
  return typeof navigator.share === 'function' && !!window.matchMedia?.('(pointer: coarse)').matches;
}

export function ShareButton({ url, title, locale }: { url: string; title: string; locale: Locale }) {
  const [state, setState] = useState<State>('idle');

  useEffect(() => {
    if (state !== 'copied') return;
    const timer = setTimeout(() => setState('idle'), COPIED_MS);
    return () => clearTimeout(timer);
  }, [state]);

  async function share() {
    if (prefersShareSheet()) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Closing the share sheet is not an error; anything else falls back to copying.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('manual');
    }
  }

  return (
    <div className="flex shrink-0 flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={share}
        className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-white px-3 py-1.5 text-sm font-medium text-indigo-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
          <path d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 10H4v7h12v-7h-1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t(locale, 'share')}
      </button>
      {/* Always rendered, so screen readers announce the message when it appears. */}
      <p role="status" className="text-xs font-medium text-emerald-700">
        {state === 'copied' ? t(locale, 'linkCopied') : ''}
      </p>
      {state === 'manual' && (
        <label className="flex w-72 max-w-full flex-col gap-1 text-xs text-slate-600">
          {t(locale, 'copyManually')}
          <input
            type="text"
            readOnly
            value={url}
            // eslint-disable-next-line jsx-a11y/no-autofocus -- the user just asked for the link: focus it, selected
            autoFocus
            onFocus={(e) => e.currentTarget.select()}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800"
          />
        </label>
      )}
    </div>
  );
}
