import { ActivityIndicator, View } from 'react-native'
import { colors } from '../theme/index.js'

export default function Loading({ label = 'Loading' }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream }} accessibilityLabel={label}>
      <ActivityIndicator size="large" color={colors.blue} />
    </View>
  )
}
