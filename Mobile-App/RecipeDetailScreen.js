import { useState } from 'react'
import { Image, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../components/Button.js'
import Chips from '../components/Chips.js'
import EmptyState from '../components/EmptyState.js'
import Header, { IconButton } from '../components/Header.js'
import { RecipeRow } from '../components/RecipeCard.js'
import SectionHeader from '../components/SectionHeader.js'
import Sheet from '../components/Sheet.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import useRequireAccount from '../hooks/useRequireAccount.js'
import useSave from '../hooks/useSave.js'
import { days, formatMinutes, meals, slotKey, todayName } from '../utils/format.js'
import { colors, fonts, GUTTER, radius, type } from '../theme/index.js'

const firstSentence = (text) => text.split(/(?<=\.)\s/)[0]

export default function RecipeDetailScreen({ navigation, route }) {
  const { getRecipe, getAuthor, user, plan, data, dispatch, allRecipes } = useApp()
  const { notify, confirm } = useFeedback()
  const requireAccount = useRequireAccount()
  const { isSaved, toggle } = useSave()
  const insets = useSafeAreaInsets()
  const [ticked, setTicked] = useState([])
  const [planning, setPlanning] = useState(false)
  const [day, setDay] = useState(todayName())
  const [meal, setMeal] = useState('Dinner')
  const recipe = getRecipe(route.params.id)

  if (!recipe) {
    return (
      <View style={styles.page}>
        <Header title="Recipe" />
        <EmptyState title="Recipe not found" message="It may have been deleted." actionTitle="Explore recipes" onAction={() => navigation.navigate('Main', { screen: 'Explore' }, { pop: true })} />
      </View>
    )
  }

  const saved = isSaved(recipe.id)
  const mine = !!user && recipe.ownerId === user.id
  const author = recipe.ownerId ? getAuthor(recipe.ownerId) : null
  const occupant = getRecipe(plan[slotKey(day, meal)])
  const related = allRecipes.filter((item) => item.categorySlug === recipe.categorySlug && item.id !== recipe.id).slice(0, 3)
  const facts = recipe.totalTime != null
    ? [['time-outline', 'Prep', formatMinutes(recipe.prep)], ['flame-outline', 'Cook', formatMinutes(recipe.cook)], ['people-outline', 'Serves', String(recipe.servings)], ['speedometer-outline', 'Level', recipe.level]]
    : []

  const addToPlan = () => {
    const previous = data
    dispatch({ type: 'setMeal', day, meal, id: recipe.id })
    setPlanning(false)
    notify(`${recipe.name} added to ${day} ${meal.toLowerCase()}`, occupant ? { label: 'Undo', onPress: () => dispatch({ type: 'restorePlan', data: previous }) } : { label: 'View plan', onPress: () => navigation.navigate('Main', { screen: 'Planner' }, { pop: true }) })
  }

  const share = async () => {
    const list = (items) => items.map((item, index) => `${index + 1}. ${item}`).join('\n')
    try {
      await Share.share({ title: recipe.name, message: `${recipe.name} (from Flavorly)\n\n${recipe.desc}\n\nIngredients\n${list(recipe.ingredients)}\n\nMethod\n${list(recipe.steps)}` })
    } catch {
      notify('Sharing is not available on this device')
    }
  }

  const remove = () =>
    confirm({
      title: 'Delete this recipe?',
      message: `"${recipe.name}" will be removed from the community, saved lists and meal plans.`,
      confirmLabel: 'Delete recipe',
      danger: true,
      onConfirm: () => {
        navigation.goBack()
        dispatch({ type: 'deleteRecipe', id: recipe.id })
        notify('Your recipe was deleted')
      },
    })

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <Image source={recipe.image} style={styles.hero} accessibilityLabel={`Photo of ${recipe.name}`} />
        <View style={styles.body}>
          <Text style={type.label}>{recipe.category}</Text>
          <Text style={[type.h1, { marginTop: 4 }]} accessibilityRole="header">{recipe.name}</Text>
          {author && <Text style={type.small}>Shared by {mine ? 'you' : author.name}</Text>}
          <Text style={[type.body, { marginTop: 10 }]}>{recipe.desc}</Text>

          {facts.length > 0 && (
            <View style={styles.facts}>
              {facts.map(([icon, label, value]) => (
                <View key={label} style={styles.fact} accessible accessibilityLabel={`${label}: ${value}`}>
                  <Ionicons name={icon} size={20} color={colors.blue} />
                  <Text style={styles.factValue}>{value}</Text>
                  <Text style={styles.factLabel}>{label}</Text>
                </View>
              ))}
            </View>
          )}

          <Button title="Start cooking" icon="restaurant-outline" onPress={() => navigation.navigate('Cooking', { id: recipe.id })} style={{ marginTop: 16 }} />
          <View style={styles.actions}>
            <Button title={saved ? 'Saved' : 'Save recipe'} icon={saved ? 'bookmark' : 'bookmark-outline'} variant="outline" onPress={() => toggle(recipe)} style={styles.half} />
            <Button title="Add to plan" icon="calendar-outline" variant="outline" onPress={() => requireAccount('plan your meals', () => setPlanning(true))} style={styles.half} />
          </View>

          <View style={styles.summary}>
            <Text style={type.strong}>Cooking summary</Text>
            <Text style={[type.small, { marginTop: 4 }]}>
              {recipe.steps.length} steps{recipe.totalTime != null ? `, about ${formatMinutes(recipe.totalTime)} in total` : ''}. You start like this: {firstSentence(recipe.steps[0])}
            </Text>
          </View>

          <Text style={[type.h2, { marginTop: 24 }]} accessibilityRole="header">Ingredients</Text>
          <Text style={type.small}>Tap to tick off as you gather them.</Text>
          {recipe.ingredients.map((item, index) => {
            const on = ticked.includes(index)
            return (
              <Pressable key={index} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={styles.ingredient} onPress={() => setTicked(on ? ticked.filter((value) => value !== index) : [...ticked, index])}>
                <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={colors.blue} />
                <Text style={[type.body, styles.ingredientText, on && styles.struck]}>{item}</Text>
              </Pressable>
            )
          })}

          {recipe.tips?.length > 0 && (
            <>
              <Text style={[type.h2, { marginTop: 24, marginBottom: 4 }]} accessibilityRole="header">Cooking tips</Text>
              {recipe.tips.map((tip) => <Text key={tip} style={[type.body, { marginTop: 8 }]}>• {tip}</Text>)}
            </>
          )}

          <Button title="Share recipe" icon="share-social-outline" variant="outline" onPress={share} style={{ marginTop: 24 }} />
          {mine && (
            <View style={styles.actions}>
              <Button title="Edit" icon="create-outline" variant="ghost" onPress={() => navigation.navigate('RecipeForm', { id: recipe.id })} style={styles.half} />
              <Button title="Delete" icon="trash-outline" variant="dangerGhost" onPress={remove} style={styles.half} />
            </View>
          )}
          {recipe.community && <Button title="Likes and comments" icon="chatbubble-outline" variant="ghost" onPress={() => navigation.navigate('PostDetail', { id: recipe.id })} style={{ marginTop: 8 }} />}
        </View>
        {related.length > 0 && (
          <>
            <SectionHeader title={`More in ${recipe.category}`} />
            <View style={{ paddingHorizontal: GUTTER }}>
              {related.map((item) => <RecipeRow key={item.id} recipe={item} onPress={() => navigation.push('RecipeDetail', { id: item.id })} />)}
            </View>
          </>
        )}
      </ScrollView>

      <IconButton icon="arrow-back" label="Go back" onPress={() => navigation.goBack()} style={[styles.float, { top: insets.top + 8, left: 12 }]} />
      <IconButton icon={saved ? 'bookmark' : 'bookmark-outline'} label={saved ? 'Remove from saved' : 'Save recipe to bookmarks'} onPress={() => toggle(recipe)} style={[styles.float, { top: insets.top + 8, right: 12 }]} />

      <Sheet visible={planning} title="Add to meal plan" onClose={() => setPlanning(false)}>
        <Text style={styles.group}>Day</Text>
        <Chips options={days} selected={day} onSelect={setDay} />
        <Text style={styles.group}>Meal</Text>
        <Chips options={meals} selected={meal} onSelect={setMeal} />
        {occupant && <Text style={styles.warning}>This will replace {occupant.name}.</Text>}
        <Button title={`Add to ${day} ${meal.toLowerCase()}`} onPress={addToPlan} style={{ marginTop: 20 }} />
      </Sheet>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  hero: { width: '100%', height: 280, backgroundColor: colors.beige },
  float: { position: 'absolute', backgroundColor: colors.cream, borderRadius: 24 },
  body: { padding: GUTTER },
  facts: { flexDirection: 'row', marginTop: 16, backgroundColor: colors.white, borderRadius: radius.md, paddingVertical: 12 },
  fact: { flex: 1, alignItems: 'center', gap: 2 },
  factValue: { fontFamily: fonts.bold, fontSize: 14, color: colors.charcoal, textAlign: 'center' },
  factLabel: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  half: { flex: 1, paddingHorizontal: 8 },
  summary: { marginTop: 18, backgroundColor: colors.beige, borderRadius: radius.md, padding: 14 },
  ingredient: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, borderBottomWidth: 1, borderColor: colors.line, paddingVertical: 8 },
  ingredientText: { flex: 1 },
  struck: { textDecorationLine: 'line-through', color: colors.muted },
  group: { ...type.strong, marginTop: 10, marginBottom: 8 },
  warning: { ...type.small, color: colors.danger, marginTop: 14 },
})
