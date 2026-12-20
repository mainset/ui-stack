// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { click, nextFrame, press, render } from '../../../../test/dom.js';
import { MainSetProvider } from '../../../containers/MainSetContext/MainSetProvider.js';
import type { MainSetStore } from '../../../containers/MainSetContext/main-set-store.mjs';
import { createMainSetStore } from '../../../containers/MainSetContext/main-set-store.mjs';
import type { LayoutPanelMode } from '../../../containers/MainSetContext/main-set.types.mjs';
import { Layout } from '../Layout.js';
import type { UseLayoutValue } from '../useLayout.mjs';
import { useLayout } from '../useLayout.mjs';

// What the stylesheet tells the panels at the current width (no media queries in jsdom)
const modeStyle = document.createElement('style');
document.head.append(modeStyle);

function setModes(navBar: LayoutPanelMode, aside: LayoutPanelMode = navBar) {
  modeStyle.textContent = `
    .ms-block-layout__navbar { --ms-block-layout-panel-mode: ${navBar}; }
    .ms-block-layout__aside { --ms-block-layout-panel-mode: ${aside}; }
  `;
}

async function resizeTo(navBar: LayoutPanelMode, aside?: LayoutPanelMode) {
  setModes(navBar, aside);
  React.act(() => {
    window.dispatchEvent(new Event('resize'));
  });
  await nextFrame();
}

async function scrollTo(y: number) {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
  React.act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
  await nextFrame();
}

let layout: UseLayoutValue;
function Capture() {
  layout = useLayout();
  return null;
}

const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;

function App(props: React.ComponentProps<typeof Layout>) {
  return (
    <Layout {...props}>
      <Layout.Header>
        <Layout.Toggle />
        <Layout.Toggle blLayPanel="aside" />
      </Layout.Header>
      <Layout.NavBar aria-label="Main">
        <a href="/apps">
          <Layout.Label>Apps</Layout.Label>
        </a>
      </Layout.NavBar>
      <Layout.Content>
        <p>page</p>
        <Layout.Footer>footer</Layout.Footer>
      </Layout.Content>
      <Layout.Aside>details</Layout.Aside>
      <Capture />
    </Layout>
  );
}

let store: MainSetStore;
let unmount: () => void = () => undefined;

function renderApp(
  props: React.ComponentProps<typeof Layout> = {},
  children: React.ReactNode = null,
) {
  store = createMainSetStore();
  const view = render(
    <MainSetProvider store={store}>
      <App {...props} />
      {children}
    </MainSetProvider>,
  );
  ({ unmount } = view);

  return view;
}

beforeEach(() => setModes('push'));
afterEach(() => {
  unmount();
  unmount = () => undefined;
});

