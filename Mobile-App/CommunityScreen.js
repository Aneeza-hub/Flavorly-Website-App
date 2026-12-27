import { useState } from 'react'
import { FlatList, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Avatar from '../components/Avatar.js'
import Button from '../components/Button.js'
import Chips from '../components/Chips.js'
import EmptyState from '../components/EmptyState.js'
import Header from '../components/Header.js'
import PostActions from '../components/PostActions.js'
import { useApp } from '../context/AppContext.js'
import useRequireAccount from '../hooks/useRequireAccount.js'
import { formatDate } from '../utils/format.js'
import { colors, GUTTER, radius, type } from '../theme/index.js'

export default function CommunityScreen({ navigation }) {
  const { state, community, getAuthor, getRecipe } = useApp()
  const requireAccount = useRequireAccount()
  const insets = useSafeAreaInsets()
  const [filter, setFilter] = useState('All')
  const imageHeight = Math.round((useWindowDimensions().width - GUTTER * 2) * 0.75)

  const posts = state.posts.map((post) => ({ ...post, kind: 'post' }))
  const shared = community.map((recipe) => ({ ...recipe, kind: 'recipe' }))
  // Newest first; the starter recipes from the website have no date and follow.
  const feed = [...posts, ...shared]
    .filter((item) => filter === 'All' || item.kind === (filter === 'Posts' ? 'post' : 'recipe'))
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))

  return (
    <View style={styles.page}>
      <Header title="Community" />
      <FlatList
        data={feed}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        ListHeaderComponent={
          <View>
            <View style={styles.buttons}>
              <Button title="Share recipe" accessibilityLabel="Share a recipe" icon="add" onPress={() => requireAccount('share recipes', () => navigation.navigate('RecipeForm'))} style={styles.half} />
              <Button title="Write post" accessibilityLabel="Write a post" icon="camera-outline" variant="outline" onPress={() => requireAccount('write posts', () => navigation.navigate('CreatePost'))} style={styles.half} />
            </View>
            <Chips scroll options={['All', 'Recipes', 'Posts']} selected={filter} onSelect={setFilter} />
          </View>
        }
        renderItem={({ item }) => {
          const author = getAuthor(item.ownerId)
          const isPost = item.kind === 'post'
          const image = isPost ? (item.photo ? { uri: item.photo } : getRecipe(item.recipeId)?.image) : item.image
          const open = () => navigation.navigate(isPost ? 'PostDetail' : 'RecipeDetail', { id: item.id })
          return (
            <View style={styles.post}>
              <View style={styles.author}>
                <Avatar person={author} />
                <View style={{ flex: 1 }}>
                  <Text style={type.strong} numberOfLines={1}>{author.name}</Text>
                  <Text style={[type.small, { fontSize: 13 }]}>{item.createdAt ? formatDate(item.createdAt) : author.location} · {isPost ? 'Post' : 'Recipe'}</Text>
                </View>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Open ${isPost ? `post by ${author.name}` : item.name}`} onPress={open}>
                {image && <Image source={image} style={[styles.image, { height: imageHeight }]} />}
                {!isPost && <Text style={[type.h3, { marginTop: 10 }]}>{item.name}</Text>}
                <Text style={[type.body, { marginTop: 6 }]} numberOfLines={3}>{isPost ? item.caption : item.desc}</Text>
              </Pressable>
              <PostActions id={item.id} onComment={() => navigation.navigate('PostDetail', { id: item.id })} />
            </View>
          )
        }}
        ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title={filter === 'Posts' ? 'No cooking posts yet' : 'Nothing here yet'} message="Share what you cooked today." actionTitle="Write a post" onAction={() => requireAccount('write posts', () => navigation.navigate('CreatePost'))} />}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  buttons: { flexDirection: 'row', gap: 10, paddingHorizontal: GUTTER, marginBottom: 10 },
  half: { flex: 1, paddingHorizontal: 8 },
  post: { paddingHorizontal: GUTTER, paddingTop: 20, borderBottomWidth: 1, borderColor: colors.line },
  author: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  image: { width: '100%', borderRadius: radius.md },
})
