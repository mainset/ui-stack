// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { render } from '../../../test/dom.js';
import { Button } from '../../components/stateless/Button/index.mjs';
import { PageHeader, Pricing, SettingsSection, SignIn } from '../index.mjs';

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

let unmount: () => void = () => undefined;
afterEach(() => unmount());

/** Renders {element} and returns its root element */
function mount(element: React.ReactElement) {
  let container: HTMLElement;
  ({ container, unmount } = render(element));
  return container.firstElementChild as HTMLElement;
}

describe('PageHeader', () => {
  it('is a title alone, or with everything around it', () => {
    expect(html(<PageHeader blPghTitle="Deploys" />)).toBe(
      '<header class="ms-block-page-header"><div class="ms-block-page-header__text">' +
        '<div class="ms-block-page-header__title"><h1 class="ms-heading ms-text">Deploys</h1></div>' +
        '</div></header>',
    );

    const header = mount(
      <PageHeader
        className="deploys"
        blPghTitle="Deploys"
        blPghTitleAs="h2"
        blPghTitleId="deploys-title"
        blPghBadge={<span>Paused</span>}
        blPghBreadcrumb={<nav />}
        blPghActions={<Button>Deploy</Button>}
      >
        Newest first.
      </PageHeader>,
    );

    expect(header.className).toBe('deploys ms-block-page-header');
    expect(header.querySelector('h2')!.id).toBe('deploys-title');
    expect(header.querySelector('p')!.textContent).toBe('Newest first.');
    expect([...header.children].map((child) => child.className)).toEqual([
      'ms-block-page-header__breadcrumb',
      'ms-block-page-header__text',
      'ms-block-page-header__actions',
    ]);
  });
});

describe('SettingsSection', () => {
  it('is a region named by its title, without a footer it has no use for', () => {
    const section = mount(
      <SettingsSection
        blStsTitle="Project"
        blStsBadge={<span>Paused</span>}
        id="project"
      >
        <input />
      </SettingsSection>,
    );

    expect(section.tagName).toBe('SECTION');
    expect(section.id).toBe('project');
    expect(
      document.getElementById(section.getAttribute('aria-labelledby')!)!
        .textContent,
    ).toBe('Project');
    // Under the page's `h1`, at the size of a panel's title
    expect(section.querySelector('h2')!.className).toContain(
      'ms-text--size-base',
    );
    expect(section.querySelector('h2 + span')!.textContent).toBe('Paused');
    expect(section.querySelector('.ms-card__footer')).toBeNull();
  });

  it('as a form, its footer submits it', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const section = mount(
      <SettingsSection
        blStsAs="form"
        blStsTitle="Project"
        blStsNote="Saved"
        blStsActions={<Button type="submit">Save</Button>}
        onSubmit={onSubmit}
      />,
    );

    expect(section.tagName).toBe('FORM');
    expect(section.querySelector('.ms-card__footer')!.textContent).toBe(
      'SavedSave',
    );
    React.act(() => section.querySelector('button')!.click());
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe('SignIn', () => {
  it('has a divider only between two ways in', () => {
    const divider = 'ms-block-sign-in__divider';
    const providers = <Button>Continue with GitHub</Button>;

    expect(
      html(
        <SignIn blSgnTitle="Sign in" blSgnProviders={providers}>
          <form />
        </SignIn>,
      ),
    ).toContain(`<div class="${divider}">or</div>`);
    expect(
      html(<SignIn blSgnTitle="Sign in" blSgnProviders={providers} />),
    ).not.toContain(divider);
    expect(
      html(
        <SignIn blSgnTitle="Sign in">
          <form />
        </SignIn>,
      ),
    ).not.toContain(divider);
  });
});

describe('Pricing', () => {
  it('is a list of plans, each with a heading, a price and its features', () => {
    const list = mount(
      <Pricing aria-label="Plans">
        <Pricing.Plan blPrcTitle="Hobby" blPrcPrice="€0" />
        <Pricing.Plan
          blPrcTitle="Team"
          blPrcPrice="€24"
          blPrcPeriod="a month"
          blPrcIsHighlighted
          blPrcAction={<Button>Start</Button>}
          blPrcFeatures={['Ten projects', 'Logs for 30 days']}
        >
          For a product.
        </Pricing.Plan>
      </Pricing>,
    );
    const [hobby, team] = [...list.children] as [Element, Element];

    expect(list.tagName).toBe('UL');
    expect(hobby.querySelector('ul')).toBeNull();
    expect(hobby.className).not.toContain('highlighted');
    expect(team.className).toContain('ms-block-pricing__plan--highlighted');
    expect(team.querySelector('h3')!.textContent).toBe('Team');
    expect(team.querySelector('.ms-block-pricing__price')!.textContent).toBe(
      '€24a month',
    );
    expect(
      [...team.querySelectorAll('li')].map((item) => item.textContent),
    ).toEqual(['Ten projects', 'Logs for 30 days']);
  });
});
