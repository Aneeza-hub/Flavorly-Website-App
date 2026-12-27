import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, fonts, GUTTER, type } from '../theme/index.js'

export default function SectionHeader({ title, action, onAction }) {
  return (
    <View style={styles.row}>
      <Text style={[type.h2, { flex: 1 }]} accessibilityRole="header">{title}</Text>
      {action && (
        <Pressable accessibilityRole="button" onPress={onAction} style={styles.action}>
          <Text style={styles.text}>{action}</Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: GUTTER, marginTop: 24, marginBottom: 8 },
  action: { minHeight: 40, justifyContent: 'center', paddingLeft: 12 },
  text: { fontFamily: fonts.bold, fontSize: 14, color: colors.blue },
})
