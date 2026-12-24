import {
  Button,
  ButtonGroup,
  CopyButton,
  Menu,
  SegmentedControl,
} from '@mainset/react/components';
import { Badge, Cluster, Stack } from '@mainset/react/elements';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Settings,
} from 'lucide-react';
import React from 'react';

import { Example } from '../Example';

const SIZES = ['xs', 'sm', 'base', 'lg', 'xl'] as const;
const VARIANTS = ['solid', 'soft', 'outlined', 'ghost'] as const;
const TONES = [
  'primary',
  'base',
  'success',
  'warning',
  'error',
  'info',
] as const;

/** An action and the menu of its variants */
const SplitButton = ({ srfVariant }: { srfVariant?: 'solid' }) => (
  <ButtonGroup aria-label="Deploy">
    <Button srfVariant={srfVariant}>Deploy</Button>
    <Menu mnuAlign="end">
      <Menu.Trigger>
        <Button
          srfVariant={srfVariant}
          btnIsIcon
          aria-label={
            srfVariant ? 'More ways to deploy' : 'More ways to deploy, plain'
          }
        >
          <ChevronDown aria-hidden />
        </Button>
      </Menu.Trigger>
      <Menu.List>
        <Menu.Item>Deploy without the cache</Menu.Item>
        <Menu.Item>Deploy to a preview</Menu.Item>
        <Menu.Item>Schedule for tonight</Menu.Item>
      </Menu.List>
    </Menu>
  </ButtonGroup>
);

const ActionsSection = () => {
  const [period, setPeriod] = React.useState('week');

  return (
    <Stack layGapSize="lg">
      <Example title="Plain, and the main action">
        <Cluster layGapSize="sm">
          <Button srfVariant="solid">Save changes</Button>
          <Button>Cancel</Button>
          <Button btnIconStart={<Plus aria-hidden />}>Add a domain</Button>
          <Button btnIconEnd={<ArrowRight aria-hidden />}>Continue</Button>
          <Button srfTheme="error">Delete</Button>
          <Button btnIsDisabled>Disabled</Button>
          <Button srfVariant="solid" btnIsDisabled>
            Disabled
          </Button>
          <Button btnIsPending>Saving</Button>
          <Button srfVariant="solid" btnIsPending>
            Save changes
          </Button>
        </Cluster>
      </Example>
      <Example title="Icon only">
        <Cluster layGapSize="sm">
          <Button btnIsIcon aria-label="Settings">
            <Settings aria-hidden />
          </Button>
          <Button
            btnIsIcon
            srfVariant="ghost"
            srfTheme="base"
            aria-label="Alerts"
          >
            <Bell aria-hidden />
          </Button>
          <Button btnIsIcon srfVariant="solid" aria-label="Add">
            <Plus aria-hidden />
          </Button>
          <CopyButton cpyText="sample" btnIsIcon />
          <CopyButton cpyText="sample" />
        </Cluster>
      </Example>
      <Example title="Button group">
        <Cluster layGapSize="sm">
          <ButtonGroup aria-label="Release dpl_7Lx9">
            <Button>View logs</Button>
            <Button>Compare</Button>
            <Button srfTheme="error">Roll back</Button>
          </ButtonGroup>
          <SplitButton srfVariant="solid" />
          <SplitButton />
          <ButtonGroup aria-label="Week">
            <Button btnIsIcon aria-label="Previous week">
              <ChevronLeft aria-hidden />
            </Button>
            <Button>Today</Button>
            <Button btnIsIcon aria-label="Next week" btnIsDisabled>
              <ChevronRight aria-hidden />
            </Button>
          </ButtonGroup>
        </Cluster>
        <Cluster layGapSize="sm" layAlign="flex-start">
          <ButtonGroup aria-label="Bereitstellung" lang="de">
            <Button>Bereitstellungsprotokolle anzeigen</Button>
            <Button>Wiederherstellen</Button>
          </ButtonGroup>
          <ButtonGroup aria-label="Zoom" btgIsVertical>
            <Button btnIsIcon aria-label="Zoom in">
              <Plus aria-hidden />
            </Button>
            <Button btnIsIcon aria-label="Zoom out">
              <Minus aria-hidden />
            </Button>
          </ButtonGroup>
        </Cluster>
      </Example>
      <Example title="Sizes">
        <Cluster layGapSize="sm">
          {SIZES.map((size) => (
            <Button key={size} btnSize={size} srfVariant="solid">
              Deploy
            </Button>
          ))}
        </Cluster>
        <Cluster layGapSize="sm">
          {SIZES.map((size) => (
            <Button key={size} btnSize={size}>
              Deploy
            </Button>
          ))}
        </Cluster>
      </Example>
      <Example title="Variants by tone">
        {VARIANTS.map((variant) => (
          <Cluster key={variant} layGapSize="sm">
            {TONES.map((tone) => (
              <Button key={tone} srfVariant={variant} srfTheme={tone}>
                {tone}
              </Button>
            ))}
          </Cluster>
        ))}
      </Example>
      <Example title="Segmented control">
        <Cluster layGapSize="sm">
          <SegmentedControl
            aria-label="Period"
            sgcOptions={[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
            ]}
            sgcValue={period}
            sgcOnChange={setPeriod}
          />
          <Button>Export</Button>
        </Cluster>
      </Example>
      <Example title="Badges">
        {(['soft', 'solid', 'outlined'] as const).map((variant) => (
          <Cluster key={variant} layGapSize="sm">
            {[...TONES, 'muted' as const].map((tone) => (
              <Badge
                key={tone}
                bdgSize="sm"
                srfVariant={variant}
                srfTheme={tone}
              >
                {tone}
              </Badge>
            ))}
          </Cluster>
        ))}
      </Example>
    </Stack>
  );
};

export { ActionsSection };
