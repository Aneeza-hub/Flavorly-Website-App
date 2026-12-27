import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Avatar from '../components/Avatar.js'
import Button from '../components/Button.js'
import EmptyState from '../components/EmptyState.js'
import { RecipeRow } from '../components/RecipeCard.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import { colors, fonts, GUTTER, radius, type } from '../theme/index.js'

const shortcuts = [
  ['Saved', 'bookmark-outline', 'Saved recipes'],
  ['Planner', 'calendar-outline', 'Meal planner'],
  ['Grocery', 'cart-outline', 'Grocery list'],
  ['Community', 'people-outline', 'Community'],
  ['Blog', 'newspaper-outline', 'Food blog'],
  ['About', 'information-circle-outline', 'About Flavorly'],
]

export default function ProfileScreen({ navigation }) {
  const { user, saved, plan, community, dispatch } = useApp()
  const { confirm, notify } = useFeedback()
  const insets = useSafeAreaInsets()
  const mine = community.filter((recipe) => user && recipe.ownerId === user.id)

  const logout = () =>
    confirm({
      title: 'Log out?',
      message: 'Your saved recipes and meal plan stay on this phone for next time.',
      confirmLabel: 'Log out',
      onConfirm: () => {
        dispatch({ type: 'logout' })
        navigation.getParent().reset({ index: 0, routes: [{ name: 'Auth', params: { mode: 'login' } }] })
        notify('You have been logged out')
      },
    })

  const tags = user ? [...(user.interests || []), ...(user.cuisines || [])] : []

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: GUTTER, paddingBottom: 32 }}>
      {user ? (
        <>
          <View style={styles.head}>
            <Avatar person={user} size={76} />
            <View style={{ flex: 1 }}>
              <Text style={type.h2} accessibilityRole="header">{user.name}</Text>
              <Text style={type.small}>@{user.username}</Text>
            </View>
          </View>
          <Text style={[type.body, { marginTop: 12 }]}>{user.bio || 'No bio yet. Tell other cooks about yourself.'}</Text>
          {tags.length > 0 && (
            <View style={styles.tags}>{tags.map((tag) => <Text key={tag} style={styles.tag}>{tag}</Text>)}</View>
          )}
          <Button title="Edit profile" icon="create-outline" variant="outline" onPress={() => navigation.navigate('EditProfile')} style={{ marginTop: 14 }} />
          <View style={styles.stats}>
            {[[saved.length, 'Saved'], [Object.keys(plan).length, 'Planned meals'], [mine.length, 'My recipes']].map(([value, label]) => (
              <View key={label} style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={[type.small, { fontSize: 12 }]}>{label}</Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <EmptyState icon="person-outline" title="You are browsing as a guest" message="Create an account to save recipes, plan meals and share your own." actionTitle="Log in or sign up" onAction={() => navigation.navigate('Auth', { mode: 'signup' })} />
      )}

      <View style={styles.menu}>
        {shortcuts.map(([screen, icon, label]) => (
          <Pressable key={screen} accessibilityRole="button" accessibilityLabel={label} style={styles.item} onPress={() => navigation.navigate(screen)}>
            <Ionicons name={icon} size={22} color={colors.blue} />
            <Text style={[type.body, { flex: 1 }]}>{label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        ))}
      </View>

      {user && (
        <>
          <Text style={[type.h2, { marginTop: 26 }]} accessibilityRole="header">My shared recipes</Text>
          {mine.length === 0 && <Text style={[type.small, { marginVertical: 8 }]}>You have not shared a recipe yet.</Text>}
          {mine.map((recipe) => <RecipeRow key={recipe.id} recipe={recipe} />)}
          <Button title="Share a recipe" icon="add" onPress={() => navigation.navigate('RecipeForm')} style={{ marginTop: 10 }} />
          <Button title="Log out" icon="log-out-outline" variant="dangerGhost" onPress={logout} style={{ marginTop: 16 }} />
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  head: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  tag: { fontFamily: fonts.medium, fontSize: 12, color: colors.blue, backgroundColor: colors.beige, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, overflow: 'hidden' },
  stats: { flexDirection: 'row', marginTop: 16, backgroundColor: colors.white, borderRadius: radius.md, paddingVertical: 12 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: fonts.heading, fontSize: 22, color: colors.blue },
  menu: { marginTop: 20, backgroundColor: colors.white, borderRadius: radius.md, paddingHorizontal: 14 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 52, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
})
