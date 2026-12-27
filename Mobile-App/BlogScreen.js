import { useState } from 'react'
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Chips from '../components/Chips.js'
import EmptyState from '../components/EmptyState.js'
import Header from '../components/Header.js'
import SearchBar from '../components/SearchBar.js'
import { useApp } from '../context/AppContext.js'
import { blogCategories, blogs } from '../data/catalog.js'
import { readingTime } from '../utils/format.js'
import { colors, GUTTER, radius, type } from '../theme/index.js'

export default function BlogScreen({ navigation }) {
  const { getAuthor } = useApp()
  const insets = useSafeAreaInsets()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const text = query.trim().toLowerCase()
  const visible = blogs.filter(
    (blog) => (category === 'All' || blog.category === category) && (!text || [blog.title, blog.description, getAuthor(blog.ownerId).name].some((value) => value.toLowerCase().includes(text)))
  )

  return (
    <View style={styles.page}>
      <Header title="Food blog" />
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search blogs or authors" style={{ marginHorizontal: GUTTER, marginBottom: 8 }} />
      <Chips scroll options={['All', ...blogCategories]} selected={category} onSelect={setCategory} />
      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: GUTTER, paddingBottom: insets.bottom + 24, gap: 24 }}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" accessibilityLabel={`Read ${item.title}`} onPress={() => navigation.navigate('BlogDetail', { id: item.id })}>
            <Image source={item.image} style={styles.image} />
            <Text style={[type.label, { marginTop: 10 }]}>{item.category}</Text>
            <Text style={[type.h2, { marginTop: 4 }]}>{item.title}</Text>
            <Text style={[type.small, { marginTop: 4 }]}>{item.description}</Text>
            <Text style={[type.small, { marginTop: 4, fontSize: 13 }]}>{getAuthor(item.ownerId).name} · {readingTime(item.content)}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<EmptyState icon="newspaper-outline" title="No blogs found" message="Try a different word or category." actionTitle="Show all blogs" onAction={() => { setQuery(''); setCategory('All') }} />}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  image: { width: '100%', height: 180, borderRadius: radius.md },
})
