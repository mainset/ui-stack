'use client';

import { FILE_UPLOAD__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import { Progress } from '../../../elements/Progress/index.mjs';
import { mergeRefs } from '../../../elements/utils/index.mjs';
import { CloseButton } from '../../stateless/CloseButton/index.mjs';
import { useFormReset } from '../utils/use-form-reset.mjs';
import { formatFileSize } from './format-file-size.mjs';
import type { FileUploadRejection } from './sort-files.mjs';
import { sortFiles } from './sort-files.mjs';

const { baseClass: FILE_UPLOAD } = FILE_UPLOAD__CLASS_NAME_CONFIG;

type FileUploadProps = Omit<
  React.ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'title' | 'children'
> & {
  /** @default 'Choose a file or drop it here', in the plural with `multiple` */
  fluTitle?: React.ReactNode;
  /** What fits: "PNG or PDF, up to 5 MB" */
  fluHint?: React.ReactNode;
  /** The largest file taken, in bytes */
  fluMaxSize?: number | undefined;
  /** Files chosen or dropped that fit `accept` and {fluMaxSize} */
  fluOnFilesAdd?: ((files: File[]) => void) | undefined;
  /** The ones that don't, and why: say it, e.g. in the `fldError` of the `Field` around */
  fluOnFilesReject?: ((rejections: FileUploadRejection[]) => void) | undefined;
};

/** Puts {files} into a native file input, in place of those it had */
function setInputFiles(input: HTMLInputElement, files: File[]) {
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
}

/**
 * Choose files, or drop them on it: a native `<input type="file">` (`accept`, `multiple`,
 * `required`) under a label. With a `name` the input keeps the files, names them in the zone and
 * submits them with its form. Without one they're the app's: it gets them from `fluOnFilesAdd`,
 * uploads them, and shows them as `FileUpload.Item`s.
 *
 * @example
 * <Field fldLabel="Signed contract" fldError={error}>
 *   <FileUpload name="contract" accept=".pdf" fluHint="PDF, up to 5 MB" fluMaxSize={5e6} />
 * </Field>
 */
function FileUploadRoot({
  fluTitle,
  fluHint,
  fluMaxSize,
  fluOnFilesAdd,
  fluOnFilesReject,

  accept,
  multiple,
  name,
  disabled,
  className,
  style,
  onDragOver,
  onDragLeave,
  onDrop,
  ref,
  ...props
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const setInputRef = React.useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const [isDragging, setIsDragging] = React.useState(false);
  const [keptFileNames, setKeptFileNames] = React.useState<string[]>([]);

  useFormReset(inputRef, () => setKeptFileNames([]));

  const takeFiles = (input: HTMLInputElement, files: FileList) => {
    const { accepted, rejections } = sortFiles([...files], {
      accept,
      maxSize: fluMaxSize,
      isMultiple: multiple,
    });

    // NOTE: emptied when the app holds the files, so choosing the same one again is a change
    if (!name) input.value = '';
    else if (files !== input.files || rejections.length)
      setInputFiles(input, accepted);

    setKeptFileNames(name ? accepted.map((file) => file.name) : []);
    if (accepted.length) fluOnFilesAdd?.(accepted);
    if (rejections.length) fluOnFilesReject?.(rejections);
  };

  return (
    <label
      className={cnx(className, FILE_UPLOAD)}
      data-dragging={isDragging ? '' : undefined}
      style={style}
    >
      <input
        {...props}
        ref={setInputRef}
        type="file"
        // NOTE: or browsers show "No file chosen" as a tooltip over the whole zone
        title=""
        className={`${FILE_UPLOAD}__input`}
        accept={accept}
        multiple={multiple}
        name={name}
        disabled={disabled}
        onChange={(event) => {
          if (event.target.files) takeFiles(event.target, event.target.files);
        }}
        onDragOver={(event) => {
          onDragOver?.(event);
          if (!event.dataTransfer.types.includes('Files')) return;

          // NOTE: prevented, or the browser keeps the drop to itself
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          onDragLeave?.(event);
          setIsDragging(false);
        }}
        onDrop={(event) => {
          onDrop?.(event);
          setIsDragging(false);
          if (event.defaultPrevented) return;

          // NOTE: the browser's own drop (without script) skips `accept` and what's one too many
          event.preventDefault();
          takeFiles(event.currentTarget, event.dataTransfer.files);
        }}
      />
      <span className={`${FILE_UPLOAD}__frame`} />
      <svg
        className={`${FILE_UPLOAD}__icon`}
        viewBox="0 0 20 20"
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 12.5v-8M6.75 7.25 10 4l3.25 3.25M4 12.5v2A1.5 1.5 0 0 0 5.5 16h9a1.5 1.5 0 0 0 1.5-1.5v-2" />
      </svg>
      <span className={`${FILE_UPLOAD}__text`}>
        <span className={`${FILE_UPLOAD}__title`}>
          {fluTitle ??
            (multiple
              ? 'Choose files or drop them here'
              : 'Choose a file or drop it here')}
        </span>
        {fluHint && <span className={`${FILE_UPLOAD}__hint`}>{fluHint}</span>}
        {keptFileNames.length > 0 && (
          // NOTE: hidden: a file input tells its files itself
          <span className={`${FILE_UPLOAD}__files`} aria-hidden="true">
            {keptFileNames.join(', ')}
          </span>
        )}
      </span>
    </label>
  );
}

type FileUploadListProps = React.ComponentPropsWithRef<'ul'>;

/** The files the app holds, under the zone; name it with `aria-label` */
function FileUploadList({ className, ...props }: FileUploadListProps) {
  return (
    // NOTE: Safari drops the list semantics of a `list-style: none` list without the role
    <ul
      role="list"
      className={cnx(className, `${FILE_UPLOAD}__list`)}
      {...props}
    />
  );
}

type FileUploadItemProps = Omit<
  React.ComponentPropsWithRef<'li'>,
  'children'
> & {
  fluName: string;
  /** In bytes; written in {fluLocale} */
  fluSize?: number | undefined;
  /** How much is uploaded, 0–100; leave it out once it's done */
  fluProgress?: number | undefined;
  /** Why it failed; it takes the place of the progress */
  fluError?: React.ReactNode;
  /** Adds a × that calls this */
  fluOnRemove?: (() => void) | undefined;
  /** The × reads "Remove contract.pdf" to a screen reader @default 'Remove' */
  fluRemoveLabel?: string | undefined;
  /**
   * The locale of the size and the progress. Give the page's language: the default is the
   * runtime's, which may differ between the server and the browser
   */
  fluLocale?: string | undefined;
};

/** One file: its name, size, and progress while it uploads */
function FileUploadItem({
  fluName,
  fluSize,
  fluProgress,
  fluError,
  fluOnRemove,
  fluRemoveLabel = 'Remove',
  fluLocale,

  className,
  ...props
}: FileUploadItemProps) {
  const itemId = React.useId();
  const nameId = `${itemId}-name`;
  const removeId = `${itemId}-remove`;
  const progress = fluError ? undefined : fluProgress;
  const meta = [
    fluSize !== undefined && formatFileSize(fluSize, fluLocale),
    progress !== undefined &&
      new Intl.NumberFormat(fluLocale, { style: 'percent' }).format(
        progress / 100,
      ),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <li className={cnx(className, `${FILE_UPLOAD}__item`)} {...props}>
      <span id={nameId} className={`${FILE_UPLOAD}__name`} title={fluName}>
        {fluName}
      </span>
      <span className={`${FILE_UPLOAD}__meta`}>{meta}</span>
      {fluOnRemove && (
        <CloseButton
          id={removeId}
          btnSize="xs"
          aria-label={fluRemoveLabel}
          aria-labelledby={`${removeId} ${nameId}`}
          onClick={() => fluOnRemove()}
        />
      )}
      {progress !== undefined && (
        <Progress prgSize="sm" prgValue={progress} aria-labelledby={nameId} />
      )}
      {fluError && (
        <span className={`${FILE_UPLOAD}__error`} role="alert">
          {fluError}
        </span>
      )}
    </li>
  );
}

const FileUpload = Object.assign(FileUploadRoot, {
  List: FileUploadList,
  Item: FileUploadItem,
});

export { FileUpload };
export type { FileUploadItemProps, FileUploadListProps, FileUploadProps };
