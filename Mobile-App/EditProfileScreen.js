import { useEffect, useState } from 'react'
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native'
import { usePreventRemove } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Avatar from '../components/Avatar.js'
import Button from '../components/Button.js'
import Chips from '../components/Chips.js'
import Header from '../components/Header.js'
import TextField from '../components/TextField.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import { pickPhoto } from '../storage/photos.js'
import { BIO_MAX } from '../utils/validate.js'
import { colors, GUTTER, type } from '../theme/index.js'

const interestOptions = ['Baking', 'Grilling', 'Meal prep', 'Healthy eating', 'Quick dinners', 'Desserts', 'Street food', 'Vegetarian']
const cuisineOptions = ['Pakistani', 'Indian', 'Italian', 'Chinese', 'Mexican', 'Middle Eastern', 'American', 'Thai', 'Japanese', 'Mediterranean']

export default function EditProfileScreen({ navigation }) {
  const { user, updateProfile } = useApp()
  const { notify, confirm } = useFeedback()
  const insets = useSafeAreaInsets()
  const [initial] = useState(() => ({ name: user?.name || '', username: user?.username || '', bio: user?.bio || '', avatar: user?.avatar || null, interests: user?.interests || [], cuisines: user?.cuisines || [] }))
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(false)

  usePreventRemove(!done && !!user && JSON.stringify(form) !== JSON.stringify(initial), ({ data }) => {
    confirm({ title: 'Discard changes?', message: 'Your profile changes are not saved yet.', confirmLabel: 'Discard', cancelLabel: 'Keep editing', danger: true, onConfirm: () => navigation.dispatch(data.action) })
  })
  useEffect(() => {
    if (done) navigation.goBack()
  }, [done])
  if (!user) return <View style={styles.page}><Header title="Edit profile" /></View>

  const set = (field) => (value) => {
    setForm({ ...form, [field]: value })
    setErrors({ ...errors, [field]: undefined })
  }
  const toggle = (field) => (value) => set(field)(form[field].includes(value) ? form[field].filter((item) => item !== value) : [...form[field], value])

  const choose = async () => {
    try {
      const uri = await pickPhoto({ square: true })
      if (uri) set('avatar')(uri)
    } catch {
      notify('That photo could not be added. Please try another.')
    }
  }

  const save = () => {
    if (form.name.trim().length < 2) return setErrors({ name: 'Please enter your name (at least 2 characters).' })
    const result = updateProfile({ ...form, name: form.name.trim(), username: form.username.trim().toLowerCase(), bio: form.bio.trim() })
    if (!result.ok) return setErrors({ username: result.error })
    setDone(true)
    notify('Your profile has been updated')
  }

  return (
    <KeyboardAvoidingView style={styles.page} behavior="padding">
      <Header title="Edit profile" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: GUTTER, paddingBottom: insets.bottom + 32 }}>
        <View style={styles.avatar}>
          <Avatar person={{ ...user, name: form.name, avatar: form.avatar }} size={96} />
          <Button title={form.avatar ? 'Change picture' : 'Add picture'} variant="ghost" onPress={choose} />
          {form.avatar && <Button title="Remove picture" variant="dangerGhost" onPress={() => set('avatar')(null)} />}
        </View>
        <TextField label="Full name" value={form.name} onChangeText={set('name')} error={errors.name} maxLength={50} />
        <TextField label="Username" value={form.username} onChangeText={set('username')} error={errors.username} autoCapitalize="none" autoCorrect={false} maxLength={24} hint="Lowercase letters, numbers, dots and underscores." />
        <TextField label="Bio (optional)" multiline value={form.bio} onChangeText={set('bio')} maxLength={BIO_MAX} hint={`${form.bio.length} / ${BIO_MAX} characters`} />
        <Text style={styles.group}>Cooking interests</Text>
        <Chips options={interestOptions} selected={form.interests} onSelect={toggle('interests')} />
        <Text style={styles.group}>Favourite cuisines</Text>
        <Chips options={cuisineOptions} selected={form.cuisines} onSelect={toggle('cuisines')} />
        <Button title="Save changes" onPress={save} style={{ marginTop: 26 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  avatar: { alignItems: 'center', marginBottom: 12, gap: 4 },
  group: { ...type.strong, marginTop: 8, marginBottom: 10 },
})
