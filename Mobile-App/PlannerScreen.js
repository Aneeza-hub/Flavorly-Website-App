import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../components/Button.js'
import EmptyState from '../components/EmptyState.js'
import { IconButton } from '../components/Header.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import { days, meals, slotKey, todayName } from '../utils/format.js'
import { colors, fonts, GUTTER, radius, type } from '../theme/index.js'

export default function PlannerScreen({ navigation }) {
  const { user, plan, data, getRecipe, dispatch } = useApp()
  const { notify, confirm } = useFeedback()
  const insets = useSafeAreaInsets()
  const planned = Object.values(plan).filter(getRecipe).length
  const today = todayName()

  const undo = (previous) => ({ label: 'Undo', onPress: () => dispatch({ type: 'restorePlan', data: previous }) })

  const clear = () =>
    confirm({
      title: 'Clear the whole week?',
      message: `This removes all ${planned} planned meals. Grocery items you added yourself are kept.`,
      confirmLabel: 'Clear week',
      danger: true,
      onConfirm: () => {
        dispatch({ type: 'clearPlan' })
        notify('Your weekly plan has been cleared', undo(data))
      },
    })

  const remove = (day, meal, recipe) => {
    dispatch({ type: 'removeMeal', day, meal })
    notify(`Removed ${recipe.name} from ${day}`, undo(data))
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: GUTTER, paddingBottom: 32 }}>
      <Text style={type.h1} accessibilityRole="header">Meal planner</Text>
      <Text style={type.small}>Your week on a plate.</Text>

      {!user ? (
        <EmptyState icon="calendar-outline" title="Plan your week" message="Log in to build a meal plan that is saved to your account." actionTitle="Log in or sign up" onAction={() => navigation.navigate('Auth', { mode: 'signup' })} />
      ) : (
        <>
          <View style={styles.summary} accessibilityRole="progressbar" accessibilityLabel={`${planned} of 21 meals planned`}>
            <Text style={type.strong}>{planned} of 21 meals planned</Text>
            <View style={styles.track}><View style={[styles.fill, { width: `${(planned / 21) * 100}%` }]} /></View>
          </View>
          <Button title="View grocery list" icon="cart-outline" onPress={() => navigation.navigate('Grocery')} />

          {days.map((day) => (
            <View key={day} style={styles.day}>
              <View style={styles.dayHead}>
                <Text style={type.h2} accessibilityRole="header">{day}</Text>
                {day === today && <Text style={styles.today}>Today</Text>}
              </View>
              {meals.map((meal) => {
                const recipe = getRecipe(plan[slotKey(day, meal)])
                const pick = () => navigation.navigate('RecipePicker', { day, meal })
                if (!recipe) {
                  return (
                    <Pressable key={meal} accessibilityRole="button" accessibilityLabel={`Add ${meal.toLowerCase()} for ${day}`} style={styles.empty} onPress={pick}>
                      <Ionicons name="add" size={20} color={colors.blue} />
                      <Text style={styles.emptyText}>Add {meal.toLowerCase()}</Text>
                    </Pressable>
                  )
                }
                return (
                  <View key={meal} style={styles.filled}>
                    <Pressable accessibilityRole="button" accessibilityLabel={`Open ${recipe.name}`} style={styles.main} onPress={() => navigation.navigate('RecipeDetail', { id: recipe.id })}>
                      <Image source={recipe.image} style={styles.thumb} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.meal}>{meal}</Text>
                        <Text style={styles.name} numberOfLines={2}>{recipe.name}</Text>
                      </View>
                    </Pressable>
                    <IconButton icon="swap-horizontal" label={`Change ${meal} on ${day}`} onPress={pick} />
                    <IconButton icon="close" label={`Remove ${recipe.name} from ${day} ${meal}`} color={colors.muted} onPress={() => remove(day, meal, recipe)} />
                  </View>
                )
              })}
            </View>
          ))}
          <Button title="Clear week" icon="trash-outline" variant="dangerGhost" disabled={planned === 0} onPress={clear} style={{ marginTop: 20 }} />
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  summary: { marginVertical: 14, gap: 8 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.beige, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: colors.blue },
  day: { marginTop: 22, gap: 8 },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  today: { fontFamily: fonts.bold, fontSize: 12, color: colors.white, backgroundColor: colors.blue, paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill },
  empty: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.lightBlue, borderRadius: radius.md },
  emptyText: { fontFamily: fonts.medium, fontSize: 15, color: colors.blue },
  filled: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.md, padding: 8 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 56, height: 56, borderRadius: radius.sm },
  meal: { ...type.label, fontSize: 11 },
  name: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20, color: colors.charcoal },
})
