import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { colors, fonts, radius, type } from '../theme/index.js'
import { formatMinutes } from '../utils/format.js'
import SaveButton from './SaveButton.js'

export const recipeMeta = (recipe) => (recipe.totalTime != null ? `${formatMinutes(recipe.totalTime)} · ${recipe.level}` : 'Community recipe')

// Photo-led card used in grids and horizontal lists. The save button sits outside the
// card's touch area so screen readers reach both controls.
export default function RecipeCard({ recipe, width, height }) {
  const navigation = useNavigation()
  return (
    <View style={{ width }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${recipe.name}, ${recipeMeta(recipe)}`} onPress={() => navigation.navigate('RecipeDetail', { id: recipe.id })}>
        <Image source={recipe.image} style={[styles.image, { height: height || (width ? width * 1.1 : 180) }]} resizeMode="cover" />
        <Text style={styles.name} numberOfLines={2}>{recipe.name}</Text>
        <Text style={styles.meta} numberOfLines={1}>{recipeMeta(recipe)}</Text>
      </Pressable>
      <SaveButton recipe={recipe} style={styles.save} />
    </View>
  )
}

export function RecipeRow({ recipe, onPress, right, subtitle }) {
  const navigation = useNavigation()
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${recipe.name}`} onPress={onPress || (() => navigation.navigate('RecipeDetail', { id: recipe.id }))} style={styles.rowMain}>
        <Image source={recipe.image} style={styles.thumb} />
        <View style={styles.rowText}>
          <Text style={type.h3} numberOfLines={2}>{recipe.name}</Text>
          <Text style={[type.small, { fontSize: 13 }]} numberOfLines={1}>{subtitle || recipeMeta(recipe)}</Text>
        </View>
      </Pressable>
      {right}
    </View>
  )
}

const styles = StyleSheet.create({
  image: { width: '100%', borderRadius: radius.md, backgroundColor: colors.beige },
  name: { fontFamily: fonts.heading, fontSize: 15, lineHeight: 20, color: colors.charcoal, marginTop: 8 },
  meta: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 2 },
  save: { position: 'absolute', top: 8, right: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1 },
  thumb: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.beige },
})
