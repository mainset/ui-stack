import type { HtmlPreviewStyleProps } from '@mainset/ui-core';
import { HTML_PREVIEW__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import { splitStyleProps } from '../../../elements/utils/index.mjs';

const { baseClass: HTML_PREVIEW } = HTML_PREVIEW__CLASS_NAME_CONFIG;

type HtmlPreviewProps = Omit<React.ComponentPropsWithRef<'div'>, 'children'> &
  HtmlPreviewStyleProps & {
    /** The HTML to show, as it is (an email body): it's never run, nor put in this page */
    hpvHtml: string;
    /** The frame's accessible name, e.g. "Email preview: Welcome to Acme" @default 'Preview' */
    hpvTitle?: string | undefined;
    /**
     * The frame's height (a number is in px): it doesn't grow with the HTML, which scrolls
     * inside it @default 600px (`--ms-html-preview-height`)
     */
    hpvHeight?: number | string | undefined;
    /**
     * Loads `https:` images too. Off by default: a remote image tells its sender that the
     * message was opened, and when (a tracking pixel)
     */
    hpvAllowRemoteImages?: boolean | undefined;
  };

/** What the shown document may load: inline styles and `data:` images, nothing else by default */
const contentSecurityPolicy = (allowRemoteImages: boolean) =>
  [
    "default-src 'none'",
    "style-src 'unsafe-inline'",
    allowRemoteImages ? 'img-src data: https:' : 'img-src data:',
    "form-action 'none'",
    "base-uri 'none'",
  ].join('; ');

/**
 * The document of the frame: the policy is the first element of a `<head>` of its own, and the
 * HTML goes into the `<body>` after it, as it is. So nothing in the HTML is parsed before the
 * policy: a `<head>` or a `<meta>` in it lands in the body, where a policy `meta` does nothing
 * (and a second policy could only forbid more). No `allow-popups` in the sandbox, so with
 * `target="_blank"` its links don't open.
 */
const toSrcDoc = (html: string, allowRemoteImages: boolean) =>
  '<!DOCTYPE html><html><head>' +
  `<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy(allowRemoteImages)}">` +
  '<meta name="referrer" content="no-referrer">' +
  // No DNS lookups ahead of time either: the policy doesn't cover them, and a
  // per-message host would tell its sender the preview was opened.
  '<meta http-equiv="x-dns-prefetch-control" content="off">' +
  '<base target="_blank">' +
  `</head><body>${html}</body></html>`;

/**
 * HTML nobody vetted (an email body), shown safely: in a sandboxed `iframe` (`sandbox=""`: no
 * scripts, forms, popups or navigating the page, an origin of its own) whose document forbids
 * every resource but inline styles and `data:` images, so opening the preview tells no tracking
 * pixel anything (`hpvAllowRemoteImages` lets `https:` images in). The frame has a fixed height
 * (`hpvHeight`) and scrolls: a sandboxed frame of another origin can't be measured from the page.
 * `hpvViewport` makes it a phone's width.
 *
 * @example <HtmlPreview hpvHtml={message.html} hpvTitle={`Email preview: ${message.subject}`} />
 */
function HtmlPreview({
  hpvHtml,
  hpvTitle = 'Preview',
  hpvHeight,
  hpvAllowRemoteImages = false,

  className,
  ...props
}: HtmlPreviewProps) {
  const [classNames, divProps, style] = splitStyleProps(
    [HTML_PREVIEW__CLASS_NAME_CONFIG],
    props,
  );

  return (
    <div
      className={cnx(className, classNames)}
      style={
        hpvHeight === undefined
          ? style
          : ({
              '--ms-html-preview-height':
                typeof hpvHeight === 'number' ? `${hpvHeight}px` : hpvHeight,
              ...style,
            } as React.CSSProperties)
      }
      {...divProps}
    >
      {/* NOTE: never relax the sandbox: with `allow-scripts` and `allow-same-origin` together,
          the HTML could remove the sandbox itself */}
      <iframe
        className={`${HTML_PREVIEW}__frame`}
        title={hpvTitle}
        sandbox=""
        referrerPolicy="no-referrer"
        loading="lazy"
        srcDoc={toSrcDoc(hpvHtml, hpvAllowRemoteImages)}
      />
    </div>
  );
}

export { HtmlPreview };
export type { HtmlPreviewProps };
