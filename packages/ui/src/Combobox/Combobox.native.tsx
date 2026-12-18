import { Pressable, ScrollView, Text, View } from 'react-native';
import { TextField } from '../TextField/TextField.native';
import { useTheme } from '../theme/context';
import { useChoices, type ComboboxProps } from './Combobox.shared';

export function Combobox(props: ComboboxProps) {
  const { open, text, active, found, search, choose, value } = useChoices(props);
  const { colors, space, radius, opacity } = useTheme();
  return <View style={{ gap: space.xs }}>
    <TextField testID={props.testID} label={props.label} autoFocus={props.autoFocus} value={text}
      placeholder={props.placeholder} disabled={props.disabled} onFocus={() => search('')}
      onBlur={() => search(null)} onChangeText={search} onSubmitEditing={() => active && choose(active)} />
    {open && <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="always" style={{ maxHeight: 240 }}>
      {!found.length && <Text accessibilityLiveRegion="polite" style={{ color: colors.textMuted }}>{props.emptyLabel ?? 'No results'}</Text>}
      {found.map(item => <Pressable key={item.value} accessibilityRole="button" disabled={item.disabled}
        accessibilityState={{ selected: value === item.value, disabled: !!item.disabled }}
        onPress={() => choose(item)} style={{ padding: space.md, borderRadius: radius.sm,
          opacity: item.disabled ? opacity.disabled : 1, backgroundColor: item === active ? colors.primary : colors.background }}>
        <Text style={{ color: item === active ? colors.textOnPrimary : colors.text }}>{item.label}</Text>
      </Pressable>)}
    </ScrollView>}
  </View>;
}
