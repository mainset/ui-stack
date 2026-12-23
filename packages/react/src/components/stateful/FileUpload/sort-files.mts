/** Not one of the `accept`ed types; larger than allowed; one too many for a single-file input */
type FileUploadRejectionReason = 'type' | 'size' | 'count';

interface FileUploadRejection {
  file: File;
  reason: FileUploadRejectionReason;
}

/** Whether {file} fits an `accept` attribute: `.pdf`, `image/*`, `application/pdf` */
function isAccepted({ name, type }: File, accept: string | undefined) {
  const tokens = (accept ?? '')
    .toLowerCase()
    .split(',')
    .map((token) => token.trim())
    .filter(Boolean);

  return (
    !tokens.length ||
    tokens.some((token) => {
      if (token.startsWith('.')) return name.toLowerCase().endsWith(token);
      if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
      return type === token;
    })
  );
}

/**
 * Checks the files a person gave: a browser's file dialog can be told to show all of them, and a
 * drop isn't checked at all
 */
function sortFiles(
  files: File[],
  {
    accept,
    maxSize = Infinity,
    isMultiple = false,
  }: {
    accept?: string | undefined;
    maxSize?: number | undefined;
    isMultiple?: boolean | undefined;
  },
) {
  const accepted: File[] = [];
  const rejections: FileUploadRejection[] = [];

  files.forEach((file) => {
    if (!isAccepted(file, accept)) rejections.push({ file, reason: 'type' });
    else if (file.size > maxSize) rejections.push({ file, reason: 'size' });
    else if (!isMultiple && accepted.length)
      rejections.push({ file, reason: 'count' });
    else accepted.push(file);
  });

  return { accepted, rejections };
}

export { sortFiles };
export type { FileUploadRejection, FileUploadRejectionReason };
