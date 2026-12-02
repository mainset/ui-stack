import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Code } from '../Code/index.mjs';
import { KeyboardKey } from '../KeyboardKey/index.mjs';
import { Link } from '../Link/index.mjs';
import { Prose } from '../Prose/index.mjs';
import { TextSection } from '../Typography/index.mjs';

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

function RouterLink({
  to,
  ...props
}: { to: string } & React.ComponentProps<'a'>) {
  return <a href={to} {...props} />;
}

describe('TextSection', () => {
  it('renders a span by default, any text tag with txtAs', () => {
    expect(html(<TextSection>hi</TextSection>)).toBe(
      '<span class="ms-text">hi</span>',
    );
    expect(
      html(<TextSection txtAs="small" txtSize="xs" txtColor="muted" />),
    ).toBe(
      '<small class="ms-text ms-text--color-muted ms-text--size-xs"></small>',
    );
  });

  it('takes a size per breakpoint', () => {
    expect(html(<TextSection txtSize={{ base: 'base', md: 'lg' }} />)).toBe(
      '<span class="ms-text ms-text--size-base ms-text--size-lg@md"></span>',
    );
  });

  it('txtIsReadableWidth caps a paragraph at a readable line length', () => {
    expect(html(<TextSection txtAs="p" txtIsReadableWidth />)).toBe(
      '<p class="ms-text ms-text--readable-width"></p>',
    );
  });
});

describe('Link', () => {
  it('underlines by default', () => {
    expect(html(<Link href="/a">A</Link>)).toBe(
      '<a class="ms-link ms-link--underline-always ms-text" href="/a">A</a>',
    );
  });

  it('lnkAs keeps a router link and its props', () => {
    expect(
      html(
        <Link lnkAs={RouterLink} to="/pricing" lnkUnderline="hover">
          Pricing
        </Link>,
      ),
    ).toBe(
      '<a href="/pricing" class="ms-link ms-link--underline-hover ms-text">Pricing</a>',
    );
  });

  it('lnkAs="button" is a type="button" button, unless given another type', () => {
    expect(html(<Link lnkAs="button">Settings</Link>)).toBe(
      '<button type="button" class="ms-link ms-link--underline-always ms-text">Settings</button>',
    );
    expect(
      html(
        <Link lnkAs="button" type="submit">
          Send
        </Link>,
      ),
    ).toContain('type="submit"');
  });
});

describe('Code, KeyboardKey, Prose', () => {
  it('render their tag with the element class', () => {
    expect(html(<Code>pnpm build</Code>)).toBe(
      '<code class="ms-code">pnpm build</code>',
    );
    expect(html(<KeyboardKey className="x">⌘K</KeyboardKey>)).toBe(
      '<kbd class="x ms-keyboard-key">⌘K</kbd>',
    );
  });

  it('Prose renders any block tag, with raw html', () => {
    expect(
      html(
        <Prose
          prsAs="article"
          dangerouslySetInnerHTML={{ __html: '<p>a</p>' }}
        />,
      ),
    ).toBe('<article class="ms-prose"><p>a</p></article>');
  });
});
