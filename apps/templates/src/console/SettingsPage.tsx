import { Button, CopyField, Field, Tabs } from '@mainset/react/components';
import {
  CardBasic,
  Checkbox,
  Container,
  HStack,
  Heading,
  Input,
  Radio,
  Select,
  Stack,
  Switch,
  TextSection,
  Textarea,
} from '@mainset/react/elements';
import React from 'react';

const DETAILS = [
  ['Created', '14 March 2025 by Olena Marchuk'],
  ['Region', 'Frankfurt (eu-central)'],
  ['Runtime', 'Node.js 26'],
  ['Plan', 'Team, renews on 1 January'],
] as const;

const SettingsSection = ({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: React.ReactNode;
}) => (
  <CardBasic srfAs="section">
    <Stack layGapSize="base">
      <Stack layGapSize="xs">
        <Heading hAs="h2" txtSize="base">
          {title}
        </Heading>
        <TextSection txtAs="p" txtSize="sm" txtColor="muted">
          {lead}
        </TextSection>
      </Stack>
      {children}
    </Stack>
  </CardBasic>
);

const SettingsPage = () => (
  <Container ctnSize="base" spcType="pv" spcScale="block" spcSize="xs">
    <Stack layGapSize="base">
      <Heading hAs="h1">Settings</Heading>
      <Tabs tbsDefaultId="general">
        <Tabs.List aria-label="Settings">
          <Tabs.Trigger tbsId="general">General</Tabs.Trigger>
          <Tabs.Trigger tbsId="builds">Builds</Tabs.Trigger>
          <Tabs.Trigger tbsId="members">Members</Tabs.Trigger>
          <Tabs.Trigger tbsId="billing">Billing</Tabs.Trigger>
        </Tabs.List>
      </Tabs>

      <SettingsSection
        title="Project"
        lead="Shown to everyone in the workspace."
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
          fldError="Enter an address with a domain, like team@kontora.eu"
        >
          <Input name="email" type="email" defaultValue="team@kontora" />
        </Field>
        <CopyField cpfLabel="Project id" cpfValue="prj_4mT8vQ2xL0" />
        <HStack layGapSize="sm">
          <Button srfVariant="solid">Save changes</Button>
          <Button>Discard</Button>
        </HStack>
      </SettingsSection>

      <SettingsSection
        title="Builds"
        lead="What starts a deploy, and where it runs."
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
        <Stack layGapSize="sm" role="radiogroup" aria-label="Machine">
          <Radio name="machine" defaultChecked>
            Standard, 2 CPU and 4 GB
          </Radio>
          <Radio name="machine">Large, 8 CPU and 16 GB</Radio>
        </Stack>
      </SettingsSection>

      <SettingsSection title="Details" lead="Set when the project was created.">
        <Stack layGapSize="sm">
          {DETAILS.map(([term, description]) => (
            <HStack key={term} layJustify="space-between">
              <TextSection txtSize="sm" txtColor="muted">
                {term}
              </TextSection>
              <TextSection txtSize="sm">{description}</TextSection>
            </HStack>
          ))}
        </Stack>
      </SettingsSection>

      <SettingsSection
        title="Delete project"
        lead="Its deploys, domains and databases go with it. This can’t be undone."
      >
        <HStack>
          <Button srfTheme="error">Delete project</Button>
        </HStack>
      </SettingsSection>
    </Stack>
  </Container>
);

export { SettingsPage };
