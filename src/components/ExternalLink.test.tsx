import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { ExternalLink } from './ExternalLink';

describe('ExternalLink', () => {
  it('links a safe URL (normalized), in a new tab without opener/referrer, and shows its host', async () => {
    render(
      <p>
        <ExternalLink url=" HTTPS://www.Gub.uy/tramites " className="link">
          Portal
        </ExternalLink>
      </p>,
    );
    const link = screen.getByRole('link', { name: 'Portal' });
    expect(link).toHaveAttribute('href', 'https://www.gub.uy/tramites');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveClass('link');
    expect(screen.getByText('· gub.uy')).toBeInTheDocument();
    await expectNoAxeViolations(document.body, { component: true });
  });

  it.each([
    ['mailto:dnic@gub.uy', 'mailto:dnic@gub.uy', '· dnic@gub.uy'],
    ['tel:+598 2 123 4567', 'tel:+59821234567', '· +598 2 123 4567'],
  ])('links %j to an app, in place, and shows the destination', (url, href, label) => {
    render(
      <p>
        <ExternalLink url={url}>Contact</ExternalLink>
      </p>,
    );
    const link = screen.getByRole('link', { name: 'Contact' });
    expect(link).toHaveAttribute('href', href);
    expect(link).not.toHaveAttribute('target');
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('does not repeat the destination when the link text already is it', () => {
    render(
      <p>
        <ExternalLink url="mailto:dnic@gub.uy">DNIC@gub.uy</ExternalLink>
      </p>,
    );
    expect(screen.getByRole('link', { name: 'DNIC@gub.uy' })).toHaveAttribute('href', 'mailto:dnic@gub.uy');
    expect(screen.queryByText(/·/)).not.toBeInTheDocument();
  });

  it.each(['mailto:javascript:alert(1)', 'tel:javascript:alert(1)', 'javascript:alert(1)', '\tjava\nscript:alert(1)', 'data:text/html,x', null, undefined, ''])(
    'shows %j as plain text',
    (url) => {
      render(
        <p>
          <ExternalLink url={url} fallbackClassName="plain">
            Portal
          </ExternalLink>
        </p>,
      );
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
      expect(screen.getByText('Portal')).toHaveClass('plain');
      expect(document.querySelector('[href]')).toBeNull();
    },
  );
});
