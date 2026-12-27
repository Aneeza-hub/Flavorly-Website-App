import { useEffect, useRef, useState } from 'react'
import { Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native'
import { usePreventRemove } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../components/Button.js'
import Chips from '../components/Chips.js'
import EmptyState from '../components/EmptyState.js'
import Header, { IconButton } from '../components/Header.js'
import TextField from '../components/TextField.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import { categories } from '../data/catalog.js'
import { pickPhoto } from '../storage/photos.js'
import { makeId } from '../utils/format.js'
import { validateRecipe } from '../utils/validate.js'
import { colors, GUTTER, radius, type } from '../theme/index.js'

const blank = { name: '', desc: '', categorySlug: '', prep: '', cook: '', servings: '', level: '', ingredients: ['', ''], steps: ['', ''], photo: null }

// A growing list of text inputs, used for ingredients and steps.
function ListEditor({ title, noun, items, onChange, error, multiline, placeholder }) {
  return (
    <View style={styles.block}>
      <Text style={type.h3}>{title}</Text>
      {items.map((item, index) => (
        <View key={index} style={styles.line}>
          <TextField
            containerStyle={{ flex: 1, marginBottom: 8 }}
            accessibilityLabel={`${noun} ${index + 1}`}
            placeholder={index === 0 ? placeholder : `${noun} ${index + 1}`}
            multiline={multiline}
            value={item}
            onChangeText={(text) => onChange(items.map((value, i) => (i === index ? text : value)))}
          />
          {items.length > 1 && <IconButton icon="trash-outline" label={`Remove ${noun.toLowerCase()} ${index + 1}`} color={colors.muted} onPress={() => onChange(items.filter((_, i) => i !== index))} />}
        </View>
      ))}
      {error && <Text style={styles.error}>{error}</Text>}
      <Button title={`Add ${noun.toLowerCase()}`} icon="add" variant="outline" onPress={() => onChange([...items, ''])} />
    </View>
  )
}

export default function RecipeFormScreen({ navigation, route }) {
  const { user, state, dispatch } = useApp()
  const { notify, confirm } = useFeedback()
  const insets = useSafeAreaInsets()
  const scroller = useRef(null)
  const editing = state.recipes.find((recipe) => recipe.id === route.params?.id && recipe.ownerId === user?.id)
  const [initial] = useState(() => (editing ? { ...editing, prep: String(editing.prep), cook: String(editing.cook), servings: String(editing.servings) } : blank))
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [submittedId, setSubmittedId] = useState(null)
  const dirty = !submittedId && JSON.stringify(form) !== JSON.stringify(initial)

  usePreventRemove(dirty, ({ data }) => {
    confirm({ title: 'Discard changes?', message: 'What you have typed will be lost.', confirmLabel: 'Discard', cancelLabel: 'Keep editing', danger: true, onConfirm: () => navigation.dispatch(data.action) })
  })

  // Leave only after the unsaved-changes guard has been switched off
  useEffect(() => {
    if (!submittedId) return
    if (editing) navigation.goBack()
    else navigation.replace('RecipeDetail', { id: submittedId })
  }, [submittedId])

  if (!user) {
    return (
      <View style={styles.page}>
        <Header title="Share a recipe" />
        <EmptyState icon="person-outline" title="Account needed" message="Log in or create an account to share your recipes." actionTitle="Log in or sign up" onAction={() => navigation.navigate('Auth', { mode: 'signup' })} />
      </View>
    )
  }

  const set = (field) => (value) => {
    const next = { ...form, [field]: value }
    setForm(next)
    if (errors[field]) setErrors({ ...errors, [field]: validateRecipe(next)[field] })
  }

  const checks = validateRecipe(form)
  const sections = [['name', 'desc'], ['categorySlug'], ['prep', 'cook', 'servings', 'level'], ['ingredients'], ['steps']]
  const complete = sections.filter((fields) => fields.every((field) => !checks[field])).length

  const choosePhoto = async () => {
    try {
      const uri = await pickPhoto()
      if (uri) set('photo')(uri)
    } catch {
      notify('That photo could not be added. Please try another.')
    }
  }

  const submit = () => {
    setErrors(checks)
    if (Object.keys(checks).length) {
      notify('Please fix the highlighted fields')
      if (checks.name || checks.desc) scroller.current?.scrollTo({ y: 0 })
      return
    }
    const recipe = {
      name: form.name.trim(), desc: form.desc.trim(), categorySlug: form.categorySlug, level: form.level, photo: form.photo,
      prep: Number(form.prep), cook: Number(form.cook), servings: Number(form.servings),
      ingredients: form.ingredients.map((item) => item.trim()).filter(Boolean),
      steps: form.steps.map((item) => item.trim()).filter(Boolean),
    }
    const id = editing?.id || makeId('recipe')
    if (editing) dispatch({ type: 'updateRecipe', id, patch: recipe })
    else dispatch({ type: 'addRecipe', recipe: { ...recipe, id }, createdAt: new Date().toISOString() })
    setSubmittedId(id)
    notify(editing ? 'Recipe updated' : 'Recipe published to the community')
  }

  return (
    <KeyboardAvoidingView style={styles.page} behavior="padding">
      <Header title={editing ? 'Edit recipe' : 'Share a recipe'} />
      <View style={styles.progress} accessibilityRole="progressbar" accessibilityLabel={`${complete} of 5 sections complete`}>
        <Text style={type.small}>{complete} of 5 sections complete</Text>
        <View style={styles.track}><View style={[styles.fill, { width: `${complete * 20}%` }]} /></View>
      </View>
      <ScrollView ref={scroller} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: GUTTER, paddingBottom: insets.bottom + 32 }}>
        <TextField label="Recipe title" placeholder="e.g. Grandma's lemon cake" value={form.name} onChangeText={set('name')} error={errors.name} maxLength={70} />
        <TextField label="Description" placeholder="What makes this recipe special?" multiline value={form.desc} onChangeText={set('desc')} error={errors.desc} maxLength={300} />

        <Text style={styles.label}>Photo (optional)</Text>
        {form.photo && <Image source={{ uri: form.photo }} style={styles.photo} />}
        <Button title={form.photo ? 'Change photo' : 'Choose photo'} icon="image-outline" variant="outline" onPress={choosePhoto} />
        {form.photo && <Button title="Remove photo" variant="dangerGhost" onPress={() => set('photo')(null)} />}
        {!form.photo && <Text style={[type.small, { marginTop: 4 }]}>Without a photo, the category picture is used.</Text>}

        <Text style={[styles.label, { marginTop: 18 }]}>Category</Text>
        <Chips options={categories.map((item) => ({ value: item.slug, label: item.name }))} selected={form.categorySlug} onSelect={set('categorySlug')} />
        {errors.categorySlug && <Text style={styles.error}>{errors.categorySlug}</Text>}

        <View style={[styles.numbers, { marginTop: 18 }]}>
          <TextField containerStyle={styles.number} label="Prep (min)" keyboardType="number-pad" value={form.prep} onChangeText={set('prep')} error={errors.prep} maxLength={4} />
          <TextField containerStyle={styles.number} label="Cook (min)" keyboardType="number-pad" value={form.cook} onChangeText={set('cook')} error={errors.cook} maxLength={4} />
          <TextField containerStyle={styles.number} label="Servings" keyboardType="number-pad" value={form.servings} onChangeText={set('servings')} error={errors.servings} maxLength={3} />
        </View>
        <Text style={styles.label}>Difficulty</Text>
        <Chips options={['Easy', 'Medium', 'Hard']} selected={form.level} onSelect={set('level')} />
        {errors.level && <Text style={styles.error}>{errors.level}</Text>}

        <ListEditor title="Ingredients" noun="Ingredient" placeholder="e.g. 2 cups flour" items={form.ingredients} onChange={set('ingredients')} error={errors.ingredients} />
        <ListEditor title="Cooking instructions" noun="Step" placeholder="e.g. Preheat the oven to 180°C." multiline items={form.steps} onChange={set('steps')} error={errors.steps} />

        <Button title={editing ? 'Save changes' : 'Publish recipe'} onPress={submit} style={{ marginTop: 28 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  progress: { paddingHorizontal: GUTTER, gap: 6 },
  track: { height: 5, borderRadius: 3, backgroundColor: colors.beige, overflow: 'hidden' },
  fill: { height: 5, backgroundColor: colors.blue },
  label: { ...type.strong, fontSize: 14, marginBottom: 8 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md, marginBottom: 10 },
  numbers: { flexDirection: 'row', gap: 10 },
  number: { flex: 1 },
  block: { marginTop: 24, gap: 8 },
  line: { flexDirection: 'row', alignItems: 'flex-start' },
  error: { ...type.small, color: colors.danger, marginTop: 6 },
})
