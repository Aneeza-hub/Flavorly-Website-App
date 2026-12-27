import { useEffect } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../context/AppContext.js'
import { recipeImages } from '../data/catalog.js'
import { colors, fonts } from '../theme/index.js'

const strip = ['chicken-biryani', 'french-toast', 'chocolate-lava-cake']

export default function SplashScreen({ navigation }) {
  const { state, user } = useApp()
  const insets = useSafeAreaInsets()

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!state.onboarded) navigation.replace('Onboarding')
      else if (user) navigation.replace('Main')
      else navigation.replace('Auth', { mode: 'login' })
    }, 1800)
    return () => clearTimeout(timer)
  }, [])

  return (
    <View style={styles.page}>
      <View style={styles.center}>
        <Image source={require('../../assets/brand/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="Flavorly logo" />
        <Text style={styles.name} accessibilityRole="header">Flavorly</Text>
        <Text style={styles.tag}>A world of flavour, made for sharing.</Text>
      </View>
      <View style={[styles.strip, { paddingBottom: insets.bottom }]}>
        {strip.map((id) => <Image key={id} source={recipeImages[id]} style={styles.photo} />)}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  logo: { width: '90%', maxWidth: 320, height: 210 },
  name: { fontFamily: fonts.heading, fontSize: 32, color: colors.blue, marginTop: 8 },
  tag: { fontFamily: fonts.headingItalic, fontSize: 16, color: colors.charcoal, marginTop: 6, textAlign: 'center' },
  strip: { flexDirection: 'row', height: 170 },
  photo: { flex: 1, width: undefined, height: '100%' },
})
