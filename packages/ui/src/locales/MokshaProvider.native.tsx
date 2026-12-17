import { useColorScheme, View } from 'react-native';
import { ThemeProvider } from '../theme/ThemeProvider.native';
import { RegionContext, useSettings, type MokshaProviderProps } from './context';

export function MokshaProvider(props: MokshaProviderProps) {
  const settings = useSettings(props);
  const system = useColorScheme();
  const scheme = props.colorScheme === 'system' ? system === 'dark' ? 'dark' : 'light' : props.colorScheme;
  return (
    <RegionContext.Provider value={settings}>
      <ThemeProvider theme={props.theme} fonts={props.fonts} blurView={props.blurView} colorScheme={scheme}>
        <View style={{ direction: settings.direction, flexGrow: 1 }}>{props.children}</View>
      </ThemeProvider>
    </RegionContext.Provider>
  );
}
