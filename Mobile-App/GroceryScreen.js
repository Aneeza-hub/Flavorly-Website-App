import { useMemo, useState } from 'react'
import { KeyboardAvoidingView, Pressable, SectionList, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../components/Button.js'
import EmptyState from '../components/EmptyState.js'
import Header, { IconButton } from '../components/Header.js'
import TextField from '../components/TextField.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import { buildGroceryList } from '../utils/grocery.js'
import { makeId } from '../utils/format.js'
import { colors, fonts, GUTTER, radius, type } from '../theme/index.js'

export default function GroceryScreen({ navigation }) {
  const { user, data, getRecipe, dispatch } = useApp()
  const { notify } = useFeedback()
  const insets = useSafeAreaInsets()
  const [text, setText] = useState('')
  const list = useMemo(() => buildGroceryList(data, getRecipe), [data, getRecipe])

  if (!user) {
    return (
      <View style={styles.page}>
        <Header title="Grocery list" />
        <EmptyState icon="cart-outline" title="Your grocery list" message="Log in to build a list from your meal plan." actionTitle="Log in or sign up" onAction={() => navigation.navigate('Auth', { mode: 'signup' })} />
      </View>
    )
  }

  const add = () => {
    const name = text.trim()
    if (!name) return notify('Type an item name first')
    dispatch({ type: 'addGrocery', id: makeId('item'), name })
    setText('')
    notify(`${name} added to your list`)
  }

  const check = (item) => {
    dispatch({ type: 'toggleGrocery', item })
    notify(item.checked ? `${item.name} moved back to your list` : `Checked off ${item.name}`)
  }

  const remove = (item) => {
    const previous = data.grocery
    dispatch({ type: 'removeGrocery', item })
    notify(`Removed ${item.name}`, { label: 'Undo', onPress: () => dispatch({ type: 'restoreGrocery', grocery: previous }) })
  }

  return (
    <KeyboardAvoidingView style={styles.page} behavior="padding">
      <Header title="Grocery list" />
      <SectionList
        sections={list.sections}
        keyExtractor={(item) => item.key}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View>
            {list.total > 0 && (
              <View style={{ gap: 8, marginBottom: 14 }}>
                <Text style={type.strong}>{list.done} of {list.total} items in your basket</Text>
                <View style={styles.track}><View style={[styles.fill, { width: `${(list.done / list.total) * 100}%` }]} /></View>
              </View>
            )}
            <View style={styles.addRow}>
              <TextField containerStyle={{ flex: 1, marginBottom: 0 }} accessibilityLabel="Add your own item" placeholder="Add your own item" value={text} onChangeText={setText} onSubmitEditing={add} returnKeyType="done" />
              <Button title="Add" onPress={add} />
            </View>
          </View>
        }
        renderSectionHeader={({ section }) => <Text style={styles.section} accessibilityRole="header">{section.title}</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: item.checked }} accessibilityLabel={item.name} style={styles.item} onPress={() => check(item)}>
              <Ionicons name={item.checked ? 'checkbox' : 'square-outline'} size={24} color={colors.blue} />
              <View style={{ flex: 1 }}>
                <Text style={[type.body, item.checked && styles.struck]}>{item.name}{item.count > 1 ? `  × ${item.count}` : ''}</Text>
                {!item.custom && <Text style={styles.from} numberOfLines={1}>{item.recipes.join(', ')}</Text>}
              </View>
            </Pressable>
            <IconButton icon="close" label={`Remove ${item.name}`} color={colors.muted} onPress={() => remove(item)} />
          </View>
        )}
        ListEmptyComponent={<EmptyState icon="cart-outline" title="Nothing to buy yet" message="Add recipes to your meal plan and their ingredients appear here." actionTitle="Open meal planner" onAction={() => navigation.navigate('Main', { screen: 'Planner' }, { pop: true })} />}
        ListFooterComponent={list.removedCount > 0 ? <Button title={`Restore removed items (${list.removedCount})`} variant="ghost" onPress={() => dispatch({ type: 'restoreRemovedGrocery' })} style={{ marginTop: 12 }} /> : null}
      />
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.beige, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: colors.blue },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  section: { ...type.label, marginTop: 22, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.md, marginTop: 6, paddingLeft: 12 },
  item: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: 56 },
  struck: { textDecorationLine: 'line-through', color: colors.muted },
  from: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
})
