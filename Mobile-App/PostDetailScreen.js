import { useState } from 'react'
import { Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Avatar from '../components/Avatar.js'
import Button from '../components/Button.js'
import EmptyState from '../components/EmptyState.js'
import Header, { IconButton } from '../components/Header.js'
import PostActions from '../components/PostActions.js'
import TextField from '../components/TextField.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import useRequireAccount from '../hooks/useRequireAccount.js'
import { formatDate, makeId } from '../utils/format.js'
import { colors, GUTTER, radius, type } from '../theme/index.js'

export default function PostDetailScreen({ navigation, route }) {
  const { id } = route.params
  const { state, user, community, getAuthor, getRecipe, dispatch } = useApp()
  const { notify, confirm } = useFeedback()
  const requireAccount = useRequireAccount()
  const insets = useSafeAreaInsets()
  const [text, setText] = useState('')
  const imageHeight = Math.round((useWindowDimensions().width - GUTTER * 2) * 0.75)
  const post = state.posts.find((item) => item.id === id)
  const recipe = post ? null : community.find((item) => item.id === id)
  const item = post || recipe

  if (!item) {
    return (
      <View style={styles.page}>
        <Header title="Post" />
        <EmptyState title="Post not found" message="It may have been deleted." />
      </View>
    )
  }

  const author = getAuthor(item.ownerId)
  const mine = !!user && item.ownerId === user.id
  const image = post ? (post.photo ? { uri: post.photo } : getRecipe(post.recipeId)?.image) : recipe.image
  const comments = state.comments[id] || []

  const send = () =>
    requireAccount('comment', () => {
      if (!text.trim()) return notify('Write a comment first')
      dispatch({ type: 'addComment', id, comment: { id: makeId('comment'), text: text.trim(), createdAt: new Date().toISOString() } })
      setText('')
      notify('Comment added')
    })

  const ask = (title, action) => confirm({ title, message: 'This cannot be undone.', confirmLabel: 'Delete', danger: true, onConfirm: action })

  return (
    <KeyboardAvoidingView style={styles.page} behavior="padding">
      <Header
        title={post ? 'Cooking post' : 'Community recipe'}
        right={post && mine ? <IconButton icon="trash-outline" label="Delete post" color={colors.danger} onPress={() => ask('Delete your post?', () => { navigation.goBack(); dispatch({ type: 'deletePost', id }); notify('Post deleted') })} /> : null}
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: GUTTER, paddingBottom: insets.bottom + 24 }}>
        <View style={styles.author}>
          <Avatar person={author} />
          <Text style={type.strong}>{author.name}</Text>
        </View>
        {image && <Image source={image} style={[styles.image, { height: imageHeight }]} />}
        {recipe && <Text style={[type.h2, { marginTop: 12 }]}>{recipe.name}</Text>}
        <Text style={[type.body, { marginTop: 8 }]}>{post ? post.caption : recipe.desc}</Text>
        {(recipe || getRecipe(post?.recipeId)) && <Button title="Open full recipe" variant="outline" onPress={() => navigation.navigate('RecipeDetail', { id: recipe ? id : post.recipeId })} style={{ marginTop: 12 }} />}
        <PostActions id={id} />

        <Text style={[type.h2, { marginTop: 8 }]} accessibilityRole="header">Comments</Text>
        {comments.length === 0 && <Text style={[type.small, { marginVertical: 8 }]}>No comments yet. Start the conversation.</Text>}
        {comments.map((comment) => {
          const person = getAuthor(comment.userId)
          return (
            <View key={comment.id} style={styles.comment}>
              <Avatar person={person} size={32} />
              <View style={{ flex: 1 }}>
                <Text style={[type.strong, { fontSize: 14 }]}>{person.name}</Text>
                <Text style={type.body}>{comment.text}</Text>
                <Text style={[type.small, { fontSize: 12 }]}>{formatDate(comment.createdAt)}</Text>
              </View>
              {user?.id === comment.userId && <IconButton icon="trash-outline" label="Delete comment" color={colors.muted} onPress={() => ask('Delete your comment?', () => dispatch({ type: 'deleteComment', id, commentId: comment.id }))} />}
            </View>
          )
        })}
        <TextField containerStyle={{ marginTop: 12, marginBottom: 8 }} accessibilityLabel="Write a comment" placeholder="Write a comment" multiline value={text} onChangeText={setText} maxLength={300} />
        <Button title="Post comment" onPress={send} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  author: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  image: { width: '100%', borderRadius: radius.md },
  comment: { flexDirection: 'row', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderColor: colors.line },
})
