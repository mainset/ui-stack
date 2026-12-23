import { Field, NumberInput } from '@mainset/react/components';
import { Box, Grid } from '@mainset/react/elements';
import React from 'react';

import { Example } from '../Example';

const NumberInputExamples = () => (
  <Example title="Number input">
    <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
      <Field fldLabel="Replicas" fldHint="From 1 to 10.">
        <NumberInput
          name="replicas"
          nmbLocale="en"
          nmbDefaultValue={2}
          nmbMin={1}
          nmbMax={10}
        />
      </Field>
      <Field fldLabel="Monatliches Ausgabenlimit für alle Umgebungen">
        <NumberInput
          name="limit"
          nmbLocale="de"
          nmbDefaultValue={1250}
          nmbMin={0}
          nmbStep={50}
          nmbFormatOptions={{ style: 'currency', currency: 'EUR' }}
        />
      </Field>
      <Field fldLabel="Storage" fldError="Your plan includes 500 GB.">
        <NumberInput
          nmbLocale="en"
          nmbDefaultValue={640}
          nmbMin={10}
          nmbStep={10}
          nmbFormatOptions={{ style: 'unit', unit: 'gigabyte' }}
        />
      </Field>
      <Field fldLabel="Idle timeout, minutes">
        <NumberInput nmbLocale="en" nmbMin={0} placeholder="Never" />
      </Field>
      <Field fldLabel="Disabled">
        <NumberInput nmbLocale="en" nmbDefaultValue={4} disabled />
      </Field>
      <Field fldLabel="Read-only">
        <NumberInput nmbLocale="en" nmbDefaultValue={4} readOnly />
      </Field>
      <Box dir="rtl">
        <Field fldLabel="עותקים">
          <NumberInput nmbLocale="he" nmbDefaultValue={3} nmbMin={1} />
        </Field>
      </Box>
    </Grid>
  </Example>
);

export { NumberInputExamples };
