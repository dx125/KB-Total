import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { t } from '../i18n';
import { expectNoAxeViolations } from '../test/axe';
import { COPIED_MS, ShareButton } from './ShareButton';

const LINK = 'https://kb.example/ru/topics/renting/cards/overview.main';
const TITLE = 'Renting: overview';

function renderShare() {
  const user = userEvent.setup(); // installs a clipboard stub on navigator
  const view = render(<ShareButton url={LINK} title={TITLE} locale="en" />);
  const button = screen.getByRole('button', { name: t('en', 'share') });
  return { ...view, user, button };
}

/** A touch device with the Web Share API (jsdom has neither). */
function touchDeviceWithShareSheet(share: (data: ShareData) => Promise<void>) {
  Object.defineProperty(navigator, 'share', { value: vi.fn(share), configurable: true });
  window.matchMedia = vi.fn((query: string) => ({ matches: query === '(pointer: coarse)' }) as MediaQueryList);
  return navigator.share as ReturnType<typeof vi.fn>;
}

afterEach(() => {
  delete (navigator as { share?: unknown }).share;
  delete (window as { matchMedia?: unknown }).matchMedia;
  vi.useRealTimers();
});

describe('ShareButton', () => {
  it('copies the link on desktop and says so', async () => {
    const { user, button } = renderShare();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    await user.click(button);
    expect(writeText).toHaveBeenCalledWith(LINK);
    expect(screen.getByRole('status')).toHaveTextContent(t('en', 'linkCopied'));
    await expectNoAxeViolations(document.body, { component: true });
  });

  it('"Link copied" goes away after a few seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user, button } = renderShare();
    await user.click(button);
    expect(screen.getByRole('status')).toHaveTextContent(t('en', 'linkCopied'));
    act(() => vi.advanceTimersByTime(COPIED_MS));
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('uses the system share sheet on touch devices that have one', async () => {
    const share = touchDeviceWithShareSheet(() => Promise.resolve());
    const { user, button } = renderShare();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    await user.click(button);
    expect(share).toHaveBeenCalledWith({ title: TITLE, url: LINK });
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('does nothing more when the share sheet is closed', async () => {
    touchDeviceWithShareSheet(() => Promise.reject(new DOMException('closed', 'AbortError')));
    const { user, button } = renderShare();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    await user.click(button);
    expect(writeText).not.toHaveBeenCalled();
  });

  it('copies instead when the share sheet fails', async () => {
    touchDeviceWithShareSheet(() => Promise.reject(new DOMException('denied', 'NotAllowedError')));
    const { user, button } = renderShare();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    await user.click(button);
    expect(writeText).toHaveBeenCalledWith(LINK);
    expect(screen.getByRole('status')).toHaveTextContent(t('en', 'linkCopied'));
  });

  it('does not use the share sheet on desktop even if the browser has one', async () => {
    const share = touchDeviceWithShareSheet(() => Promise.resolve());
    window.matchMedia = vi.fn(() => ({ matches: false }) as unknown as MediaQueryList);
    const { user, button } = renderShare();
    await user.click(button);
    expect(share).not.toHaveBeenCalled();
  });

  it('shows the link, selected, when it cannot be copied', async () => {
    const { user, button } = renderShare();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    await user.click(button);
    const field = screen.getByRole('textbox', { name: t('en', 'copyManually') });
    expect(field).toHaveValue(LINK);
    expect(field).toHaveFocus();
    expect((field as HTMLInputElement).selectionEnd).toBe(LINK.length);
    await expectNoAxeViolations(document.body, { component: true });
  });
});
