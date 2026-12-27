import { StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, type } from '../theme/index.js'
import Button from './Button.js'

export default function EmptyState({ icon = 'restaurant-outline', title, message, actionTitle, onAction }) {
  return (
    <View style={styles.box}>
      <View style={styles.circle}><Ionicons name={icon} size={34} color={colors.blue} /></View>
      <Text style={[type.h2, styles.center]} accessibilityRole="header">{title}</Text>
      <Text style={[type.small, styles.center, styles.message]}>{message}</Text>
      {actionTitle && <Button title={actionTitle} onPress={onAction} />}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32 },
  circle: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.beige, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  center: { textAlign: 'center' },
  message: { marginTop: 8, marginBottom: 20 },
})
