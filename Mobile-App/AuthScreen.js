import { useRef, useState } from 'react'
import { Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../components/Button.js'
import TextField from '../components/TextField.js'
import { IconButton } from '../components/Header.js'
import { useApp } from '../context/AppContext.js'
import { useFeedback } from '../context/FeedbackContext.js'
import { validateAuth } from '../utils/validate.js'
import { colors, type } from '../theme/index.js'

export default function AuthScreen({ navigation, route }) {
  const [mode, setMode] = useState(route.params?.mode || 'login')
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const { signup, login, dispatch } = useApp()
  const { notify } = useFeedback()
  const insets = useSafeAreaInsets()
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const isSignup = mode === 'signup'

  const set = (field) => (text) => {
    setValues({ ...values, [field]: text })
    if (errors[field] || errors.form) setErrors({ ...errors, [field]: undefined, form: undefined })
  }

  const leave = () => (navigation.canGoBack() ? navigation.goBack() : navigation.replace('Main'))

  const submit = async () => {
    const found = validateAuth(mode, values)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const result = isSignup ? await signup(values) : await login(values)
      if (!result.ok) return setErrors({ form: result.error })
      notify(isSignup ? `Welcome to Flavorly, ${result.user.name.split(' ')[0]}!` : 'Welcome back!')
      leave()
    } catch {
      setErrors({ form: 'Something went wrong. Please try again.' })
    } finally {
      setBusy(false)
    }
  }

  const switchMode = () => {
    setMode(isSignup ? 'login' : 'signup')
    setErrors({})
  }

  return (
    <KeyboardAvoidingView style={styles.page} behavior="padding">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View>
          <Image source={require('../../assets/recipes/chicken-biryani.jpg')} style={styles.photo} />
          {navigation.canGoBack() && <IconButton icon="arrow-back" label="Go back" onPress={() => navigation.goBack()} style={[styles.back, { top: insets.top + 8 }]} />}
        </View>
        <View style={styles.form}>
          <Image source={require('../../assets/brand/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="Flavorly" />
          <Text style={type.h1} accessibilityRole="header">{isSignup ? 'Create your account' : 'Log in to Flavorly'}</Text>
          <Text style={[type.small, styles.lead]}>{isSignup ? 'Save recipes, plan your week and share your own dishes.' : 'Pick up where you left off.'}</Text>
          {errors.form && <Text style={styles.formError} accessibilityLiveRegion="assertive">{errors.form}</Text>}
          {isSignup && (
            <TextField label="Full name" value={values.name} onChangeText={set('name')} error={errors.name} autoComplete="name" autoCapitalize="words" returnKeyType="next" onSubmitEditing={() => emailRef.current?.focus()} />
          )}
          <TextField ref={emailRef} label="Email address" value={values.email} onChangeText={set('email')} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} />
          <TextField ref={passwordRef} label="Password" value={values.password} onChangeText={set('password')} error={errors.password} password autoCapitalize="none" hint={isSignup ? 'At least 8 characters.' : undefined} returnKeyType="done" onSubmitEditing={submit} />
          <Button title={isSignup ? 'Create account' : 'Log in'} onPress={submit} loading={busy} />
          <Button title={isSignup ? 'I already have an account' : 'New here? Create an account'} variant="ghost" onPress={switchMode} style={{ marginTop: 6 }} />
          <Button
            title="Continue as guest"
            variant="ghost"
            onPress={() => {
              dispatch({ type: 'onboarded' })
              leave()
            }}
          />
          <Text style={[type.small, styles.note]}>Demo accounts are stored on this phone only.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  photo: { width: '100%', height: 170 },
  back: { position: 'absolute', left: 12, backgroundColor: colors.cream, borderRadius: 24 },
  form: { padding: 24 },
  logo: { width: 130, height: 90, marginLeft: -6, marginTop: -8 },
  lead: { marginTop: 4, marginBottom: 18 },
  formError: { ...type.small, color: colors.danger, backgroundColor: colors.dangerBg, padding: 12, borderRadius: 6, marginBottom: 14 },
  note: { textAlign: 'center', marginTop: 10, fontSize: 13 },
})
