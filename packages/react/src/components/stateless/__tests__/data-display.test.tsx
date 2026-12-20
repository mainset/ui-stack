// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';

import { at, render } from '../../../../test/dom.js';
import { Stat } from '../Stat/index.mjs';
import { Timeline } from '../Timeline/index.mjs';
import { UsageMeter } from '../UsageMeter/index.mjs';

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

let unmount: () => void = () => undefined;

afterEach(() => unmount());

/** Renders {element} and returns its root element */
function mount(element: React.ReactElement) {
  let container: HTMLElement;
  ({ container, unmount } = render(element));
  return container.firstElementChild as HTMLElement;
}

describe('UsageMeter', () => {
  it('is a meter named by its label, the amount as its value text, and a bar', () => {
    const meter = mount(
      <UsageMeter
        usmLabel="Recipients this month"
        usmValue={1234}
        usmLimit={5000}
        usmUnit="recipients"
        usmLocale="en-US"
      />,
    );

    expect(meter.className).toBe('ms-usage-meter');
    expect(meter.getAttribute('role')).toBe('meter');
    expect(meter.getAttribute('aria-valuemin')).toBe('0');
    expect(meter.getAttribute('aria-valuemax')).toBe('5000');
    expect(meter.getAttribute('aria-valuenow')).toBe('1234');
    expect(meter.getAttribute('aria-valuetext')).toBe(
      '1,234 / 5,000 recipients',
    );

    const label = meter.querySelector('.ms-usage-meter__label')!;
    expect(label.id).not.toBe('');
    expect(meter.getAttribute('aria-labelledby')).toBe(label.id);
    expect(label.textContent).toBe('Recipients this month');
    expect(meter.querySelector('.ms-usage-meter__value')!.textContent).toBe(
      '1,234 / 5,000 recipients',
    );

    // The bar is drawn only: the meter itself is the one with the role
    const bar = meter.querySelector<HTMLElement>('.ms-progress')!;
    expect(bar.className).toBe('ms-progress ms-progress--size-sm');
    expect(bar.getAttribute('role')).toBeNull();
    expect(bar.style.getPropertyValue('--ms-progress-value')).toBe('0.2468');
  });

  it('turns the bar to warning from 80% and to error at the limit', () => {
    const toneOf = (value: number) =>
      mount(<UsageMeter usmLabel="Sent" usmValue={value} usmLimit={100} />)
        .querySelector('.ms-progress')!
        .className.replace('ms-progress ms-progress--size-sm', '')
        .trim();

    expect(toneOf(79)).toBe('');
    unmount();
    expect(toneOf(80)).toBe('ms-tone-warning');
    unmount();
    expect(toneOf(100)).toBe('ms-tone-error');
  });

  it('takes its own thresholds and tone', () => {
    const bar = (value: number) =>
      mount(
        <UsageMeter
          usmLabel="Sent"
          usmValue={value}
          usmLimit={10}
          usmWarningAt={0.5}
          usmErrorAt={0.9}
          usmTone="success"
        />,
      ).querySelector('.ms-progress')!.className;

    expect(bar(4)).toContain('ms-tone-success');
    unmount();
    expect(bar(5)).toContain('ms-tone-warning');
    unmount();
    expect(bar(9)).toContain('ms-tone-error');
  });

  it('over the limit: the value stays at the maximum, the text tells the real amount', () => {
    const meter = mount(
      <UsageMeter
        usmLabel="Sent"
        usmValue={5500}
        usmLimit={5000}
        usmLocale="en-US"
      />,
    );

    expect(meter.getAttribute('aria-valuenow')).toBe('5000');
    expect(meter.getAttribute('aria-valuetext')).toBe('5,500 / 5,000');
    const bar = meter.querySelector<HTMLElement>('.ms-progress')!;
    expect(bar.style.getPropertyValue('--ms-progress-value')).toBe('1');
    expect(bar.className).toContain('ms-tone-error');
  });

  it('at zero: an empty bar; a limit of 0 is full once anything is used', () => {
    const empty = mount(
      <UsageMeter usmLabel="Sent" usmValue={0} usmLimit={5000} />,
    );
    expect(empty.getAttribute('aria-valuenow')).toBe('0');
    expect(
      empty
        .querySelector<HTMLElement>('.ms-progress')!
        .style.getPropertyValue('--ms-progress-value'),
    ).toBe('0');
    unmount();

    const noneAllowed = mount(
      <UsageMeter usmLabel="Sent" usmValue={0} usmLimit={0} />,
    );
    expect(noneAllowed.querySelector('.ms-progress')!.className).not.toContain(
      'ms-tone',
    );
    unmount();

    const overNone = mount(
      <UsageMeter usmLabel="Sent" usmValue={3} usmLimit={0} />,
    );
    expect(overNone.getAttribute('aria-valuenow')).toBe('0');
    expect(overNone.getAttribute('aria-valuemax')).toBe('0');
    const bar = overNone.querySelector<HTMLElement>('.ms-progress')!;
    expect(bar.style.getPropertyValue('--ms-progress-value')).toBe('1');
    expect(bar.className).toContain('ms-tone-error');
  });

  it('without a limit: the label and the amount only, no meter, no bar', () => {
    const usage = mount(
      <UsageMeter
        usmLabel="Sent this month"
        usmValue={1234}
        usmUnit="emails"
        usmLocale="en-US"
      />,
    );

    expect(usage.getAttribute('role')).toBeNull();
    expect(usage.getAttribute('aria-valuenow')).toBeNull();
    expect(usage.querySelector('.ms-progress')).toBeNull();
    expect(usage.textContent).toBe('Sent this month1,234 emails');
  });

  it('writes the numbers in its locale and format, or as it is told', () => {
    expect(
      mount(
        <UsageMeter
          usmLabel="Storage"
          usmValue={1234.5}
          usmLimit={5000}
          usmLocale="de-DE"
          usmFormatOptions={{ maximumFractionDigits: 0 }}
        />,
      ).getAttribute('aria-valuetext'),
    ).toBe('1.235 / 5.000');
    unmount();

    expect(
      mount(
        <UsageMeter
          usmLabel="Отримувачі"
          usmValue={12}
          usmLimit={100}
          usmGetValueText={({ value, limit }) => `${value} з ${limit}`}
        />,
      ).getAttribute('aria-valuetext'),
    ).toBe('12 з 100');
  });

  it('lets its props name it otherwise and reach the root', () => {
    const meter = mount(
      <UsageMeter
        usmLabel="Sent"
        usmValue={1}
        usmLimit={2}
        aria-labelledby="heading"
        className="my-meter"
        data-testid="usage"
      />,
    );

    expect(meter.getAttribute('aria-labelledby')).toBe('heading');
    expect(meter.className).toBe('my-meter ms-usage-meter');
    expect(meter.dataset.testid).toBe('usage');
  });
});

