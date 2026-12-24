// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it } from 'vitest';

import { allByRole, at, byRole, click, render } from '../../../../test/dom.js';
import { Menu } from '../../stateful/Menu/index.mjs';
import { Button } from '../Button/index.mjs';
import { ButtonGroup } from '../ButtonGroup/index.mjs';

let unmount: () => void = () => undefined;

afterEach(() => unmount());

it('ButtonGroup is a named group; its buttons stay its children around an open menu', () => {
  ({ unmount } = render(
    <ButtonGroup aria-label="Deploy" btgIsVertical className="deploy">
      <Button>Deploy</Button>
      <Menu>
        <Menu.Trigger>
          <Button btnIsIcon aria-label="More ways to deploy" />
        </Menu.Trigger>
        <Menu.List>
          <Menu.Item>Without the cache</Menu.Item>
        </Menu.List>
      </Menu>
      <Button>Logs</Button>
    </ButtonGroup>,
  ));

  const group = byRole('group')!;
  expect(group.className).toBe(
    'deploy ms-button-group ms-button-group--vertical',
  );
  expect(group.getAttribute('aria-label')).toBe('Deploy');

  // The stylesheet joins the direct children: an open menu's list comes between them
  const buttons = () => group.querySelectorAll(':scope > .ms-button');
  click(at(buttons(), 1));
  expect(allByRole('menuitem', group)).toHaveLength(1);
  expect(buttons()).toHaveLength(3);
});
