import { forwardRef } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, fonts, radius, TOUCH } from '../theme/index.js'

const SearchBar = forwardRef(function SearchBar({ value, onChangeText, placeholder = 'Search recipes', style, ...props }, ref) {
  return (
    <View style={[styles.box, style]}>
      <Ionicons name="search" size={20} color={colors.blue} />
      <TextInput
        ref={ref}
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#6B7280"
        returnKeyType="search"
        autoCorrect={false}
        style={styles.input}
        {...props}
      />
      {!!value && (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChangeText('')} style={styles.clear}>
          <Ionicons name="close-circle" size={20} color={colors.muted} />
        </Pressable>
      )}
    </View>
  )
})
export default SearchBar

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, paddingLeft: 16, paddingRight: 4, minHeight: TOUCH },
  input: { flex: 1, minWidth: 0, minHeight: TOUCH, fontFamily: fonts.body, fontSize: 16, color: colors.charcoal },
  clear: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
})