describe('Stat', () => {
  it('is a list of its own: the label as the term, the value and the hint describing it', () => {
    const stat = mount(
      <Stat
        sttLabel="Delivered"
        sttValue={12480}
        sttUnit="emails"
        sttHint="+4% on last week"
        sttHintTone="success"
        sttLocale="en-US"
      />,
    );

    expect(stat.tagName).toBe('DL');
    expect(stat.className).toBe('ms-stat');
    expect(
      Array.from(stat.children).map((child) => [
        child.tagName,
        child.className,
        child.textContent,
      ]),
    ).toEqual([
      ['DT', 'ms-stat__label', 'Delivered'],
      // NOTE: a space before the unit, so they aren't read as one word
      ['DD', 'ms-stat__value', '12,480 emails'],
      [
        'DD',
        'ms-stat__hint ms-stat__hint--toned ms-tone-success',
        '+4% on last week',
      ],
    ]);
    expect(stat.querySelector('.ms-stat__unit')!.textContent).toBe('emails');
  });

  it('shows text as it is, formats numbers as asked, and leaves out what it is not given', () => {
    const text = mount(<Stat sttLabel="Bounce rate" sttValue="0.4%" />);
    expect(text.children).toHaveLength(2);
    expect(at(Array.from(text.children), 1).textContent).toBe('0.4%');
    unmount();

    const percent = mount(
      <Stat
        sttLabel="Bounce rate"
        sttValue={0.0042}
        sttLocale="en-US"
        sttFormatOptions={{ style: 'percent', maximumFractionDigits: 1 }}
        sttHint="Last 30 days"
      />,
    );
    expect(percent.querySelector('.ms-stat__value')!.textContent).toBe('0.4%');
    expect(percent.querySelector('.ms-stat__hint')!.className).toBe(
      'ms-stat__hint',
    );
    unmount();

    expect(
      mount(<Stat sttLabel="Failed" sttValue={0} />).querySelector(
        '.ms-stat__value',
      )!.textContent,
    ).toBe('0');
  });
});

describe('Timeline', () => {
  it('lists the events in order: a decorative marker, the title, its time and the detail', () => {
    const list = mount(
      <Timeline aria-label="Delivery">
        <Timeline.Item
          tmlTitle="Sent"
          tmlTime="10:00:04"
          tmlDateTime="2026-12-21T10:00:04Z"
        />
        <Timeline.Item
          tmlTone="success"
          tmlTitle="Delivered"
          tmlTime="10:00:06"
          tmlDateTime={new Date('2026-12-21T10:00:06Z')}
        >
          Accepted by mx.example.com
        </Timeline.Item>
      </Timeline>,
    );

    expect(list.tagName).toBe('OL');
    expect(list.className).toBe('ms-timeline');
    expect(list.getAttribute('aria-label')).toBe('Delivery');

    const [sent, delivered] = Array.from(list.children) as HTMLElement[];
    // Neutral without a tone, the marker colored with one
    expect(sent!.className).toBe('ms-timeline__item');
    expect(delivered!.className).toBe(
      'ms-timeline__item ms-timeline__item--toned ms-tone-success',
    );

    const marker = delivered!.querySelector('.ms-timeline__marker')!;
    expect(marker.getAttribute('aria-hidden')).toBe('true');
    expect(marker.textContent).toBe('');
    expect(delivered!.querySelector('.ms-timeline__title')!.textContent).toBe(
      'Delivered',
    );
    const time = delivered!.querySelector('time')!;
    expect(time.className).toBe('ms-timeline__time');
    expect(time.getAttribute('datetime')).toBe('2026-12-21T10:00:06.000Z');
    expect(time.textContent).toBe('10:00:06');
    expect(delivered!.querySelector('.ms-timeline__detail')!.textContent).toBe(
      'Accepted by mx.example.com',
    );
    // No detail, no empty box for one
    expect(sent!.querySelector('.ms-timeline__detail')).toBeNull();
  });

  it('shows the machine time when there is no other, and no time when there is none', () => {
    const list = mount(
      <Timeline>
        <Timeline.Item tmlTitle="Queued" tmlDateTime="2026-12-21" />
        <Timeline.Item tmlTitle="Rendered" />
      </Timeline>,
    );

    const [queued, rendered] = Array.from(list.children);
    expect(queued!.querySelector('time')!.textContent).toBe('2026-12-21');
    expect(rendered!.querySelector('time')).toBeNull();
  });

  it('renders an empty list without items', () => {
    expect(html(<Timeline aria-label="Delivery" />)).toBe(
      '<ol class="ms-timeline" aria-label="Delivery"></ol>',
    );
  });
});
