import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Avatar from '../components/Avatar.js'
import RecipeCard, { RecipeRow, recipeMeta } from '../components/RecipeCard.js'
import SaveButton from '../components/SaveButton.js'
import SectionHeader from '../components/SectionHeader.js'
import { useApp } from '../context/AppContext.js'
import { categories, featuredIds, findBuiltIn } from '../data/catalog.js'
import { meals, slotKey, todayName } from '../utils/format.js'
import { colors, fonts, GUTTER, radius, type } from '../theme/index.js'

const links = [
  ['Saved', 'bookmark-outline'],
  ['Planner', 'calendar-outline'],
  ['Grocery', 'cart-outline'],
  ['Community', 'people-outline'],
  ['Blog', 'newspaper-outline'],
]

export default function HomeScreen({ navigation }) {
  const { user, plan, getRecipe, community } = useApp()
  const insets = useSafeAreaInsets()
  const feature = findBuiltIn('chicken-biryani')
  const popular = featuredIds.filter((id) => id !== feature.id).map(findBuiltIn)
  const today = todayName()
  const todays = meals.map((meal) => ({ meal, recipe: getRecipe(plan[slotKey(today, meal)]) })).filter((item) => item.recipe)

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32 }}>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Text style={type.small}>{user ? `Hello, ${user.name.split(' ')[0]}` : 'Welcome to Flavorly'}</Text>
          <Text style={type.h1} accessibilityRole="header">What shall we cook?</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={() => navigation.navigate('Profile')}>
          {user ? <Avatar person={user} size={48} /> : <Image source={require('../../assets/brand/logo.png')} style={styles.logo} resizeMode="contain" />}
        </Pressable>
      </View>

      <Pressable accessibilityRole="search" accessibilityLabel="Search recipes" style={styles.search} onPress={() => navigation.navigate('Explore', { focus: Date.now() })}>
        <Ionicons name="search" size={20} color={colors.blue} />
        <Text style={styles.searchText}>Search recipes</Text>
      </Pressable>

      <View style={styles.links}>
        {links.map(([label, icon]) => (
          <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} style={styles.link} onPress={() => navigation.navigate(label)}>
            <View style={styles.linkIcon}><Ionicons name={icon} size={22} color={colors.blue} /></View>
            <Text style={styles.linkText} numberOfLines={1} maxFontSizeMultiplier={1.2}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.feature}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Recipe of the week: ${feature.name}`} onPress={() => navigation.navigate('RecipeDetail', { id: feature.id })}>
          <ImageBackground source={feature.image} style={styles.featureImage} imageStyle={styles.featurePhoto}>
            <View style={styles.featureShade}>
              <Text style={[type.label, { color: colors.beige }]}>Recipe of the week</Text>
              <Text style={styles.featureName}>{feature.name}</Text>
              <Text style={styles.featureMeta}>{recipeMeta(feature)} · Serves {feature.servings}</Text>
            </View>
          </ImageBackground>
        </Pressable>
        <SaveButton recipe={feature} style={styles.featureSave} />
      </View>

      {todays.length > 0 && (
        <>
          <SectionHeader title="On today's menu" action="Open planner" onAction={() => navigation.navigate('Planner')} />
          <View style={{ paddingHorizontal: GUTTER }}>
            {todays.map(({ meal, recipe }) => <RecipeRow key={meal} recipe={recipe} subtitle={meal} />)}
          </View>
        </>
      )}

      <SectionHeader title="Categories" action="See all" onAction={() => navigation.navigate('Categories')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {categories.map((category) => (
          <Pressable key={category.slug} accessibilityRole="button" accessibilityLabel={category.name} style={styles.category} onPress={() => navigation.navigate('Explore', { category: category.slug, stamp: Date.now() })}>
            <Image source={category.image} style={styles.categoryImage} />
            <Text style={styles.categoryName} numberOfLines={2}>{category.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionHeader title="Popular picks" action="View all" onAction={() => navigation.navigate('Explore', { category: 'all', stamp: Date.now() })} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {popular.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} width={160} />)}
      </ScrollView>

      <SectionHeader title="Recently added" action="Community" onAction={() => navigation.navigate('Community')} />
      <View style={{ paddingHorizontal: GUTTER }}>
        {community.slice(0, 4).map((recipe) => <RecipeRow key={recipe.id} recipe={recipe} subtitle={recipe.category} />)}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: GUTTER, gap: 12 },
  logo: { width: 72, height: 50 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: GUTTER, marginTop: 14, minHeight: 48, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  searchText: { fontFamily: fonts.body, fontSize: 16, color: '#6B7280' },
  links: { flexDirection: 'row', paddingHorizontal: 6, marginTop: 16, marginBottom: 18 },
  link: { flex: 1, alignItems: 'center', gap: 6, minHeight: 48 },
  linkIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.beige, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontFamily: fonts.medium, fontSize: 11, color: colors.charcoal },
  feature: { marginHorizontal: GUTTER },
  featureImage: { width: '100%', height: 230, justifyContent: 'flex-end', overflow: 'hidden', borderRadius: radius.lg },
  featurePhoto: { width: '100%', height: '100%' },
  featureShade: { backgroundColor: 'rgba(24, 45, 72, 0.76)', padding: 16 },
  featureName: { fontFamily: fonts.heading, fontSize: 23, color: colors.white, marginTop: 2 },
  featureMeta: { fontFamily: fonts.body, fontSize: 14, color: colors.cream },
  featureSave: { position: 'absolute', top: 10, right: 10 },
  row: { paddingHorizontal: GUTTER, gap: 14 },
  category: { width: 84, alignItems: 'center' },
  categoryImage: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.beige },
  categoryName: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, textAlign: 'center', color: colors.charcoal, marginTop: 6 },
})
