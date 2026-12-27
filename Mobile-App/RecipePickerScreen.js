import { useMemo, useState } from 'react'
import { FlatList, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Chips from '../components/Chips.js'
import EmptyState from '../components/EmptyState.js'
import Header from '../components/Header.js'
import { RecipeRow } from '../components/RecipeCard.js'
import SearchBar from '../components/SearchBar.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import { categories } from '../data/catalog.js'
import { defaultFilters, filterRecipes } from '../utils/search.js'
import { colors, GUTTER } from '../theme/index.js'

export default function RecipePickerScreen({ navigation, route }) {
  const { day, meal } = route.params
  const { allRecipes, getRecipe, saved, dispatch } = useApp()
  const { notify } = useFeedback()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const results = useMemo(() => {
    const source = filter === 'saved' ? saved.map(getRecipe).filter(Boolean) : allRecipes
    return filterRecipes(source, { ...defaultFilters, query, category: filter === 'saved' ? 'all' : filter })
  }, [allRecipes, saved, query, filter])

  const choose = (recipe) => {
    dispatch({ type: 'setMeal', day, meal, id: recipe.id })
    notify(`${recipe.name} added to ${day} ${meal.toLowerCase()}`)
    navigation.goBack()
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <Header title={`${meal} for ${day}`} />
      <SearchBar value={query} onChangeText={setQuery} style={{ marginHorizontal: GUTTER, marginBottom: 8 }} />
      <Chips scroll selected={filter} onSelect={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'saved', label: 'Saved' }, ...categories.map((item) => ({ value: item.slug, label: item.name }))]} />
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingVertical: 8 }}
        renderItem={({ item }) => <RecipeRow recipe={item} onPress={() => choose(item)} right={<Ionicons name="add-circle-outline" size={26} color={colors.blue} />} />}
        ListEmptyComponent={<EmptyState icon="search-outline" title="No recipes found" message="Try another word or choose All." />}
      />
    </View>
  )
}
