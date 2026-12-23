import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { DescriptionList } from '../DescriptionList/index.mjs';

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

it('DescriptionList is a dl of term and value groups', () => {
  expect(
    html(
      <DescriptionList aria-label="Project">
        <DescriptionList.Item dlsTerm="Region" id="region">
          Frankfurt
        </DescriptionList.Item>
      </DescriptionList>,
    ),
  ).toBe(
    '<dl class="ms-description-list ms-description-list--layout-row" aria-label="Project">' +
      '<div class="ms-description-list__item" id="region">' +
      '<dt class="ms-description-list__term">Region</dt>' +
      '<dd class="ms-description-list__value">Frankfurt</dd></div></dl>',
  );

  expect(html(<DescriptionList dlsLayout="stacked" dlsIsDivided />)).toBe(
    '<dl class="ms-description-list ms-description-list--divided ms-description-list--layout-stacked"></dl>',
  );
});
