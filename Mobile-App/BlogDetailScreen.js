import { Image, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Avatar from '../components/Avatar.js'
import EmptyState from '../components/EmptyState.js'
import Header from '../components/Header.js'
import { useApp } from '../context/AppContext.js'
import { blogs } from '../data/catalog.js'
import { formatDate, readingTime } from '../utils/format.js'
import { colors, GUTTER, type } from '../theme/index.js'

export default function BlogDetailScreen({ route }) {
  const { getAuthor } = useApp()
  const insets = useSafeAreaInsets()
  const blog = blogs.find((item) => item.id === route.params.id)
  if (!blog) return <View style={styles.page}><Header title="Blog" /><EmptyState title="Blog not found" message="This article is not available." /></View>
  const author = getAuthor(blog.ownerId)

  return (
    <View style={styles.page}>
      <Header title="Food blog" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <Image source={blog.image} style={styles.image} />
        <View style={{ padding: GUTTER }}>
          <Text style={type.label}>{blog.category}</Text>
          <Text style={[type.h1, { marginTop: 6 }]} accessibilityRole="header">{blog.title}</Text>
          <View style={styles.author}>
            <Avatar person={author} />
            <View>
              <Text style={type.strong}>{author.name}</Text>
              <Text style={[type.small, { fontSize: 13 }]}>{formatDate(blog.publishedAt)} · {readingTime(blog.content)}</Text>
            </View>
          </View>
          {blog.content.split(/\n\s*\n/).map((block, index) =>
            block.startsWith('## ') ? (
              <Text key={index} style={[type.h2, { marginTop: 14, marginBottom: 8 }]} accessibilityRole="header">{block.slice(3)}</Text>
            ) : (
              <Text key={index} style={[type.body, styles.paragraph]}>{block}</Text>
            )
          )}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  image: { width: '100%', height: 220 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 14 },
  paragraph: { fontSize: 17, lineHeight: 28, marginBottom: 10 },
})
