import { useEffect, useState } from 'react'
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../components/Button.js'
import EmptyState from '../components/EmptyState.js'
import Header, { IconButton } from '../components/Header.js'
import Sheet from '../components/Sheet.js'
import { useApp } from '../context/AppContext.js'
import { colors, fonts, GUTTER, radius, type } from '../theme/index.js'

export default function CookingScreen({ navigation, route }) {
  const { getRecipe } = useApp()
  const insets = useSafeAreaInsets()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [showIngredients, setShowIngredients] = useState(false)
  const recipe = getRecipe(route.params.id)

  // Keep the screen on while hands are busy
  useEffect(() => {
    activateKeepAwakeAsync('cooking').catch(() => {})
    return () => {
      Promise.resolve(deactivateKeepAwake('cooking')).catch(() => {})
    }
  }, [])

  if (!recipe) return <View style={styles.page}><Header title="Cooking" /></View>

  if (done) {
    return (
      <View style={styles.page}>
        <Header title="All done" back={false} />
        <ScrollView>
          <EmptyState icon="checkmark-done" title="Enjoy your meal!" message={`You finished cooking ${recipe.name}.`} actionTitle="Back to recipe" onAction={() => navigation.goBack()} />
          <Button title="Cook again from step 1" variant="ghost" onPress={() => { setStep(0); setDone(false) }} />
        </ScrollView>
      </View>
    )
  }

  const total = recipe.steps.length
  const last = step === total - 1
  return (
    <View style={styles.page}>
      <Header title={recipe.name} right={<IconButton icon="list-outline" label="Show ingredients" onPress={() => setShowIngredients(true)} />} />
      <View style={styles.progressBlock} accessible accessibilityRole="progressbar" accessibilityLabel={`Step ${step + 1} of ${total}`}>
        <Text style={type.label}>Step {step + 1} of {total}</Text>
        <View style={styles.track}><View style={[styles.fill, { width: `${((step + 1) / total) * 100}%` }]} /></View>
      </View>
      <ScrollView key={step} contentContainerStyle={{ padding: GUTTER }}>
        <Image source={recipe.image} style={styles.image} />
        <View style={styles.number}><Text style={styles.numberText}>{step + 1}</Text></View>
        <Text style={styles.text} accessibilityLiveRegion="polite">{recipe.steps[step]}</Text>
        {last && recipe.tips?.length > 0 && (
          <View style={styles.tip}>
            <Ionicons name="bulb-outline" size={20} color={colors.blue} />
            <Text style={[type.small, { flex: 1 }]}>{recipe.tips[0]}</Text>
          </View>
        )}
      </ScrollView>
      <View style={[styles.controls, { paddingBottom: insets.bottom + 12 }]}>
        <Button title="Previous" icon="chevron-back" variant="outline" disabled={step === 0} onPress={() => setStep(step - 1)} style={{ flex: 1 }} />
        <Button title={last ? 'Finish cooking' : 'Next step'} icon={last ? 'checkmark' : 'chevron-forward'} onPress={() => (last ? setDone(true) : setStep(step + 1))} style={{ flex: 1.3 }} />
      </View>
      <Sheet visible={showIngredients} title="Ingredients" onClose={() => setShowIngredients(false)}>
        {recipe.ingredients.map((item, index) => <Text key={index} style={[type.body, { paddingVertical: 6 }]}>• {item}</Text>)}
      </Sheet>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  progressBlock: { paddingHorizontal: GUTTER, gap: 8 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.beige, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: colors.blue },
  image: { width: '100%', height: 190, borderRadius: radius.md },
  number: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  numberText: { fontFamily: fonts.bold, fontSize: 18, color: colors.white },
  text: { fontFamily: fonts.body, fontSize: 20, lineHeight: 31, color: colors.charcoal, marginTop: 14 },
  tip: { flexDirection: 'row', gap: 10, backgroundColor: colors.beige, padding: 14, borderRadius: radius.md, marginTop: 18 },
  controls: { flexDirection: 'row', gap: 10, paddingHorizontal: GUTTER, paddingTop: 12, borderTopWidth: 1, borderColor: colors.line },
})
