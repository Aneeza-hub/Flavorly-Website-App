import { Pressable, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, radius } from '../theme/index.js'
import useSave from '../hooks/useSave.js'

export default function SaveButton({ recipe, style }) {
  const { isSaved, toggle } = useSave()
  const on = isSaved(recipe.id)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={on ? `Remove ${recipe.name} from saved` : `Save ${recipe.name}`}
      onPress={() => toggle(recipe)}
      style={[styles.button, style]}
      hitSlop={6}
    >
      <Ionicons name={on ? 'bookmark' : 'bookmark-outline'} size={20} color={colors.blue} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
})
