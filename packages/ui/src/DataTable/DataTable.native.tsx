import { Pressable, ScrollView, Text, View } from 'react-native';
import { useTheme } from '../theme/context';
import { useTable, type DataTableProps } from './DataTable.shared';

export function DataTable(props: DataTableProps) {
  const { colors, space, radius } = useTheme();
  const { sorted, toggle, arrow } = useTable(props);
  const cell = { width: 144, padding: space.md, color: colors.text };
  return (
    <ScrollView horizontal testID={props.testID} accessibilityLabel={props.label}
      style={{ flexGrow: 0, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md }}>
      <View>
        <View style={{ flexDirection: 'row', backgroundColor: colors.surface }}>
          {props.columns.map(c => <Pressable key={c.key} disabled={!c.sortable} accessibilityRole={c.sortable ? 'button' : 'header'}
            onPress={() => toggle(c.key)}>
            <Text style={[cell, { fontWeight: '600', textAlign: c.numeric ? 'right' : 'auto' }]}>{c.label}{c.sortable && arrow(c.key)}</Text>
          </Pressable>)}
        </View>
        {sorted.map(row => <View key={row.id} style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: colors.border }}>
          {props.columns.map(c => <Text key={c.key} accessibilityLabel={c.label + ', ' + row[c.key]}
            style={[cell, { textAlign: c.numeric ? 'right' : 'auto' }]}>{row[c.key]}</Text>)}
        </View>)}
        {!sorted.length && <Text style={cell}>{props.emptyLabel ?? 'No records'}</Text>}
      </View>
    </ScrollView>
  );
}
