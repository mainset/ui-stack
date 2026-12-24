import { Field, OneTimeCodeInput } from '@mainset/react/components';
import { Box, Grid } from '@mainset/react/elements';
import React from 'react';

import { Example } from '../Example';

const OneTimeCodeExamples = () => (
  <Example title="One-time code">
    <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
      <Field
        fldLabel="Code from your authenticator app"
        fldHint="6 digits, a new one every 30 seconds."
      >
        <OneTimeCodeInput name="totp" otcDefaultValue="482" />
      </Field>
      <Field
        fldLabel="Code from the email"
        fldError="This code has expired. Ask for a new one."
      >
        <OneTimeCodeInput otcIsSplit otcDefaultValue="730194" />
      </Field>
      <Field fldLabel="Wiederherstellungscode">
        <OneTimeCodeInput
          ctlSize="base"
          otcLength={8}
          otcCharacters="alphanumeric"
          otcIsSplit
          otcDefaultValue="9f3k2m"
        />
      </Field>
      <Field fldLabel="Disabled">
        <OneTimeCodeInput disabled otcLength={4} otcDefaultValue="7301" />
      </Field>
      <Box dir="rtl">
        <Field fldLabel="קוד אימות" fldHint="נשלח לטלפון שלך">
          <OneTimeCodeInput otcDefaultValue="4826" />
        </Field>
      </Box>
    </Grid>
  </Example>
);

export { OneTimeCodeExamples };
