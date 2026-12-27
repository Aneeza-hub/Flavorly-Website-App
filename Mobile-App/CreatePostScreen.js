import { useState } from 'react'
import { Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../components/Button.js'
import Chips from '../components/Chips.js'
import Header from '../components/Header.js'
import TextField from '../components/TextField.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import { pickPhoto } from '../storage/photos.js'
import { makeId } from '../utils/format.js'
import { colors, GUTTER, radius, type } from '../theme/index.js'

export default function CreatePostScreen({ navigation }) {
  const { dispatch, saved, getRecipe } = useApp()
  const { notify } = useFeedback()
  const insets = useSafeAreaInsets()
  const [caption, setCaption] = useState('')
  const [photo, setPhoto] = useState(null)
  const [recipeId, setRecipeId] = useState(null)
  const [error, setError] = useState('')
  const linked = saved.map(getRecipe).filter(Boolean).slice(0, 8)

  const choose = async () => {
    try {
      const uri = await pickPhoto()
      if (uri) setPhoto(uri)
    } catch {
      notify('That photo could not be added. Please try another.')
    }
  }

  const publish = () => {
    if (caption.trim().length < 5) return setError('Write at least 5 characters about your cooking.')
    dispatch({ type: 'addPost', post: { id: makeId('post'), caption: caption.trim(), photo, recipeId, createdAt: new Date().toISOString() } })
    notify('Your post is now in the community')
    navigation.goBack()
  }

  return (
    <KeyboardAvoidingView style={styles.page} behavior="padding">
      <Header title="Write a post" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: GUTTER, paddingBottom: insets.bottom + 24 }}>
        <TextField label="Caption" placeholder="What did you cook? How did it go?" multiline value={caption} onChangeText={(text) => { setCaption(text); setError('') }} error={error} maxLength={400} />
        {photo && <Image source={{ uri: photo }} style={styles.photo} />}
        <Button title={photo ? 'Change photo' : 'Add a photo (optional)'} icon="image-outline" variant="outline" onPress={choose} />
        {photo && <Button title="Remove photo" variant="dangerGhost" onPress={() => setPhoto(null)} />}
        {linked.length > 0 && (
          <View style={{ marginTop: 18, gap: 8 }}>
            <Text style={type.strong}>Link a saved recipe (optional)</Text>
            <Chips options={linked.map((recipe) => ({ value: recipe.id, label: recipe.name }))} selected={recipeId} onSelect={(id) => setRecipeId(id === recipeId ? null : id)} />
          </View>
        )}
        <Button title="Publish post" onPress={publish} style={{ marginTop: 24 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md, marginBottom: 10 },
})
