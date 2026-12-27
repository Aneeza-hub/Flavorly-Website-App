import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { colors, fonts, GUTTER, radius } from '../theme/index.js'

export function Chip({ label, selected, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!selected }} onPress={onPress} style={[styles.chip, selected && styles.on]}>
      <Text style={[styles.text, selected && styles.textOn]}>{label}</Text>
    </Pressable>
  )
}

// options: [{ value, label }] or plain strings. `selected` is a value or an array of values.
export default function Chips({ options, selected, onSelect, scroll }) {
  const chips = options.map((option) => {
    const value = typeof option === 'string' ? option : option.value
    const label = typeof option === 'string' ? option : option.label
    const on = Array.isArray(selected) ? selected.includes(value) : selected === value
    return <Chip key={value} label={label} selected={on} onPress={() => onSelect(value)} />
  })
  if (!scroll) return <View style={styles.wrap}>{chips}</View>
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroller} contentContainerStyle={styles.row} keyboardShouldPersistTaps="handled">
      {chips}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  chip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white },
  on: { backgroundColor: colors.blue, borderColor: colors.blue },
  text: { fontFamily: fonts.medium, fontSize: 14, color: colors.charcoal },
  textOn: { color: colors.white },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scroller: { flexGrow: 0, flexShrink: 0 },
  row: { gap: 8, paddingHorizontal: GUTTER, paddingVertical: 4 },
})
