import { FlatList, View } from 'react-native';
import { Text } from '../Text/Text.native';
import { useTheme } from '../theme/context';
import { dimensions, type VirtualItem, type VirtualizedListProps } from './VirtualizedList.shared';

export function VirtualizedList<T extends VirtualItem>(props: VirtualizedListProps<T>) {
  const { height, rowHeight } = dimensions(props.height, props.rowHeight);
  const { colors } = useTheme();
  return <FlatList data={props.items} accessibilityLabel={props.label} testID={props.testID}
    style={{ height, flexGrow: 0 }} keyExtractor={item => item.id}
    getItemLayout={(_, index) => ({ length: rowHeight, offset: rowHeight * index, index })}
    ListEmptyComponent={<Text>{props.emptyLabel ?? 'No items'}</Text>}
    renderItem={({ item, index }) => <View style={{ height: rowHeight, justifyContent: 'center', borderBottomWidth: 1, borderColor: colors.border }}>
      {props.renderItem ? props.renderItem(item, index) : <Text numberOfLines={1}>{item.label}</Text>}
    </View>} />;
}
