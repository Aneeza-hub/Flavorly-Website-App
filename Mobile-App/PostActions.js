import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '../context/AppContext.js'
import useRequireAccount from '../hooks/useRequireAccount.js'
import { colors, fonts } from '../theme/index.js'

export default function PostActions({ id, onComment }) {
  const { state, user, dispatch } = useApp()
  const requireAccount = useRequireAccount()
  const likes = state.likes[id] || []
  const liked = !!user && likes.includes(user.id)
  const comments = (state.comments[id] || []).length
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: liked }} accessibilityLabel={`${liked ? 'Unlike' : 'Like'}, ${likes.length} likes`} style={styles.action} onPress={() => requireAccount('like posts', () => dispatch({ type: 'toggleLike', id }))}>
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={colors.blue} />
        <Text style={styles.text}>{likes.length} {likes.length === 1 ? 'like' : 'likes'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Comments, ${comments}`} style={styles.action} onPress={onComment}>
        <Ionicons name="chatbubble-outline" size={20} color={colors.blue} />
        <Text style={styles.text}>{comments} {comments === 1 ? 'comment' : 'comments'}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 20 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48 },
  text: { fontFamily: fonts.medium, fontSize: 14, color: colors.charcoal },
})
