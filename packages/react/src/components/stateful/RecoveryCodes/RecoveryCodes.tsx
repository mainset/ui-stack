'use client';

import { CODE_LIST__CLASS_NAME_CONFIG } from '@mainset/ui-core';
import React from 'react';

import { Cluster, Stack } from '../../../elements/Stack/index.mjs';
import { Button } from '../../stateless/Button/index.mjs';
import type { CopyButtonProps } from '../CopyButton/index.mjs';
import { CopyButton } from '../CopyButton/index.mjs';

const { baseClass: CODE_LIST } = CODE_LIST__CLASS_NAME_CONFIG;

type RecoveryCodesProps = Omit<React.ComponentPropsWithRef<'div'>, 'children'> &
  Pick<CopyButtonProps, 'cpyCopiedLabel' | 'cpyFailedLabel' | 'cpyOnCopy'> & {
    /** The codes, in order */
    rccCodes: readonly string[];
    /** The list's accessible name @default 'Recovery codes' */
    rccLabel?: string | undefined;
    /** The downloaded file's name @default 'recovery-codes.txt' */
    rccFileName?: string | undefined;
    /** Lines above the codes in the file: whose codes they are, that each works once */
    rccFileIntro?: string | undefined;
    /** @default 'Download' */
    rccDownloadLabel?: string | undefined;
    /** After the download started — e.g. to let the person go on */
    rccOnDownload?: (() => void) | undefined;
    /** @default 'Copy all' */
    cpyLabel?: string | undefined;
  };

const DOWNLOAD_ICON = (
  <svg
    viewBox="0 0 16 16"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />
  </svg>
);

/** The file: the intro (if any), a blank line, then one code per line; CRLF opens everywhere */
const toFileText = (codes: readonly string[], intro: string | undefined) =>
  [...(intro ? [intro, ''] : []), ...codes, ''].join('\r\n');

/**
 * Codes to keep somewhere safe, shown once (recovery codes, backup codes): a numbered mono grid
 * (`ms-code-list`), "Copy all" and "Download" as a `.txt`. The file is made in the page (a
 * `Blob`): the codes never leave it for a server or a URL anyone else can open.
 *
 * @example
 * <RecoveryCodes
 *   rccCodes={codes}
 *   rccFileName="mainset-recovery-codes.txt"
 *   rccFileIntro={`mainset recovery codes for ${email}. Each works once.`}
 * />
 */
function RecoveryCodes({
  rccCodes,
  rccLabel = 'Recovery codes',
  rccFileName = 'recovery-codes.txt',
  rccFileIntro,
  rccDownloadLabel = 'Download',
  rccOnDownload,
  cpyLabel = 'Copy all',
  cpyCopiedLabel,
  cpyFailedLabel,
  cpyOnCopy,

  ...props
}: RecoveryCodesProps) {
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([toFileText(rccCodes, rccFileIntro)], {
        type: 'text/plain;charset=utf-8',
      }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = rccFileName;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    // NOTE: not right away: some browsers read the blob only after the click has returned
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    rccOnDownload?.();
  };

  return (
    <Stack layGapSize="sm" {...props}>
      <ol className={CODE_LIST} aria-label={rccLabel}>
        {rccCodes.map((code) => (
          <li key={code} className={`${CODE_LIST}__item`}>
            <code translate="no">{code}</code>
          </li>
        ))}
      </ol>
      <Cluster layGapSize="sm">
        <CopyButton
          cpyText={rccCodes.join('\n')}
          cpyLabel={cpyLabel}
          cpyCopiedLabel={cpyCopiedLabel}
          cpyFailedLabel={cpyFailedLabel}
          cpyOnCopy={cpyOnCopy}
          btnSize="sm"
          srfVariant="outlined"
        />
        <Button
          type="button"
          btnSize="sm"
          srfVariant="outlined"
          btnIconStart={DOWNLOAD_ICON}
          onClick={download}
        >
          {rccDownloadLabel}
        </Button>
      </Cluster>
    </Stack>
  );
}

export { RecoveryCodes };
export type { RecoveryCodesProps };