describe('Layout', () => {
  it('renders the skeleton with its default modes, the skip link first', () => {
    renderApp();
    const root = $('.ms-block-layout');

    expect(root.className).toBe(
      'ms-block-layout ms-block-layout--navbar-mode-overlay ms-block-layout--navbar-mode-push@lg ms-block-layout--aside-mode-overlay ms-block-layout--aside-mode-push@xl ms-block-layout--navbar-collapsible-hide ms-block-layout--aside-collapsible-hide',
    );
    expect(root.firstElementChild!.className).toBe(
      'ms-block-layout__skip-link ms-visually-hidden-focusable',
    );
    expect($('.ms-block-layout__header').tagName).toBe('HEADER');
    expect($('.ms-block-layout__header').className).toBe(
      'ms-block-layout__header ms-block-layout__header--position-sticky ms-block-layout__header--variant-solid',
    );
    expect($('.ms-block-layout__navbar').className).toBe(
      'ms-block-layout__panel ms-block-layout__navbar',
    );
    expect($('.ms-block-layout__navbar').tagName).toBe('NAV');
    expect($('.ms-block-layout__navbar').getAttribute('aria-label')).toBe(
      'Main',
    );
    expect($('.ms-block-layout__aside').tagName).toBe('ASIDE');
    expect($('.ms-block-layout__content').tagName).toBe('MAIN');
    expect($('.ms-block-layout__footer').tagName).toBe('FOOTER');
    expect(
      $('.ms-block-layout__navbar > .ms-block-layout__panel-content'),
    ).not.toBeNull();
  });

  it('measures each panel mode and keeps the state under "main"', () => {
    setModes('push', 'overlay');
    renderApp();

    expect(layout.id).toBe('main');
    expect(layout.navBar.mode).toBe('push');
    expect(layout.aside.mode).toBe('overlay');
    expect(store.getState().ui.layout.byId.main?.navBar).toEqual({
      isCollapsed: false,
      isOpen: false,
      mode: 'push',
    });
  });

  it('starts with the panels the server rendered collapsed', () => {
    const markup = renderToStaticMarkup(
      <MainSetProvider>
        <App blLayDefaultCollapsed={['navBar']} />
      </MainSetProvider>,
    );

    expect(markup).toContain(
      'class="ms-block-layout__panel ms-block-layout__navbar" data-collapsed=""',
    );
    expect(markup).not.toContain('aria-expanded');
  });

  describe('push', () => {
    it('the toggle collapses and expands the navbar', () => {
      renderApp();
      const toggle = $('.ms-block-layout__toggle--navbar');

      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(toggle.getAttribute('aria-controls')).toBe(
        $('.ms-block-layout__navbar').id,
      );
      expect(toggle.getAttribute('aria-label')).toBe('Toggle navigation');

      click(toggle);
      expect($('.ms-block-layout__navbar').hasAttribute('data-collapsed')).toBe(
        true,
      );
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(layout.navBar.isExpanded).toBe(false);

      click(toggle);
      expect($('.ms-block-layout__navbar').hasAttribute('data-collapsed')).toBe(
        false,
      );
    });

    it('keeps the collapsed state while the layout remounts (a layout per page)', () => {
      const { rerender } = renderApp();
      click($('.ms-block-layout__toggle--navbar'));

      rerender(<MainSetProvider store={store}>{null}</MainSetProvider>);
      rerender(
        <MainSetProvider store={store}>
          <App />
        </MainSetProvider>,
      );

      expect($('.ms-block-layout__navbar').hasAttribute('data-collapsed')).toBe(
        true,
      );
    });
  });

  describe('overlay', () => {
    beforeEach(() => setModes('overlay'));

    it('opens as a modal dialog on the overlay stack, Escape closes it', async () => {
      renderApp();
      const navBar = $('.ms-block-layout__navbar');

      click($('.ms-block-layout__toggle--navbar'));
      expect(navBar.hasAttribute('data-open')).toBe(true);
      expect(navBar.getAttribute('role')).toBe('dialog');
      expect(navBar.getAttribute('aria-modal')).toBe('true');
      expect(navBar.getAttribute('aria-label')).toBe('Main');
      expect(store.getState().ui.overlay.stackIds).toEqual([
        'ms-block-layout:main:navBar',
      ]);
      expect(document.body.style.overflow).toBe('hidden');

      await nextFrame();
      expect(document.activeElement).toBe($('a[href="/apps"]'));

      press(document, 'Escape');
      expect(navBar.hasAttribute('data-open')).toBe(false);
      expect(navBar.hasAttribute('role')).toBe(false);
      expect(store.getState().ui.overlay.stackIds).toEqual([]);
      expect(document.body.style.overflow).toBe('');
    });

    it('named "Sidebar" / "Navigation" as a dialog, unless given a name', () => {
      renderApp();

      click($('.ms-block-layout__toggle--aside'));
      expect($('.ms-block-layout__aside').getAttribute('aria-label')).toBe(
        'Sidebar',
      );
    });

    it('a click on the backdrop or on a link closes it', () => {
      renderApp();
      const navBar = $('.ms-block-layout__navbar');

      React.act(() => layout.navBar.open());
      click($('.ms-backdrop'));
      expect(navBar.hasAttribute('data-open')).toBe(false);

      React.act(() => layout.navBar.open());
      $('a[href="/apps"]').addEventListener('click', (event) =>
        event.preventDefault(),
      );
      click($('a[href="/apps"]'));
      expect(navBar.hasAttribute('data-open')).toBe(false);
    });

    it('closes when the width turns it into push', async () => {
      renderApp();
      React.act(() => layout.navBar.open());

      await resizeTo('push');
      expect(layout.navBar).toMatchObject({ mode: 'push', isOpen: false });
      expect(store.getState().ui.overlay.stackIds).toEqual([]);
    });

    it('closes when the layout goes away', () => {
      const { rerender } = renderApp();
      React.act(() => layout.navBar.open());

      rerender(<MainSetProvider store={store}>{null}</MainSetProvider>);
      expect(store.getState().ui.layout.byId.main?.navBar).toMatchObject({
        isOpen: false,
        mode: null,
      });
      expect(store.getState().ui.overlay.stackIds).toEqual([]);
    });
  });

  it('useLayout reaches the main layout from outside it', () => {
    setModes('overlay');
    function MenuButton() {
      const { navBar } = useLayout();
      return (
        <button type="button" className="outside" onClick={navBar.toggle}>
          menu
        </button>
      );
    }

    renderApp({}, <MenuButton />);

    click($('.outside'));
    expect($('.ms-block-layout__navbar').hasAttribute('data-open')).toBe(true);
  });

  it('the skip link moves the focus to the content', () => {
    renderApp();
    const content = $('.ms-block-layout__content');

    click($('.ms-block-layout__skip-link'));
    expect(document.activeElement).toBe(content);
    expect(content.getAttribute('tabindex')).toBe('-1');

    React.act(() => content.blur());
    expect(content.hasAttribute('tabindex')).toBe(false);
  });

  it('a nested layout: no skip link, div parts, its own state dropped with it', () => {
    const { rerender } = renderApp();
    const nested = (
      <Layout>
        <Layout.Header>nested</Layout.Header>
        <Layout.NavBar>nested nav</Layout.NavBar>
        <Layout.Content>nested page</Layout.Content>
      </Layout>
    );
    rerender(
      <MainSetProvider store={store}>
        <Layout>
          <Layout.Content>{nested}</Layout.Content>
        </Layout>
      </MainSetProvider>,
    );

    const inner = $('.ms-block-layout--nested');
    expect(inner.querySelector('.ms-block-layout__skip-link')).toBeNull();
    expect(inner.querySelector('.ms-block-layout__header')!.tagName).toBe(
      'DIV',
    );
    expect(inner.querySelector('.ms-block-layout__content')!.tagName).toBe(
      'DIV',
    );
    expect(Object.keys(store.getState().ui.layout.byId)).toHaveLength(2);

    rerender(
      <MainSetProvider store={store}>
        <Layout>
          <Layout.Content />
        </Layout>
      </MainSetProvider>,
    );
    expect(Object.keys(store.getState().ui.layout.byId)).toEqual(['main']);
  });
});

