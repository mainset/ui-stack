import { CopyField, Field, Fieldset } from '@mainset/react/components';
import {
  Checkbox,
  Grid,
  Input,
  Radio,
  Select,
  Slider,
  Stack,
  Switch,
  Textarea,
} from '@mainset/react/elements';
import React from 'react';

import { Example } from '../Example';
import { DatePickerExamples } from './DatePickerExamples';
import { FileUploadExamples } from './FileUploadExamples';
import { InputGroupExamples } from './InputGroupExamples';
import { NumberInputExamples } from './NumberInputExamples';
import { OneTimeCodeExamples } from './OneTimeCodeExamples';

const FormsSection = () => {
  const [volume, setVolume] = React.useState(60);

  return (
    <Stack layGapSize="lg">
      <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
        <Field fldLabel="Name" fldHint="As on the invoice.">
          <Input defaultValue="Kolvane sp. z o.o." />
        </Field>
        <Field fldLabel="VAT number" fldIsRequired>
          <Input placeholder="PL 000 000 00 00" />
        </Field>
        <Field fldLabel="Email" fldError="This address has no domain.">
          <Input type="email" defaultValue="accounts@" />
        </Field>
        <Field fldLabel="Country">
          <Select defaultValue="pl">
            <option value="pl">Poland</option>
            <option value="ua">Ukraine</option>
          </Select>
        </Field>
        <Field fldLabel="Disabled">
          <Input disabled defaultValue="Not yours to change" />
        </Field>
        <Field fldLabel="Read-only">
          <Input readOnly defaultValue="inv_2026_0412" />
        </Field>
        <Field fldLabel="Note">
          <Textarea placeholder="Shown at the bottom of the invoice" />
        </Field>
        <CopyField
          cpfLabel="Webhook URL"
          cpfValue="https://api.kolvane.example/hooks"
        />
      </Grid>
      <InputGroupExamples />
      <NumberInputExamples />
      <OneTimeCodeExamples />
      <DatePickerExamples />
      <FileUploadExamples />
      <Example title="Choices">
        <Grid grdColumns={{ base: 1, sm: 3 }} layGapSize="base">
          <Stack layGapSize="sm">
            <Checkbox defaultChecked>Email me a copy</Checkbox>
            <Checkbox>Attach the timesheet</Checkbox>
            <Checkbox chkIsIndeterminate>All reminders</Checkbox>
            <Checkbox disabled>Print (disabled)</Checkbox>
          </Stack>
          <Stack layGapSize="sm">
            <Radio name="terms" defaultChecked>
              Due in 14 days
            </Radio>
            <Radio name="terms">Due in 30 days</Radio>
            <Radio name="terms" disabled>
              On receipt (disabled)
            </Radio>
          </Stack>
          <Stack layGapSize="sm">
            <Switch defaultChecked>Reminders</Switch>
            <Switch>Late fees</Switch>
            <Switch disabled>Auto-send (disabled)</Switch>
          </Stack>
        </Grid>
      </Example>
      <Example title="Fieldset">
        <Grid grdColumns={{ base: 1, sm: 3 }} layGapSize="base">
          <Fieldset
            fdsLegend="Notify me about"
            fdsHint="Sent to the owner of the project."
          >
            <Checkbox name="topics" value="deploys" defaultChecked>
              Failed deploys
            </Checkbox>
            <Checkbox name="topics" value="usage">
              Usage above 80% of the plan
            </Checkbox>
            <Checkbox name="topics" value="billing">
              Invoices
            </Checkbox>
          </Fieldset>
          <Fieldset
            fdsLegend="Region"
            fdsError="Choose where the database runs."
            fdsIsRequired
          >
            <Radio name="region" value="fra" required>
              Frankfurt
            </Radio>
            <Radio name="region" value="waw">
              Warsaw
            </Radio>
          </Fieldset>
          <Fieldset
            fdsLegend="Datensicherung und Aufbewahrungsfristen"
            disabled
          >
            <Radio name="backup" defaultChecked>
              Täglich, 30 Tage aufbewahrt
            </Radio>
            <Radio name="backup">
              Stündlich, mit Wiederherstellung zu jedem Zeitpunkt
            </Radio>
          </Fieldset>
        </Grid>
      </Example>
      <Example title="Slider">
        <Slider
          aria-label="Volume"
          value={volume}
          onChange={(event) => setVolume(event.target.valueAsNumber)}
        />
      </Example>
    </Stack>
  );
};

export { FormsSection };
