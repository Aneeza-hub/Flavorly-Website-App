import { Image, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Header from '../components/Header.js'
import { categories, recipeImages, recipes } from '../data/catalog.js'
import { colors, GUTTER, radius, type } from '../theme/index.js'

const pillars = [
  { title: 'Discover', image: 'chicken-karahi', text: 'Browse recipes from Pakistani classics to quick weeknight dinners, with clear quantities, numbered steps and practical tips.' },
  { title: 'Plan', image: 'grilled-chicken-bowl', text: 'Build a weekly menu from Monday to Sunday and always know what you are cooking.' },
  { title: 'Share', image: 'tiramisu', text: 'Share the recipes your family has loved for years and discover what other home cooks are making.' },
]

export default function AboutScreen() {
  const insets = useSafeAreaInsets()
  return (
    <View style={styles.page}>
      <Header title="About Flavorly" />
      <ScrollView contentContainerStyle={{ padding: GUTTER, paddingBottom: insets.bottom + 32 }}>
        <Text style={type.h1}>Bringing food lovers together</Text>
        <Text style={[type.body, { marginTop: 8 }]}>Flavorly is a recipe sharing and meal planning app built around one simple belief: cooking is more joyful when it is shared.</Text>
        <Text style={[type.strong, { marginTop: 12 }]}>{recipes.length} recipes · {categories.length} collections · 21 meals to plan each week</Text>
        {pillars.map((pillar) => (
          <View key={pillar.title} style={{ marginTop: 22 }}>
            <Image source={recipeImages[pillar.image]} style={styles.image} />
            <Text style={[type.h2, { marginTop: 10 }]}>{pillar.title}</Text>
            <Text style={type.body}>{pillar.text}</Text>
          </View>
        ))}
        <View style={styles.note}>
          <Text style={type.strong}>About your data</Text>
          <Text style={[type.small, { marginTop: 4 }]}>This is a university Human-Computer Interaction project. There is no server: accounts, recipes, posts, likes and comments are stored on this phone only. Demo sign-in is not production security, so do not use a real password.</Text>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  image: { width: '100%', height: 160, borderRadius: radius.md },
  note: { marginTop: 24, padding: 16, backgroundColor: colors.beige, borderRadius: radius.md },
})