describe('Layout.Header', () => {
  it('keeps in-page anchors below it, unless the app set the offset', () => {
    const { rerender } = renderApp();
    const root = document.documentElement;

    expect(root.style.getPropertyValue('--ms-scroll-offset')).toBe(
      'var(--ms-block-layout-header-height)',
    );

    rerender(<MainSetProvider store={store}>{null}</MainSetProvider>);
    expect(root.style.getPropertyValue('--ms-scroll-offset')).toBe('');
  });

  it('marks the page scrolled, and hides on the way down when asked', async () => {
    store = createMainSetStore();
    ({ unmount } = render(
      <MainSetProvider store={store}>
        <Layout>
          <Layout.Header blLayScrolledVariant="frosted" blLayIsHiddenOnScroll>
            header
          </Layout.Header>
          <Layout.Content>page</Layout.Content>
        </Layout>
      </MainSetProvider>,
    ));
    const header = $('.ms-block-layout__header');

    expect(header.className).toBe(
      'ms-block-layout__header ms-block-layout__header--position-sticky ms-block-layout__header--variant-solid ms-block-layout__header--scrolled-variant-frosted ms-block-layout__header--hidden-on-scroll',
    );
    expect(header.hasAttribute('data-scrolled')).toBe(false);

    await scrollTo(200);
    expect(header.hasAttribute('data-scrolled')).toBe(true);
    expect(header.hasAttribute('data-hidden')).toBe(true);

    await scrollTo(197);
    expect(header.hasAttribute('data-hidden')).toBe(true);

    await scrollTo(150);
    expect(header.hasAttribute('data-hidden')).toBe(false);

    await scrollTo(0);
    expect(header.hasAttribute('data-scrolled')).toBe(false);
  });
});
