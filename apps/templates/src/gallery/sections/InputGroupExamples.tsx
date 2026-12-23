import { Button, Field, InputGroup } from '@mainset/react/components';
import { Box, Grid, Input, KeyboardKey } from '@mainset/react/elements';
import { Eye, EyeOff, Globe, Search } from 'lucide-react';
import React from 'react';

import { Example } from '../Example';

const PasswordField = () => {
  const [isShown, setIsShown] = React.useState(false);

  return (
    <Field fldLabel="Database password" fldHint="At least 12 characters.">
      <InputGroup
        ingEnd={
          <Button
            btnIsIcon
            btnSize="xs"
            aria-label="Show the password"
            aria-pressed={isShown}
            onClick={() => setIsShown(!isShown)}
          >
            {isShown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          </Button>
        }
      >
        <Input
          type={isShown ? 'text' : 'password'}
          autoComplete="new-password"
          defaultValue="plum-orbit-4417"
        />
      </InputGroup>
    </Field>
  );
};

const InputGroupExamples = () => (
  <Example title="Input group">
    <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
      <Field fldLabel="Search deploys">
        <InputGroup
          ingStart={<Search aria-hidden />}
          ingEnd={<KeyboardKey>/</KeyboardKey>}
        >
          <Input type="search" placeholder="Commit, branch or author" />
        </InputGroup>
      </Field>
      <Field fldLabel="Domain" fldHint="Without www, we add it for you.">
        <InputGroup ingStart="https://" ingOnClear={() => undefined}>
          <Input name="domain" defaultValue="shop.kolvane.example" />
        </InputGroup>
      </Field>
      <Field fldLabel="Monthly spending limit" fldIsRequired>
        <InputGroup ingEnd="EUR">
          <Input inputMode="decimal" defaultValue="250.00" />
        </InputGroup>
      </Field>
      <PasswordField />
      <Field
        fldLabel="Preview domain"
        fldError="This domain belongs to another project."
      >
        <InputGroup
          ingStart={<Globe aria-hidden />}
          ingEnd=".kolvane.example"
          ingOnClear={() => undefined}
        >
          <Input defaultValue="billing" />
        </InputGroup>
      </Field>
      <Field fldLabel="Bandbreite pro Monat und Umgebung (inklusive Vorschau)">
        <InputGroup ingEnd="Gigabyte pro Monat">
          <Input inputMode="numeric" defaultValue="500" />
        </InputGroup>
      </Field>
      <Field fldLabel="Disabled">
        <InputGroup ingStart="https://">
          <Input disabled defaultValue="status.kolvane.example" />
        </InputGroup>
      </Field>
      <Field fldLabel="Read-only">
        <InputGroup ingStart={<Globe aria-hidden />} ingEnd=".kolvane.example">
          <Input readOnly defaultValue="kolvane-api-production" />
        </InputGroup>
      </Field>
      <Box>
        <InputGroup ctlSize="sm" ingStart={<Search aria-hidden />}>
          <Input aria-label="Search, small" placeholder="Small" />
        </InputGroup>
      </Box>
      <Box dir="rtl">
        <InputGroup
          ctlSize="lg"
          ingStart={<Search aria-hidden />}
          ingEnd="₪"
          ingOnClear={() => undefined}
        >
          <Input aria-label="סכום" defaultValue="1,250" />
        </InputGroup>
      </Box>
    </Grid>
  </Example>
);

export { InputGroupExamples };
