import { useRef, useState } from 'react'
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../components/Button.js'
import { useApp } from '../context/AppContext.js'
import { recipeImages } from '../data/catalog.js'
import { colors, radius, type } from '../theme/index.js'

const slides = [
  { title: 'Discover', image: 'chicken-karahi', text: 'Browse recipes from Pakistani classics to quick weeknight dinners, with clear quantities and numbered steps.' },
  { title: 'Plan', image: 'grilled-chicken-bowl', text: 'Build your week from Monday to Sunday, and get a grocery list made from your plan.' },
  { title: 'Share', image: 'tiramisu', text: 'Share the recipes you love and see what other home cooks are making.' },
]

export default function OnboardingScreen({ navigation }) {
  const { dispatch } = useApp()
  const { width, height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const [page, setPage] = useState(0)
  const scroller = useRef(null)
  const last = page === slides.length - 1

  const finish = () => {
    dispatch({ type: 'onboarded' })
    navigation.replace('Auth', { mode: 'signup' })
  }
  const next = () => {
    if (last) return finish()
    scroller.current.scrollTo({ x: width * (page + 1), animated: true })
    setPage(page + 1)
  }

  return (
    <View style={[styles.page, { paddingBottom: insets.bottom + 16 }]}>
      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
      >
        {slides.map((slide, index) => (
          <ScrollView key={slide.title} style={{ width }} showsVerticalScrollIndicator={false}>
            <Image source={recipeImages[slide.image]} style={{ width, height: height * 0.56 }} resizeMode="cover" />
            <View style={styles.copy}>
              <Text style={type.label}>{index === 0 ? 'Welcome to Flavorly' : `Step ${index + 1} of 3`}</Text>
              <Text style={[type.h1, { marginTop: 6 }]} accessibilityRole="header">{slide.title}</Text>
              <Text style={[type.body, { marginTop: 8 }]}>{slide.text}</Text>
            </View>
          </ScrollView>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <View style={styles.dots} accessibilityLabel={`Page ${page + 1} of ${slides.length}`}>
          {slides.map((slide, index) => <View key={slide.title} style={[styles.dot, index === page && styles.dotOn]} />)}
        </View>
        <View style={styles.buttons}>
          {!last && <Button title="Skip" variant="ghost" onPress={finish} />}
          <Button title={last ? 'Get started' : 'Continue'} onPress={next} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  copy: { padding: 24 },
  footer: { paddingHorizontal: 20, paddingTop: 8, gap: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: colors.beige },
  dotOn: { width: 24, backgroundColor: colors.blue },
  buttons: { flexDirection: 'row', gap: 10 },
})
