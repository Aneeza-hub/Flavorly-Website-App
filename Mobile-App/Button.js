import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, fonts, radius, TOUCH } from '../theme/index.js'

export default function Button({ title, onPress, variant = 'primary', icon, loading, disabled, style, accessibilityLabel }) {
  const look = looks[variant]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.button, look.box, pressed && styles.pressed, disabled && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator color={look.text} />
      ) : (
        <View style={styles.content}>
          {icon && <Ionicons name={icon} size={19} color={look.text} />}
          <Text style={[styles.text, { color: look.text }]} numberOfLines={1}>{title}</Text>
        </View>
      )}
    </Pressable>
  )
}

const looks = {
  primary: { box: { backgroundColor: colors.blue, borderColor: colors.blue }, text: colors.white },
  outline: { box: { borderColor: colors.blue }, text: colors.blue },
  light: { box: { backgroundColor: colors.cream, borderColor: colors.cream }, text: colors.blue },
  ghost: { box: { borderColor: 'transparent' }, text: colors.blue },
  danger: { box: { backgroundColor: colors.danger, borderColor: colors.danger }, text: colors.white },
  dangerGhost: { box: { borderColor: 'transparent' }, text: colors.danger },
}

const styles = StyleSheet.create({
  button: { minHeight: TOUCH, borderWidth: 1.5, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { fontFamily: fonts.bold, fontSize: 15 },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.45 },
})
