import { useEffect } from 'react';
import { t, type Locale } from '../i18n';

/** The browser tab shows `title — app title` while the calling screen is open (restored after). */
export function useDocumentTitle(title: string | null | undefined, locale: Locale) {
  useEffect(() => {
    if (!title) return;
    const previous = document.title;
    document.title = `${title} — ${t(locale, 'appTitle')}`;
    return () => {
      document.title = previous;
    };
  }, [title, locale]);
}
