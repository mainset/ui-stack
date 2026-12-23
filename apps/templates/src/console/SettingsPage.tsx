import { PageHeader, SettingsSection } from '@mainset/react/blocks';
import {
  Button,
  CopyField,
  Field,
  Fieldset,
  RadioCard,
  Tabs,
} from '@mainset/react/components';
import {
  Checkbox,
  Container,
  DescriptionList,
  Grid,
  Input,
  Select,
  Stack,
  Switch,
  Textarea,
} from '@mainset/react/elements';
import React from 'react';

import { AppearanceSection } from './AppearanceSection';

const DETAILS = [
  ['Created', '14 March 2025 by Olena Marchuk'],
  ['Region', 'Frankfurt (eu-central)'],
  ['Runtime', 'Node.js 26'],
  ['Plan', 'Team, renews on 1 January'],
] as const;

const SettingsPage = () => (
  <Container ctnSize="base" spcType="pv" spcScale="block" spcSize="xs">
    <Stack layGapSize="base">
      <PageHeader blPghTitle="Settings" />
      <Tabs tbsDefaultId="general">
        <Tabs.List aria-label="Settings">
          <Tabs.Trigger tbsId="general">General</Tabs.Trigger>
          <Tabs.Trigger tbsId="builds">Builds</Tabs.Trigger>
          <Tabs.Trigger tbsId="members">Members</Tabs.Trigger>
          <Tabs.Trigger tbsId="billing">Billing</Tabs.Trigger>
        </Tabs.List>
      </Tabs>

      <SettingsSection
        blStsAs="form"
        blStsTitle="Project"
        blStsLead="Shown to everyone in the workspace."
        blStsNote="Last saved on 3 December."
        blStsActions={
          <>
            <Button type="reset">Discard</Button>
            <Button type="submit" srfVariant="solid">
              Save changes
            </Button>
          </>
        }
        onSubmit={(event) => event.preventDefault()}
      >
        <Field fldLabel="Name" fldIsRequired>
          <Input name="name" defaultValue="storefront" />
        </Field>
        <Field fldLabel="Description" fldHint="Up to 200 characters.">
          <Textarea
            name="description"
            defaultValue="The shop, its basket and the checkout."
          />
        </Field>
        <Field
          fldLabel="Contact email"
          fldError="Enter an address with a domain, like team@kolvane.example"
        >
          <Input name="email" type="email" defaultValue="team@kolvane" />
        </Field>
        <CopyField cpfLabel="Project id" cpfValue="prj_4mT8vQ2xL0" />
      </SettingsSection>

      <SettingsSection
        blStsTitle="Builds"
        blStsLead="What starts a deploy, and where it runs."
      >
        <Field fldLabel="Production branch">
          <Select defaultValue="main">
            <option>main</option>
            <option>release</option>
          </Select>
        </Field>
        <Stack layGapSize="sm">
          <Switch defaultChecked>Deploy on every push</Switch>
          <Switch>Build pull requests from forks</Switch>
          <Checkbox defaultChecked>
            Cancel a build when a newer one starts
          </Checkbox>
          <Checkbox>Skip builds when only docs change</Checkbox>
        </Stack>
        <Fieldset fdsLegend="Machine" fdsHint="Applies from the next build.">
          <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="sm">
            <RadioCard
              name="machine"
              value="standard"
              rdcHint="2 CPU, 4 GB"
              defaultChecked
            >
              Standard
            </RadioCard>
            <RadioCard name="machine" value="large" rdcHint="8 CPU, 16 GB">
              Large
            </RadioCard>
          </Grid>
        </Fieldset>
      </SettingsSection>

      <AppearanceSection />

      <SettingsSection
        blStsTitle="Details"
        blStsLead="Set when the project was created."
      >
        <DescriptionList>
          {DETAILS.map(([term, description]) => (
            <DescriptionList.Item key={term} dlsTerm={term}>
              {description}
            </DescriptionList.Item>
          ))}
        </DescriptionList>
      </SettingsSection>

      <SettingsSection
        blStsTitle="Delete project"
        blStsLead="Its deploys, domains and databases go with it. This can’t be undone."
        blStsActions={<Button srfTheme="error">Delete project</Button>}
      />
    </Stack>
  </Container>
);

export { SettingsPage };
