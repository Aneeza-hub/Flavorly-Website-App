import { forwardRef, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, fonts, radius, TOUCH, type } from '../theme/index.js'

const TextField = forwardRef(function TextField({ label, error, hint, password, multiline, style, containerStyle, ...props }, ref) {
  const [visible, setVisible] = useState(false)
  const [focused, setFocused] = useState(false)
  return (
    <View style={[styles.field, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.box, focused && styles.focused, error && styles.invalid]}>
        <TextInput
          ref={ref}
          accessibilityLabel={props.accessibilityLabel || label}
          placeholderTextColor="#6B7280"
          secureTextEntry={password && !visible}
          multiline={multiline}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, multiline && styles.multiline, style]}
          {...props}
        />
        {password && (
          <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Hide password' : 'Show password'} onPress={() => setVisible(!visible)} style={styles.eye}>
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={22} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text> : hint ? <Text style={[type.small, styles.hint]}>{hint}</Text> : null}
    </View>
  )
})
export default TextField

const styles = StyleSheet.create({
  field: { marginBottom: 16 },
  label: { fontFamily: fonts.bold, fontSize: 14, color: colors.charcoal, marginBottom: 6 },
  box: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.inputBorder, borderRadius: radius.sm },
  focused: { borderColor: colors.blue },
  invalid: { borderColor: colors.danger, backgroundColor: colors.dangerBg },
  input: { flex: 1, minWidth: 0, minHeight: TOUCH, paddingHorizontal: 12, paddingVertical: 10, fontFamily: fonts.body, fontSize: 16, color: colors.charcoal },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  eye: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger, marginTop: 5 },
  hint: { marginTop: 5, fontSize: 13 },
})
