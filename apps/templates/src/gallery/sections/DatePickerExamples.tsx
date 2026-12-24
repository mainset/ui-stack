import type { DateRange } from '@mainset/react/components';
import { Calendar, DatePicker, Field } from '@mainset/react/components';
import { Box, Cluster, Grid } from '@mainset/react/elements';
import React from 'react';

import { Example } from '../Example';

const PERIOD__PRESETS = [
  { label: 'Last 7 days', value: { start: '2026-12-17', end: '2026-12-23' } },
  { label: 'Last 30 days', value: { start: '2026-11-24', end: '2026-12-23' } },
  { label: 'This month', value: { start: '2026-12-01', end: '2026-12-31' } },
  { label: 'Last month', value: { start: '2026-11-01', end: '2026-11-30' } },
  { label: 'This year', value: { start: '2026-01-01', end: '2026-12-31' } },
];

// Maintenance runs on workdays
const isWeekend = (date: string) =>
  [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay());

const DatePickerExamples = () => {
  const [period, setPeriod] = React.useState<DateRange | null>({
    start: '2026-12-12',
    end: '2026-12-22',
  });

  return (
    <>
      <Example title="Date picker">
        <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
          <Field fldLabel="Due date" fldHint="Two weeks after the invoice.">
            <DatePicker
              name="due"
              dtpLocale="en-GB"
              dtpDefaultValue="2026-12-29"
              dtpMin="2026-12-15"
            />
          </Field>
          <Field fldLabel="Billing period">
            <DatePicker
              dtpMode="range"
              name="from"
              dtpEndName="to"
              dtpLocale="en-US"
              dtpDefaultValue={{ start: '2026-11-24', end: '2026-12-23' }}
              dtpPresets={PERIOD__PRESETS}
            />
          </Field>
          <Field fldLabel="Vertragsbeginn der Auftragsverarbeitung">
            <DatePicker
              name="start"
              dtpLocale="de"
              dtpLabels={{
                choose: 'Datum wählen',
                previousMonth: 'Voriger Monat',
                nextMonth: 'Nächster Monat',
                day: 'TT',
                year: 'JJJJ',
              }}
            />
          </Field>
          <Field fldLabel="Maintenance" fldError="Someone else has this day.">
            <DatePicker
              dtpLocale="en-GB"
              dtpDefaultValue="2027-01-06"
              dtpIsDateDisabled={isWeekend}
            />
          </Field>
          <Field fldLabel="Disabled">
            <DatePicker dtpLocale="en" dtpDefaultValue="2026-12-23" disabled />
          </Field>
          <Field fldLabel="Read-only">
            <DatePicker dtpLocale="en" dtpDefaultValue="2026-12-23" readOnly />
          </Field>
          <Box dir="rtl">
            <Field fldLabel="תקופת החיוב">
              <DatePicker
                dtpMode="range"
                dtpLocale="he"
                dtpDefaultValue={{ start: '2026-12-10', end: '2026-12-22' }}
                dtpLabels={{ choose: 'בחירת תאריכים' }}
              />
            </Field>
          </Box>
        </Grid>
      </Example>
      <Example title="Calendar">
        <Cluster layGapSize="lg">
          <Calendar
            aria-label="Maintenance day"
            calLocale="en-US"
            calDefaultValue="2026-12-16"
            calIsDateDisabled={isWeekend}
          />
          <Calendar
            aria-label="Reporting period"
            calMode="range"
            calLocale="uk"
            calValue={period}
            calOnValueChange={setPeriod}
          />
          <Box dir="rtl">
            <Calendar
              aria-label="תקופה"
              calMode="range"
              calLocale="he"
              calDefaultValue={{ start: '2026-12-11', end: '2026-12-22' }}
            />
          </Box>
        </Cluster>
      </Example>
    </>
  );
};

export { DatePickerExamples };
