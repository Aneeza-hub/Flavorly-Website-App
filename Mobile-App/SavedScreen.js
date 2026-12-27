import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import EmptyState from '../components/EmptyState.js'
import RecipeCard from '../components/RecipeCard.js'
import { useApp } from '../context/AppContext.js'
import { colors, GUTTER, type } from '../theme/index.js'

export default function SavedScreen({ navigation }) {
  const { user, saved, getRecipe } = useApp()
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const list = saved.map(getRecipe).filter(Boolean)
  const cardWidth = Math.floor((width - GUTTER * 2 - 14) / 2)

  return (
    <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
      <View style={{ paddingHorizontal: GUTTER, marginBottom: 14 }}>
        <Text style={type.h1} accessibilityRole="header">Saved recipes</Text>
        {user && <Text style={type.small}>{list.length} saved to your account</Text>}
      </View>
      <FlatList
        data={list}
        numColumns={2}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={{ gap: 14 }}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 24, gap: 18 }}
        renderItem={({ item }) => <RecipeCard recipe={item} width={cardWidth} />}
        ListEmptyComponent={
          user ? (
            <EmptyState icon="bookmark-outline" title="No saved recipes yet" message="Tap the bookmark on any recipe to keep it here." actionTitle="Explore recipes" onAction={() => navigation.navigate('Explore')} />
          ) : (
            <EmptyState icon="bookmark-outline" title="Keep your favourites" message="Log in to save recipes to your account." actionTitle="Log in or sign up" onAction={() => navigation.navigate('Auth', { mode: 'signup' })} />
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: colors.cream } })
