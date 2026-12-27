import { Image, StyleSheet, Text, View } from 'react-native'
import { colors, fonts } from '../theme/index.js'
import { initialsOf } from '../utils/format.js'

export default function Avatar({ person, size = 40 }) {
  const circle = { width: size, height: size, borderRadius: size / 2 }
  if (person?.avatar) return <Image source={{ uri: person.avatar }} style={circle} accessibilityLabel={`${person.name}'s photo`} />
  return (
    <View style={[styles.fallback, circle]}>
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initialsOf(person?.name)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  fallback: { backgroundColor: colors.beige, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: fonts.bold, color: colors.blue },
})
