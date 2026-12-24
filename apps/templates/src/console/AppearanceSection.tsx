import { SettingsSection } from '@mainset/react/blocks';
import { RadioCard, SegmentedControl } from '@mainset/react/components';
import { useTheme } from '@mainset/react/containers';
import { Grid, HStack, Stack, TextSection } from '@mainset/react/elements';
import { type ColorScheme, useColorScheme } from '@mainset/react/hooks';
import {
  THEME__PRESETS,
  type ThemePreset,
  createThemeTokens,
} from '@mainset/ui-core/theme';
import React from 'react';

const SCHEME__OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const PRESET__LABELS: Record<ThemePreset, string> = {
  violet: 'Violet',
  ink: 'Ink',
  blue: 'Blue',
  teal: 'Teal',
  orange: 'Orange',
  rose: 'Rose',
};

// The color a preset gives a solid button: the theme's, or the built-in one
const swatchColor = (preset: ThemePreset) =>
  createThemeTokens(THEME__PRESETS[preset]).light['--ms-color-primary-solid'] ??
  'var(--ms-palette-violet-475)';

// A person's own look for the console: the scheme and the brand color. Both are kept in the
// browser (`useColorScheme`, the provider's `themeStorageKey`) and change the page as it is
const AppearanceSection = () => {
  const { colorScheme, setColorScheme } = useColorScheme();
  const { theme, setTheme } = useTheme();
  const presets = Object.keys(THEME__PRESETS) as ThemePreset[];
  const picked =
    presets.find(
      (preset) =>
        JSON.stringify(THEME__PRESETS[preset]) === JSON.stringify(theme),
    ) ?? 'violet';

  return (
    <SettingsSection
      blStsTitle="Appearance"
      blStsLead="Only for you, in this browser. Your team keeps its own."
    >
      <Stack layGapSize="xs">
        <TextSection txtSize="sm">Scheme</TextSection>
        <SegmentedControl
          sgcOptions={SCHEME__OPTIONS}
          sgcValue={colorScheme}
          sgcOnChange={(value) => setColorScheme(value as ColorScheme)}
          sgcName="scheme"
          aria-label="Scheme"
        />
      </Stack>
      <Stack layGapSize="xs">
        <TextSection txtSize="sm" id="appearance-color">
          Color
        </TextSection>
        <Grid
          grdColumns={{ base: 2, sm: 3 }}
          layGapSize="sm"
          role="radiogroup"
          aria-labelledby="appearance-color"
        >
          {presets.map((preset) => (
            <RadioCard
              key={preset}
              name="preset"
              checked={preset === picked}
              onChange={() =>
                setTheme(
                  preset === 'violet' ? undefined : THEME__PRESETS[preset],
                )
              }
            >
              <HStack stkAs="span" layGapSize="xs">
                <span
                  aria-hidden
                  style={{
                    inlineSize: '0.75rem',
                    blockSize: '0.75rem',
                    borderRadius: '50%',
                    // Ink on a dark card
                    boxShadow: '0 0 0 1px var(--ms-color-border-default)',
                    backgroundColor: swatchColor(preset),
                  }}
                />
                {PRESET__LABELS[preset]}
              </HStack>
            </RadioCard>
          ))}
        </Grid>
      </Stack>
    </SettingsSection>
  );
};

export { AppearanceSection };
