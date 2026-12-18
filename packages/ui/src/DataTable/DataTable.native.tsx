import { Pressable, ScrollView, Text, View } from 'react-native';
import { useTheme } from '../theme/context';
import { useDataTable, type DataTableProps } from './DataTable.shared';

export function DataTable(props: DataTableProps) {
  const { colors, space, radius } = useTheme();
  const { sorted, toggle, arrow, sort, page, pages, summary, go, messages } = useDataTable(props);
  const cell = { width: 144, padding: space.md, color: colors.text };
  return (
    <View>
      <ScrollView horizontal testID={props.testID} accessibilityLabel={props.label}
        style={{ flexGrow: 0, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md }}>
        <View>
          <View style={{ flexDirection: 'row', backgroundColor: colors.surface }}>
            {props.columns.map(c => <Pressable key={c.key} disabled={!c.sortable} accessibilityRole={c.sortable ? 'button' : 'header'}
              accessibilityLabel={sort.key === c.key ? c.label + ', ' + (sort.desc ? (messages.descending ?? 'Descending') : (messages.ascending ?? 'Ascending')) : c.label}
              onPress={() => toggle(c.key)}>
              <Text style={[cell, { fontWeight: '600', textAlign: c.numeric ? 'right' : 'auto' }]}>{c.label}{c.sortable && arrow(c.key)}</Text>
            </Pressable>)}
          </View>
          {sorted.map(row => <View key={row.id} style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: colors.border }}>
            {props.columns.map(c => <Text key={c.key} accessibilityLabel={c.label + ', ' + row[c.key]}
              style={[cell, { textAlign: c.numeric ? 'right' : 'auto' }]}>{row[c.key]}</Text>)}
          </View>)}
          {!sorted.length && <Text style={cell}>{props.emptyLabel ?? (messages.noRecords ?? 'No records')}</Text>}
        </View>
      </ScrollView>
      {pages > 1 && <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {[page - 1, page + 1].map(next => {
          const disabled = next < 1 || next > pages;
          return <Pressable key={next < page ? 'prev' : 'next'} accessibilityRole="button" disabled={disabled}
            accessibilityState={{ disabled }} onPress={() => go(next)}
            style={{ minHeight: 44, justifyContent: 'center', opacity: disabled ? 0.5 : 1 }}>
            <Text style={{ color: colors.text, textDecorationLine: 'underline' }}>{next < page ? (messages.previousPage ?? 'Previous page') : (messages.nextPage ?? 'Next page')}</Text>
          </Pressable>;
        })}
        <Text accessibilityLiveRegion="polite" style={{ color: colors.text }}>{summary}</Text>
      </View>}
    </View>
  );
}
