import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, fonts, TOUCH } from '../theme/index.js'

export function IconButton({ icon, label, onPress, color = colors.blue, style }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.icon, pressed && { opacity: 0.6 }, style]}>
      <Ionicons name={icon} size={23} color={color} />
    </Pressable>
  )
}

export default function Header({ title, back = true, right }) {
  const navigation = useNavigation()
  const insets = useSafeAreaInsets()
  const goBack = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Main'))
  return (
    <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
      {back && <IconButton icon="arrow-back" label="Go back" onPress={goBack} />}
      <Text style={[styles.title, !back && styles.large]} numberOfLines={1} accessibilityRole="header">{title}</Text>
      <View style={styles.right}>{right}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 6, backgroundColor: colors.cream },
  icon: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: fonts.heading, fontSize: 19, color: colors.charcoal, paddingLeft: 4 },
  large: { fontSize: 26, color: colors.blue, paddingLeft: 12, lineHeight: 40 },
  right: { flexDirection: 'row', minWidth: 8 },
})
