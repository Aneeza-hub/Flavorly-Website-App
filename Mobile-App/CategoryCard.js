import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, fonts, radius } from '../theme/index.js'

export default function CategoryCard({ category, onPress, style }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${category.name}, ${category.count} recipes`} onPress={onPress} style={({ pressed }) => [style, pressed && { opacity: 0.85 }]}>
      <ImageBackground source={category.image} style={styles.image} imageStyle={styles.photo}>
        <View style={styles.shade}>
          <Text style={styles.name}>{category.name}</Text>
          <Text style={styles.meta}>{category.count} recipes · {category.description}</Text>
        </View>
      </ImageBackground>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  image: { width: '100%', minHeight: 148, justifyContent: 'flex-end', overflow: 'hidden', borderRadius: radius.md },
  photo: { width: '100%', height: '100%' },
  shade: { backgroundColor: 'rgba(24, 45, 72, 0.74)', padding: 14 },
  name: { fontFamily: fonts.heading, fontSize: 19, color: colors.white },
  meta: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.cream, marginTop: 2 },
})
