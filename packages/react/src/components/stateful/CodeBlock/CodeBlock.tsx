'use client';

import type { CodeBlockStyleProps } from '@mainset/ui-core';
import {
  CODE_BLOCK__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

import type { CopyButtonProps } from '../CopyButton/index.mjs';
import { CopyButton } from '../CopyButton/index.mjs';

const { baseClass: CODE_BLOCK } = CODE_BLOCK__CLASS_NAME_CONFIG;

/** Whether the content of {ref}'s element is larger than it now: it scrolls */
function useIsScrollable(ref: React.RefObject<HTMLElement | null>) {
  // NOTE: `false` until measured, so the server and the first render agree
  const [isScrollable, setIsScrollable] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    // NOTE: no layout to measure where there's no observer (jsdom)
    if (!node || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() =>
      setIsScrollable(
        node.scrollWidth > node.clientWidth ||
          node.scrollHeight > node.clientHeight,
      ),
    );
    observer.observe(node);
    // The code too: other code, or its font once loaded
    if (node.firstElementChild) observer.observe(node.firstElementChild);

    return () => observer.disconnect();
  }, [ref]);

  return isScrollable;
}

type CodeBlockProps = Omit<React.ComponentPropsWithRef<'div'>, 'title'> &
  CodeBlockStyleProps &
  Pick<
    CopyButtonProps,
    'cpyLabel' | 'cpyCopiedLabel' | 'cpyFailedLabel' | 'cpyOnCopy'
  > & {
    /** The code: shown, and copied as it is */
    cdbCode: string;
    /** The same code marked up by a syntax highlighter, shown instead */
    children?: React.ReactNode;
    /** The file or the language, in a header above the code */
    cdbTitle?: React.ReactNode;
    /** Names the code for a screen reader where it has no title and scrolls @default 'Code' */
    cdbLabel?: string | undefined;
    /** @default true */
    cdbHasCopyButton?: boolean | undefined;
  };

/**
 * A block of code (a command, a file) with a copy button. Long lines scroll inside it, or wrap with
 * `cdbIsWrapped`; code that scrolls can be focused, so a keyboard scrolls it too. It highlights
 * nothing itself: give a highlighter's markup as `children`.
 *
 * @example
 * <CodeBlock cdbCode="npx kontora deploy --prod" cpyLabel="Copy the command" />
 * <CodeBlock cdbTitle="kontora.toml" cdbCode={config}>{highlight(config)}</CodeBlock>
 */
function CodeBlock({
  cdbCode,
  cdbTitle,
  cdbLabel = 'Code',
  cdbHasCopyButton = true,
  cpyLabel,
  cpyCopiedLabel,
  cpyFailedLabel,
  cpyOnCopy,

  className,
  children,
  ...props
}: CodeBlockProps) {
  const [classNames, restProps] = extractClassNamesFromProps(
    [CODE_BLOCK__CLASS_NAME_CONFIG],
    props,
  );
  const titleId = React.useId();
  const preRef = React.useRef<HTMLPreElement>(null);
  const isScrollable = useIsScrollable(preRef);

  const copyButton = cdbHasCopyButton && (
    <CopyButton
      cpyText={cdbCode}
      cpyLabel={cpyLabel}
      cpyCopiedLabel={cpyCopiedLabel}
      cpyFailedLabel={cpyFailedLabel}
      cpyOnCopy={cpyOnCopy}
      btnIsIcon
      btnSize="sm"
    />
  );

  return (
    <div className={cnx(className, classNames)} {...restProps}>
      {cdbTitle && (
        <div className={`${CODE_BLOCK}__header`}>
          <span id={titleId} className={`${CODE_BLOCK}__title`}>
            {cdbTitle}
          </span>
          {copyButton}
        </div>
      )}
      {/* NOTE: code reads left to right in an RTL section too */}
      <pre
        ref={preRef}
        dir="ltr"
        className={`${CODE_BLOCK}__pre`}
        {...(isScrollable && {
          tabIndex: 0,
          role: 'region',
          ...(cdbTitle
            ? { 'aria-labelledby': titleId }
            : { 'aria-label': cdbLabel }),
        })}
      >
        <code className={`${CODE_BLOCK}__code`} translate="no">
          {children ?? cdbCode}
        </code>
      </pre>
      {!cdbTitle && copyButton && (
        <div className={`${CODE_BLOCK}__copy`}>{copyButton}</div>
      )}
    </div>
  );
}

export { CodeBlock };
export type { CodeBlockProps };
