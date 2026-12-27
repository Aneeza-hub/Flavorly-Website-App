import { FlatList, View } from 'react-native'
import CategoryCard from '../components/CategoryCard.js'
import Header from '../components/Header.js'
import { categories } from '../data/catalog.js'
import { colors, GUTTER } from '../theme/index.js'

export default function CategoriesScreen({ navigation }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <Header title="Recipe categories" />
      <FlatList
        data={categories}
        keyExtractor={(item) => item.slug}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32, gap: 14 }}
        renderItem={({ item }) => (
          <CategoryCard category={item} onPress={() => navigation.navigate('Main', { screen: 'Explore', params: { category: item.slug, stamp: Date.now() } }, { pop: true })} />
        )}
      />
    </View>
  )
}
