import { FlatList, View } from 'react-native';
import { Text } from '../Text/Text.native';
import { useTheme } from '../theme/context';
import { useRegion } from '../locales/context';
import { useLayout, type VirtualItem, type VirtualizedListProps } from './VirtualizedList.shared';

export function VirtualizedList<T extends VirtualItem>(props: VirtualizedListProps<T>) {
  const { messages } = useRegion();
  const { height, layout } = useLayout(props);
  const { colors } = useTheme();
  return <FlatList data={props.items} accessibilityLabel={props.label} testID={props.testID}
    style={{ height, flexGrow: 0 }} keyExtractor={item => item.id}
    getItemLayout={(_, index) => layout(index)}
    ListEmptyComponent={<Text>{props.emptyLabel ?? (messages.noItems ?? 'No items')}</Text>}
    renderItem={({ item, index }) => <View style={{ height: layout(index).length, justifyContent: 'center', borderBottomWidth: 1, borderColor: colors.border }}>
      {props.renderItem ? props.renderItem(item, index) : <Text numberOfLines={1}>{item.label}</Text>}
    </View>} />;
}
