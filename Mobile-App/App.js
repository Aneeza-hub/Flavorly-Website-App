import { NavigationContainer, DefaultTheme } from '@react-navigation/native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import { PlayfairDisplay_600SemiBold } from '@expo-google-fonts/playfair-display/600SemiBold'
import { PlayfairDisplay_500Medium_Italic } from '@expo-google-fonts/playfair-display/500Medium_Italic'
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular'
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium'
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold'
import { AppProvider, useApp } from './src/context/AppContext.js'
import { FeedbackProvider } from './src/context/FeedbackContext.js'
import RootNavigator from './src/navigation/RootNavigator.js'
import Loading from './src/components/Loading.js'
import { colors } from './src/theme/index.js'

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.cream, primary: colors.blue } }

function Root() {
  const { ready } = useApp()
  const [fontsLoaded, fontError] = useFonts({ PlayfairDisplay_600SemiBold, PlayfairDisplay_500Medium_Italic, DMSans_400Regular, DMSans_500Medium, DMSans_700Bold })
  if (!ready || !(fontsLoaded || fontError)) return <Loading label="Starting Flavorly" />
  return (
    <NavigationContainer theme={theme}>
      <FeedbackProvider>
        <RootNavigator />
      </FeedbackProvider>
    </NavigationContainer>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppProvider>
        <Root />
      </AppProvider>
    </SafeAreaProvider>
  )
}
