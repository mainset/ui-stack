import type { Tone } from '@mainset/ui-core';
import { TIMELINE__CLASS_NAME_CONFIG, cnx, toneRecipe } from '@mainset/ui-core';
import React from 'react';

const { baseClass: TIMELINE } = TIMELINE__CLASS_NAME_CONFIG;

type TimelineProps = React.ComponentPropsWithRef<'ol'>;

/**
 * Events one under the other, in order (a message's delivery, an audit log): `Timeline.Item`s,
 * each a marker, a title, its time and an optional detail, a line from each marker to the next.
 * Name the list with an `aria-label`. For where someone is in a flow, use `Steps`.
 *
 * @example
 * <Timeline aria-label="Delivery">
 *   <Timeline.Item tmlTitle="Sent" tmlTime="10:00:04" tmlDateTime={event.sentAt} />
 *   <Timeline.Item tmlTone="success" tmlTitle="Delivered" tmlTime="10:00:06" tmlDateTime={event.deliveredAt}>
 *     Accepted by mx.example.com
 *   </Timeline.Item>
 * </Timeline>
 */
function Timeline({ className, ...props }: TimelineProps) {
  return <ol className={cnx(className, TIMELINE)} {...props} />;
}

type TimelineItemProps = Omit<React.ComponentPropsWithRef<'li'>, 'title'> & {
  /** What happened, e.g. "Delivered": the marker is decorative, the title says it */
  tmlTitle: React.ReactNode;
  /** When, as shown, e.g. "Dec 21, 10:00" (format it once, for the server and the browser alike) */
  tmlTime?: React.ReactNode;
  /** When, for machines: the `datetime` of the `time` (a `Date` becomes its ISO string) */
  tmlDateTime?: string | Date | undefined;
  /** The marker's color, e.g. `success`, `error`; neutral without one */
  tmlTone?: Tone | undefined;
};

/** An event: its `children` are the detail under the title */
function TimelineItem({
  tmlTitle,
  tmlTime,
  tmlDateTime,
  tmlTone,

  className,
  children,
  ...props
}: TimelineItemProps) {
  const dateTime =
    tmlDateTime instanceof Date ? tmlDateTime.toISOString() : tmlDateTime;

  return (
    <li
      className={cnx(
        className,
        `${TIMELINE}__item`,
        tmlTone && [`${TIMELINE}__item--toned`, toneRecipe(tmlTone)],
      )}
      {...props}
    >
      <span className={`${TIMELINE}__marker`} aria-hidden="true" />
      <div className={`${TIMELINE}__content`}>
        <p className={`${TIMELINE}__title`}>{tmlTitle}</p>
        {(tmlTime || dateTime) && (
          <time className={`${TIMELINE}__time`} dateTime={dateTime}>
            {tmlTime ?? dateTime}
          </time>
        )}
        {children && <div className={`${TIMELINE}__detail`}>{children}</div>}
      </div>
    </li>
  );
}

Timeline.Item = TimelineItem;

export { Timeline };
export type { TimelineItemProps, TimelineProps };
