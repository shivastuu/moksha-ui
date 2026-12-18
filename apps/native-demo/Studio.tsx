import { ScrollView, useColorScheme } from 'react-native';
import { MokshaProvider, useTheme } from '@moksha-ui/core/theme';
import { Text } from '@moksha-ui/core/Text';
import { regions, templates, studioTheme, type Settings } from '../shared/StudioPreview';
import state from './studio.generated.json';

export const preview = __DEV__ && 'template' in state ? state as unknown as Settings : null;

function Screen({ settings }: { settings: Settings }) {
  const { colors, space } = useTheme();
  const { App, name } = templates[settings.template];
  return <ScrollView style={{ backgroundColor: colors.background }} keyboardShouldPersistTaps="handled"
    contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: 64, gap: space.lg }}>
    <Text tone="muted">{'Studio preview · ' + name}</Text>
    <App key={settings.template + settings.region} />
  </ScrollView>;
}

export function LiveStudio({ settings }: { settings: Settings }) {
  const system = useColorScheme();
  const scheme = settings.scheme === 'system' ? system === 'dark' ? 'dark' : 'light' : settings.scheme;
  return <MokshaProvider theme={studioTheme(settings)} {...regions[settings.region]}
    direction={settings.rtl ? 'rtl' : 'ltr'} colorScheme={scheme}>
    <Screen settings={settings} />
  </MokshaProvider>;
}
