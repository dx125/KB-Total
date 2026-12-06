import { describe, expect, it } from 'vitest';
import { safeExternalUrl } from './links';

describe('safeExternalUrl', () => {
  it.each([
    ['https://www.gub.uy/tramites/cedula', 'https://www.gub.uy/tramites/cedula', 'gub.uy'],
    ['http://example.org', 'http://example.org/', 'example.org'],
    ['HTTPS://Example.ORG/Path?q=1#x', 'https://example.org/Path?q=1#x', 'example.org'],
    ['  https://example.org/a  ', 'https://example.org/a', 'example.org'],
    ['https://example.org./a', 'https://example.org./a', 'example.org'],
    ['https://sub.example.org:8443/a', 'https://sub.example.org:8443/a', 'sub.example.org'],
    // IDN: shown as the browser contacts it (punycode), which exposes look-alike domains.
    ['https://bücher.example/', 'https://xn--bcher-kva.example/', 'xn--bcher-kva.example'],
    ['https://gоv.uy/', 'https://xn--gv-fmc.uy/', 'xn--gv-fmc.uy'], // Cyrillic "о"
    // Backslash is a slash for http(s): the href rendered is the normalized one, host included.
    ['https://evil.example\\@gub.uy', 'https://evil.example/@gub.uy', 'evil.example'],
    // Missing slashes are still an absolute https URL to that host (the browser agrees).
    ['https:example.org', 'https://example.org/', 'example.org'],
  ])('allows the web URL %j → %s (%s)', (raw, href, label) => {
    expect(safeExternalUrl(raw)).toEqual({ href, kind: 'web', label });
  });

  it.each([
    ['mailto:dnic@gub.uy', 'mailto:dnic@gub.uy', 'dnic@gub.uy'],
    [' MAILTO:Info@Example.org ', 'mailto:Info@Example.org', 'Info@Example.org'],
    ['mailto:a.b+c@sub.example.org', 'mailto:a.b+c@sub.example.org', 'a.b+c@sub.example.org'],
    ['mailto:a@b.uy, c@d.uy', 'mailto:a@b.uy,c@d.uy', 'a@b.uy, c@d.uy'],
    // Parameters are dropped: a link from the dataset must not pre-write someone's email.
    ['mailto:dnic@gub.uy?subject=Hi&body=Send%20your%20password', 'mailto:dnic@gub.uy', 'dnic@gub.uy'],
  ])('allows the email link %j → %s (%s)', (raw, href, label) => {
    expect(safeExternalUrl(raw)).toEqual({ href, kind: 'email', label });
  });

  it.each([
    ['tel:+59821234567', 'tel:+59821234567', '+59821234567'],
    ['tel:+598 2 123 4567', 'tel:+59821234567', '+598 2 123 4567'],
    ['tel:+598-2-123-4567', 'tel:+59821234567', '+598-2-123-4567'],
    ['tel:(02) 123.4567', 'tel:021234567', '(02) 123.4567'],
    ['tel:911', 'tel:911', '911'],
  ])('allows the phone link %j → %s (%s)', (raw, href, label) => {
    expect(safeExternalUrl(raw)).toEqual({ href, kind: 'phone', label });
  });

  it.each([
    // script and other dangerous or non-web schemes, incl. the tricks browsers normalize away
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:alert(1)',
    '\tjava\nscript:alert(1)',
    'java\u0000script:alert(1)',
    'javascript://example.org/%0aalert(1)',
    '&#106;avascript:alert(1)',
    'javascript&colon;alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'blob:https://example.org/uuid',
    // email / phone links whose "address" is anything but an address or a number
    'mailto:',
    'mailto:javascript:alert(1)',
    'mailto:%0Aalert(1)@x.uy',
    'mailto:"evil"@example.org',
    'mailto:someone',
    'mailto:someone@localhost',
    'mailto://evil.example',
    'mailto:a@b.uy,c@d.uy,e@f.uy,g@h.uy,i@j.uy,k@l.uy',
    'tel:',
    'tel:javascript:alert(1)',
    'tel:+598-2-123-4567;ext=2',
    'tel:12',
    'tel:+1234567890123456789012',
    'tel:call-me',
    'ftp://example.org/file',
    'intent://example.org#Intent;end',
    // not absolute
    '//evil.example/path',
    '/relative/path',
    'example.org',
    // phishing with credentials
    'https://gub.uy@evil.example/',
    'https://user:pass@example.org/',
    // non-public hosts
    'http://localhost:3000/',
    'http://app.localhost/',
    'http://printer.local/',
    'http://intranet/',
    'http://127.0.0.1/',
    'http://192.168.0.1/admin',
    'http://[::1]/',
    // empty, too long, not a string
    '',
    '   ',
    `https://example.org/${'a'.repeat(2048)}`,
    'https://',
    'not a url',
  ])('rejects %j', (raw) => {
    expect(safeExternalUrl(raw)).toBeNull();
  });

  it.each([null, undefined, 42, {}, ['https://example.org'], new URL('https://example.org')])(
    'rejects the non-string %j',
    (raw) => {
      expect(safeExternalUrl(raw)).toBeNull();
    },
  );
});
