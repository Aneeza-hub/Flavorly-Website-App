import { useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../components/Button.js'
import Chips from '../components/Chips.js'
import EmptyState from '../components/EmptyState.js'
import RecipeCard from '../components/RecipeCard.js'
import SearchBar from '../components/SearchBar.js'
import Sheet from '../components/Sheet.js'
import { IconButton } from '../components/Header.js'
import { useApp } from '../context/AppContext.js'
import { categories } from '../data/catalog.js'
import { defaultFilters, filterRecipes } from '../utils/search.js'
import { colors, GUTTER, type } from '../theme/index.js'

export default function ExploreScreen({ navigation, route }) {
  const { allRecipes } = useApp()
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const [filters, setFilters] = useState(defaultFilters)
  const [sheet, setSheet] = useState(false)
  const input = useRef(null)
  const list = useRef(null)
  const set = (patch) => {
    setFilters((current) => ({ ...current, ...patch }))
    list.current?.scrollToOffset({ offset: 0, animated: false })
  }

  // Opened from a category shortcut or the Home search bar
  useEffect(() => {
    if (route.params?.category) setFilters({ ...defaultFilters, category: route.params.category })
  }, [route.params?.stamp])
  useEffect(() => {
    if (route.params?.focus) setTimeout(() => input.current?.focus(), 250)
  }, [route.params?.focus])

  const results = useMemo(() => filterRecipes(allRecipes, filters), [allRecipes, filters])
  const cardWidth = Math.floor((width - GUTTER * 2 - 14) / 2)
  const extra = (filters.level !== 'Any') + (filters.time !== 0) + (filters.sort !== 'recommended')

  return (
    <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
      <View style={styles.titleRow}>
        <Text style={[type.h1, { flex: 1 }]} accessibilityRole="header">Explore recipes</Text>
        <IconButton icon="grid-outline" label="All categories" onPress={() => navigation.navigate('Categories')} />
      </View>
      <SearchBar ref={input} value={filters.query} onChangeText={(query) => set({ query })} style={{ marginHorizontal: GUTTER, marginBottom: 8 }} />
      <Chips
        scroll
        options={[{ value: 'all', label: 'All' }, ...categories.map((item) => ({ value: item.slug, label: item.name }))].sort((a, b) => (b.value === filters.category) - (a.value === filters.category))}
        selected={filters.category}
        onSelect={(category) => set({ category })}
      />
      <View style={styles.bar}>
        <Text style={type.small} accessibilityLiveRegion="polite">{results.length} {results.length === 1 ? 'recipe' : 'recipes'}</Text>
        <Button title={extra ? `Filter & sort (${extra})` : 'Filter & sort'} icon="options-outline" variant="ghost" onPress={() => setSheet(true)} />
      </View>
      <FlatList
        ref={list}
        data={results}
        numColumns={2}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={{ gap: 14 }}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 24, gap: 18 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        renderItem={({ item }) => <RecipeCard recipe={item} width={cardWidth} />}
        ListEmptyComponent={<EmptyState icon="search-outline" title="No recipes found" message="Try a different word, or clear your filters." actionTitle="Show all recipes" onAction={() => set(defaultFilters)} />}
      />
      <Sheet visible={sheet} title="Filter and sort" onClose={() => setSheet(false)}>
        <Text style={styles.group}>Difficulty</Text>
        <Chips options={['Any', 'Easy', 'Medium', 'Hard']} selected={filters.level} onSelect={(level) => set({ level })} />
        <Text style={styles.group}>Total cooking time</Text>
        <Chips options={[{ value: 0, label: 'Any' }, { value: 20, label: 'Up to 20 min' }, { value: 30, label: 'Up to 30 min' }, { value: 60, label: 'Up to 1 hr' }]} selected={filters.time} onSelect={(time) => set({ time })} />
        <Text style={styles.group}>Sort by</Text>
        <Chips options={[{ value: 'recommended', label: 'Recommended' }, { value: 'quickest', label: 'Quickest' }, { value: 'name', label: 'A to Z' }]} selected={filters.sort} onSelect={(sort) => set({ sort })} />
        <Button title={`Show ${results.length} ${results.length === 1 ? 'recipe' : 'recipes'}`} onPress={() => setSheet(false)} style={{ marginTop: 22 }} />
        <Button title="Reset filters" variant="ghost" onPress={() => set({ level: 'Any', time: 0, sort: 'recommended' })} />
      </Sheet>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  titleRow: { flexDirection: 'row', alignItems: 'center', paddingLeft: GUTTER, paddingRight: 8, marginBottom: 8 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: GUTTER, paddingRight: 6 },
  group: { ...type.strong, marginTop: 16, marginBottom: 8 },
})
