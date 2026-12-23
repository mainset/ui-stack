import type { FileUploadRejection } from '@mainset/react/components';
import { Button, Field, FileUpload } from '@mainset/react/components';
import { Box, Grid, Stack } from '@mainset/react/elements';
import React from 'react';

import { Example } from '../Example';

interface UploadedFile {
  name: string;
  size: number;
  progress?: number;
  error?: string;
}

const FILES: UploadedFile[] = [
  { name: 'kontora-2026-11-backup.sql.gz', size: 48_200_000, progress: 64 },
  { name: 'redirects.csv', size: 12_400 },
  {
    name: 'Rahmenvertrag-Auftragsverarbeitung-2026-unterschrieben.pdf',
    size: 3_140_000,
    error: 'The connection was lost. Remove it and try again.',
  },
];

const REJECTION__TEXTS: Record<FileUploadRejection['reason'], string> = {
  type: 'is not a PDF',
  size: 'is larger than 5 MB',
  count: 'was not added: one contract at a time',
};

const ContractField = () => {
  const [error, setError] = React.useState<string>();

  return (
    <form>
      <Stack layGapSize="sm">
        <Field fldLabel="Signed contract" fldError={error}>
          <FileUpload
            name="contract"
            accept=".pdf"
            fluHint="PDF, up to 5 MB"
            fluMaxSize={5_000_000}
            fluOnFilesAdd={() => setError(undefined)}
            fluOnFilesReject={([rejection]) =>
              rejection &&
              setError(
                `${rejection.file.name} ${REJECTION__TEXTS[rejection.reason]}.`,
              )
            }
          />
        </Field>
        <Box>
          <Button type="reset" btnSize="sm">
            Start over
          </Button>
        </Box>
      </Stack>
    </form>
  );
};

const ImportFiles = () => {
  const [files, setFiles] = React.useState(FILES);

  return (
    <Stack layGapSize="xs">
      <Field fldLabel="Files to import">
        <FileUpload
          multiple
          fluHint="SQL, CSV or PDF, up to 1 GB each"
          fluOnFilesAdd={(added) => setFiles([...files, ...added])}
        />
      </Field>
      <FileUpload.List aria-label="Files to import">
        {files.map((file) => (
          <FileUpload.Item
            key={file.name}
            fluName={file.name}
            fluSize={file.size}
            fluProgress={file.progress}
            fluError={file.error}
            fluLocale="en"
            fluOnRemove={() => setFiles(files.filter((kept) => kept !== file))}
          />
        ))}
      </FileUpload.List>
    </Stack>
  );
};

const FileUploadExamples = () => (
  <Example title="File upload">
    <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
      <ImportFiles />
      <Stack layGapSize="base">
        <ContractField />
        <Field fldLabel="Certificate" fldError="The certificate has expired.">
          <FileUpload fluHint="PEM, with its chain" />
        </Field>
        <Field fldLabel="Disabled">
          <FileUpload disabled fluHint="Your plan has no custom certificates" />
        </Field>
        <Box dir="rtl">
          <Field fldLabel="חוזה חתום">
            <FileUpload
              fluTitle="בחרו קובץ או גררו אותו לכאן"
              fluHint="PDF עד 5 מ״ב"
            />
          </Field>
        </Box>
      </Stack>
    </Grid>
  </Example>
);

export { FileUploadExamples };
